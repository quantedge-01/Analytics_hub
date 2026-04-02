"""Finance department MongoDB tool."""
from typing import Any
from app.config import settings
from app.tools.base import get_client, safe_find, safe_aggregate, safe_count


DEPT = "finance"
COLLECTIONS = ["transactions", "invoices", "expenses", "budgets"]


async def query_finance(intent: str, params: dict[str, Any]) -> dict[str, Any]:
    """
    Query the Finance database (read-only).

    Args:
        intent: One of 'find', 'aggregate', 'count'
        params: Query parameters:
            - collection: str (required)
            - filter: dict (for find/count)
            - projection: dict (for find, optional)
            - sort: list of [field, direction] pairs (for find, optional)
            - limit: int (for find, optional, max 500)
            - pipeline: list of stage dicts (for aggregate)

    Returns:
        dict with 'results' key (list of docs) or 'count' key (int)
    """
    client = get_client(settings.database_finance_url)
    try:
        db = client.get_default_database()
        coll_name: str = params.get("collection", "transactions")
        if coll_name not in COLLECTIONS:
            return {"error": f"Unknown collection '{coll_name}'. Available: {COLLECTIONS}"}

        collection = db[coll_name]

        if intent == "aggregate":
            pipeline = params.get("pipeline", [])
            results = await safe_aggregate(collection, pipeline)
            return {"results": results, "count": len(results)}

        elif intent == "count":
            filter_doc = params.get("filter", {})
            count = await safe_count(collection, filter_doc)
            return {"count": count}

        else:  # find
            filter_doc = params.get("filter", {})
            projection = params.get("projection")
            sort_raw = params.get("sort")
            sort = [tuple(s) for s in sort_raw] if sort_raw else None  # type: ignore
            limit = int(params.get("limit", 50))
            results = await safe_find(collection, filter_doc, projection, sort, limit)
            return {"results": results, "count": len(results)}

    except Exception as e:
        return {"error": f"Finance query failed: {str(e)}"}
    finally:
        client.close()

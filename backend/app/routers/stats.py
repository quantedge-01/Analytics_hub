"""Stats router — GET /api/stats (KPI numbers per department)."""
import asyncio
import time
from typing import Any
from fastapi import APIRouter

from app.config import settings
from app.tools.base import get_client, safe_count, safe_aggregate

router = APIRouter()

# Simple in-memory cache (5 minutes TTL)
_cache: dict[str, Any] = {"data": None, "ts": 0.0}
CACHE_TTL = 300  # seconds


async def _fetch_kpis() -> dict[str, Any]:
    async def crm_stats() -> dict[str, Any]:
        try:
            client = get_client(settings.database_crm_url)
            db = client.get_default_database()
            customers = await safe_count(db["customers"], {})
            leads = await safe_count(db["leads"], {"status": "open"})
            client.close()
            return {"customers": customers, "open_leads": leads}
        except Exception:
            return {"customers": "N/A", "open_leads": "N/A"}

    async def oms_stats() -> dict[str, Any]:
        try:
            client = get_client(settings.database_oms_url)
            db = client.get_default_database()
            pending = await safe_count(db["orders"], {"status": "pending"})
            shipped = await safe_count(db["orders"], {"status": "shipped"})
            client.close()
            return {"pending_orders": pending, "shipped_orders": shipped}
        except Exception:
            return {"pending_orders": "N/A", "shipped_orders": "N/A"}

    async def pms_stats() -> dict[str, Any]:
        try:
            client = get_client(settings.database_pms_url)
            db = client.get_default_database()
            active = await safe_count(db["projects"], {"status": "active"})
            tasks_open = await safe_count(db["tasks"], {"status": "open"})
            client.close()
            return {"active_projects": active, "open_tasks": tasks_open}
        except Exception:
            return {"active_projects": "N/A", "open_tasks": "N/A"}

    async def finance_stats() -> dict[str, Any]:
        try:
            client = get_client(settings.database_finance_url)
            db = client.get_default_database()
            unpaid = await safe_count(db["invoices"], {"status": "unpaid"})
            pipeline = [
                {"$match": {"type": "income"}},
                {"$group": {"_id": None, "total": {"$sum": "$amount"}}},
            ]
            result = await safe_aggregate(db["transactions"], pipeline)
            revenue = result[0]["total"] if result else 0
            client.close()
            return {"total_revenue": revenue, "unpaid_invoices": unpaid}
        except Exception:
            return {"total_revenue": "N/A", "unpaid_invoices": "N/A"}

    async def hms_stats() -> dict[str, Any]:
        try:
            client = get_client(settings.database_hms_url)
            db = client.get_default_database()
            total_emp = await safe_count(db["employees"], {"status": "active"})
            on_leave = await safe_count(db["leaves"], {"status": "approved", "active": True})
            client.close()
            return {"active_employees": total_emp, "on_leave": on_leave}
        except Exception:
            return {"active_employees": "N/A", "on_leave": "N/A"}

    results = await asyncio.gather(
        crm_stats(), oms_stats(), pms_stats(), finance_stats(), hms_stats()
    )

    return {
        "crm": results[0],
        "oms": results[1],
        "pms": results[2],
        "finance": results[3],
        "hms": results[4],
    }


@router.get("/stats")
async def get_stats() -> dict[str, Any]:
    """Return KPI stats for all departments. Cached for 5 minutes."""
    now = time.time()
    if _cache["data"] is None or (now - _cache["ts"]) > CACHE_TTL:
        _cache["data"] = await _fetch_kpis()
        _cache["ts"] = now
    return _cache["data"]

"""Base MongoDB tool class with safety guarantees."""
import asyncio
from typing import Any
import motor.motor_asyncio


WRITE_OPERATIONS = {
    "insert", "insertOne", "insertMany",
    "update", "updateOne", "updateMany", "replaceOne",
    "delete", "deleteOne", "deleteMany",
    "drop", "dropCollection", "dropDatabase",
    "createIndex", "createCollection",
    "bulkWrite", "findOneAndUpdate", "findOneAndDelete", "findOneAndReplace",
}

MAX_ROWS = 500
QUERY_TIMEOUT = 10  # seconds


def get_client(url: str) -> motor.motor_asyncio.AsyncIOMotorClient:
    return motor.motor_asyncio.AsyncIOMotorClient(url, serverSelectionTimeoutMS=5000)


async def safe_find(
    collection: motor.motor_asyncio.AsyncIOMotorCollection,
    filter_doc: dict[str, Any],
    projection: dict[str, Any] | None = None,
    sort: list[tuple[str, int]] | None = None,
    limit: int = MAX_ROWS,
) -> list[dict[str, Any]]:
    """Execute a safe, read-only find query with timeout and row cap."""
    limit = min(limit, MAX_ROWS)
    cursor = collection.find(filter_doc, projection)
    if sort:
        cursor = cursor.sort(sort)
    cursor = cursor.limit(limit)

    results = await asyncio.wait_for(cursor.to_list(length=limit), timeout=QUERY_TIMEOUT)
    # Serialize ObjectId and other non-JSON types
    return [_serialize(doc) for doc in results]


async def safe_aggregate(
    collection: motor.motor_asyncio.AsyncIOMotorCollection,
    pipeline: list[dict[str, Any]],
) -> list[dict[str, Any]]:
    """Execute a safe, read-only aggregation pipeline with timeout and row cap."""
    # Reject pipelines with write stages
    write_stages = {"$out", "$merge"}
    for stage in pipeline:
        for key in stage:
            if key in write_stages:
                raise ValueError(f"Write stage '{key}' is not allowed in read-only mode.")

    # Append $limit if not present
    has_limit = any("$limit" in stage for stage in pipeline)
    if not has_limit:
        pipeline = list(pipeline) + [{"$limit": MAX_ROWS}]

    cursor = collection.aggregate(pipeline)
    results = await asyncio.wait_for(cursor.to_list(length=MAX_ROWS), timeout=QUERY_TIMEOUT)
    return [_serialize(doc) for doc in results]


async def safe_count(
    collection: motor.motor_asyncio.AsyncIOMotorCollection,
    filter_doc: dict[str, Any],
) -> int:
    return await asyncio.wait_for(
        collection.count_documents(filter_doc), timeout=QUERY_TIMEOUT
    )


def _serialize(doc: dict[str, Any]) -> dict[str, Any]:
    """Convert MongoDB document to JSON-serializable dict."""
    from bson import ObjectId
    from datetime import datetime
    result = {}
    for k, v in doc.items():
        if isinstance(v, ObjectId):
            result[k] = str(v)
        elif isinstance(v, datetime):
            result[k] = v.isoformat()
        elif isinstance(v, dict):
            result[k] = _serialize(v)
        elif isinstance(v, list):
            result[k] = [_serialize(i) if isinstance(i, dict) else (str(i) if isinstance(i, ObjectId) else i) for i in v]
        else:
            result[k] = v
    return result

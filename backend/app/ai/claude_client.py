"""Claude AI client with tool_use integration for all 5 departments."""
import json
from typing import AsyncGenerator, Any
import anthropic

from app.config import settings
from app.tools.crm_tool import query_crm
from app.tools.oms_tool import query_oms
from app.tools.pms_tool import query_pms
from app.tools.finance_tool import query_finance
from app.tools.hms_tool import query_hms

MODEL = "claude-sonnet-4-6"

# Tool definitions in Claude tool_use format
TOOL_DEFINITIONS: list[dict[str, Any]] = [
    {
        "name": "query_crm",
        "description": (
            "Query the CRM (Customer Relationship Management) database. "
            "Contains data about customers, leads, contacts, and sales deals. "
            "Use this for questions about customer counts, lead status, deal pipeline, "
            "contact information, and sales performance."
        ),
        "input_schema": {
            "type": "object",
            "properties": {
                "intent": {
                    "type": "string",
                    "enum": ["find", "aggregate", "count"],
                    "description": "Query type: 'find' for document retrieval, 'aggregate' for grouped analytics, 'count' for counting documents",
                },
                "params": {
                    "type": "object",
                    "properties": {
                        "collection": {"type": "string", "enum": ["customers", "leads", "contacts", "deals"]},
                        "filter": {"type": "object", "description": "MongoDB filter document"},
                        "projection": {"type": "object", "description": "Fields to include/exclude"},
                        "sort": {"type": "array", "description": "List of [field, direction] pairs, direction 1=asc -1=desc"},
                        "limit": {"type": "integer", "description": "Max documents to return (max 500)"},
                        "pipeline": {"type": "array", "description": "MongoDB aggregation pipeline stages"},
                    },
                    "required": ["collection"],
                },
            },
            "required": ["intent", "params"],
        },
    },
    {
        "name": "query_oms",
        "description": (
            "Query the OMS (Order Management System) database. "
            "Contains data about orders, shipments, returns, and products. "
            "Use this for questions about order status, shipping, product inventory, "
            "return rates, and fulfillment performance."
        ),
        "input_schema": {
            "type": "object",
            "properties": {
                "intent": {
                    "type": "string",
                    "enum": ["find", "aggregate", "count"],
                },
                "params": {
                    "type": "object",
                    "properties": {
                        "collection": {"type": "string", "enum": ["orders", "shipments", "returns", "products"]},
                        "filter": {"type": "object"},
                        "projection": {"type": "object"},
                        "sort": {"type": "array"},
                        "limit": {"type": "integer"},
                        "pipeline": {"type": "array"},
                    },
                    "required": ["collection"],
                },
            },
            "required": ["intent", "params"],
        },
    },
    {
        "name": "query_pms",
        "description": (
            "Query the PMS (Project Management System) database. "
            "Contains data about projects, tasks, milestones, and teams. "
            "Use this for questions about project status, task completion, "
            "team workload, milestone progress, and project timelines."
        ),
        "input_schema": {
            "type": "object",
            "properties": {
                "intent": {"type": "string", "enum": ["find", "aggregate", "count"]},
                "params": {
                    "type": "object",
                    "properties": {
                        "collection": {"type": "string", "enum": ["projects", "tasks", "milestones", "teams"]},
                        "filter": {"type": "object"},
                        "projection": {"type": "object"},
                        "sort": {"type": "array"},
                        "limit": {"type": "integer"},
                        "pipeline": {"type": "array"},
                    },
                    "required": ["collection"],
                },
            },
            "required": ["intent", "params"],
        },
    },
    {
        "name": "query_finance",
        "description": (
            "Query the Finance database. "
            "Contains data about transactions, invoices, expenses, and budgets. "
            "Use this for questions about revenue, expenses, invoice status, "
            "budget utilization, and financial summaries."
        ),
        "input_schema": {
            "type": "object",
            "properties": {
                "intent": {"type": "string", "enum": ["find", "aggregate", "count"]},
                "params": {
                    "type": "object",
                    "properties": {
                        "collection": {"type": "string", "enum": ["transactions", "invoices", "expenses", "budgets"]},
                        "filter": {"type": "object"},
                        "projection": {"type": "object"},
                        "sort": {"type": "array"},
                        "limit": {"type": "integer"},
                        "pipeline": {"type": "array"},
                    },
                    "required": ["collection"],
                },
            },
            "required": ["intent", "params"],
        },
    },
    {
        "name": "query_hms",
        "description": (
            "Query the HMS (HR Management System) database. "
            "Contains data about employees, attendance, leaves, and payroll. "
            "Use this for questions about headcount, attendance rates, "
            "leave balances, payroll figures, and HR analytics."
        ),
        "input_schema": {
            "type": "object",
            "properties": {
                "intent": {"type": "string", "enum": ["find", "aggregate", "count"]},
                "params": {
                    "type": "object",
                    "properties": {
                        "collection": {"type": "string", "enum": ["employees", "attendance", "leaves", "payroll"]},
                        "filter": {"type": "object"},
                        "projection": {"type": "object"},
                        "sort": {"type": "array"},
                        "limit": {"type": "integer"},
                        "pipeline": {"type": "array"},
                    },
                    "required": ["collection"],
                },
            },
            "required": ["intent", "params"],
        },
    },
]

TOOL_HANDLERS: dict[str, Any] = {
    "query_crm": query_crm,
    "query_oms": query_oms,
    "query_pms": query_pms,
    "query_finance": query_finance,
    "query_hms": query_hms,
}

SYSTEM_PROMPT = """You are Nexus, an internal analytics assistant for our company.
You have access to 5 business databases: CRM, OMS, PMS, Finance, and HMS (HR).

Guidelines:
- Always use the appropriate tool to answer data questions. Never make up data.
- When presenting query results, format them clearly with tables or bullet points.
- If data is large, summarize the key insights rather than listing every row.
- If a query returns no results, say so and suggest how to refine the search.
- For errors, explain what went wrong in plain language.
- Be concise and business-focused in your responses.
- When showing numbers, use appropriate formatting (currency, percentages, etc.)."""


async def execute_tool(tool_name: str, tool_input: dict[str, Any]) -> str:
    """Execute a tool call and return the result as a string."""
    handler = TOOL_HANDLERS.get(tool_name)
    if not handler:
        return json.dumps({"error": f"Unknown tool: {tool_name}"})

    intent = tool_input.get("intent", "find")
    params = tool_input.get("params", {})
    result = await handler(intent, params)
    return json.dumps(result, default=str)


async def stream_chat(
    message: str,
    history: list[dict[str, Any]],
) -> AsyncGenerator[str, None]:
    """
    Stream a chat response from Claude with tool_use support.
    Yields SSE-formatted strings.
    """
    client = anthropic.AsyncAnthropic(api_key=settings.anthropic_api_key)

    messages: list[dict[str, Any]] = list(history) + [{"role": "user", "content": message}]

    # Agentic loop: Claude may call multiple tools before final answer
    while True:
        # Collect full response (needed for tool loop), then stream text
        response = await client.messages.create(
            model=MODEL,
            max_tokens=4096,
            system=SYSTEM_PROMPT,
            tools=TOOL_DEFINITIONS,  # type: ignore
            messages=messages,
        )

        tool_calls_made: list[dict[str, Any]] = []
        tool_results: list[dict[str, Any]] = []

        for block in response.content:
            if block.type == "text":
                # Stream text token by token (word chunks for SSE)
                text: str = block.text
                words = text.split(" ")
                for i, word in enumerate(words):
                    chunk = word if i == len(words) - 1 else word + " "
                    yield f"data: {json.dumps({'type': 'text', 'content': chunk})}\n\n"

            elif block.type == "tool_use":
                # Notify frontend about tool call
                yield f"data: {json.dumps({'type': 'tool_call', 'tool': block.name, 'id': block.id})}\n\n"

                # Execute the tool
                result_str = await execute_tool(block.name, block.input)  # type: ignore

                tool_calls_made.append({
                    "type": "tool_use",
                    "id": block.id,
                    "name": block.name,
                    "input": block.input,
                })
                tool_results.append({
                    "type": "tool_result",
                    "tool_use_id": block.id,
                    "content": result_str,
                })

                # Notify frontend tool is done
                yield f"data: {json.dumps({'type': 'tool_result', 'tool': block.name, 'id': block.id})}\n\n"

        # If tools were called, feed results back and loop
        if tool_calls_made:
            messages.append({"role": "assistant", "content": response.content})  # type: ignore
            messages.append({"role": "user", "content": tool_results})
            # If stop_reason is end_turn or no more tools, exit
            if response.stop_reason == "end_turn":
                break
        else:
            break

    yield f"data: {json.dumps({'type': 'done'})}\n\n"

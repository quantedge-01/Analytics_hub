# NEXUS — MCP Analytics Hub

## What This Project Is
Internal AI-powered analytics dashboard for our company.
Employees chat with "Nexus" (Claude AI) to query business databases
(CRM, OMS, PMS, Finance, HMS) in natural language using MongoDB.
No authentication — internal tool.

## Tech Stack
- **Frontend**: React + Vite (TypeScript)
- **Backend**: Python FastAPI
- **AI**: Anthropic Claude API with tool_use (claude-sonnet-4-6)
- **DB Layer**: Motor (async MongoDB driver)
- **Deployment**: Docker Compose

## Key Commands
```bash
docker-compose up --build       # Start dev environment
cd frontend && npm run dev      # Frontend only
cd backend && uvicorn app.main:app --reload  # Backend only
```

## Critical Rules
- ALL database queries must be READ-ONLY. Never allow insert/update/delete.
- Validate every query before execution.
- All DB credentials live in .env — never hardcode.
- Claude tool calls must have a 10-second timeout.

## Architecture
```
User message
  → FastAPI /api/chat endpoint
    → Build Claude API request with dept-specific tools
      → Claude decides which tool(s) to call
        → Backend executes safe MongoDB query
          → Results returned to Claude
            → Claude formats human-readable response
              → Streamed back to frontend (SSE)
```

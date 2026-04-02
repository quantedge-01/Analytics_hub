# Nexus — MCP Analytics Hub

Internal AI-powered analytics dashboard. Query CRM, OMS, PMS, Finance, and HMS databases in plain English via Claude AI.

## Setup

### 1. Configure environment
```bash
cp backend/.env.example backend/.env
# Edit backend/.env with your MongoDB URLs and Anthropic API key
```

### 2. Development
```bash
docker-compose up --build
```
- Frontend: http://localhost:5173
- Backend API: http://localhost:8001
- Health check: http://localhost:8001/api/health

### 3. Production
```bash
docker-compose -f docker-compose.prod.yml up --build -d
```
- App available at http://localhost:80

## Architecture

```
User → Nginx (port 80)
         ├── /          → React frontend (static)
         └── /api/      → FastAPI backend (port 8000)
                              └── Claude API (tool_use)
                                    ├── query_crm  → MongoDB CRM
                                    ├── query_oms  → MongoDB OMS
                                    ├── query_pms  → MongoDB PMS
                                    ├── query_finance → MongoDB Finance
                                    └── query_hms  → MongoDB HMS
```

## API

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/chat | SSE stream — chat with Nexus |
| GET | /api/stats | KPI numbers for all departments |
| GET | /api/health | Health check |

### Chat request body
```json
{
  "message": "How many customers do we have?",
  "history": [
    {"role": "user", "content": "..."},
    {"role": "assistant", "content": "..."}
  ]
}
```

### SSE event types
| Type | Description |
|------|-------------|
| `text` | Streamed text token from Claude |
| `tool_call` | Claude is calling a DB tool |
| `tool_result` | Tool execution finished |
| `error` | Error occurred |
| `done` | Stream complete |

## Security
- All DB queries are read-only (validated in base tool layer)
- Rate limit: 20 chat requests/minute per IP
- Max message length: 2000 characters
- Max results per query: 500 documents
- Query timeout: 10 seconds
- Security headers on all responses

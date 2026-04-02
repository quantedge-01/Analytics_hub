# NEXUS — Specification

## Overview
Internal analytics hub. Employees query business databases in natural language.
AI (Claude) interprets queries, calls the right MongoDB tool, and returns formatted answers.

## Databases (all MongoDB)
| Department | Env Var | Key Collections |
|---|---|---|
| CRM | DATABASE_CRM_URL | customers, leads, contacts, deals |
| OMS | DATABASE_OMS_URL | orders, shipments, returns, products |
| PMS | DATABASE_PMS_URL | projects, tasks, milestones, teams |
| Finance | DATABASE_FINANCE_URL | transactions, invoices, expenses, budgets |
| HMS | DATABASE_HMS_URL | employees, attendance, leaves, payroll |

## Constraints
- Read-only access to all databases
- Max 500 documents returned per query
- 10s query timeout
- No auth for now (internal tool)
- Rate limit: 20 chat messages per user per minute (by IP)

## API Endpoints
- POST /api/chat — main chat endpoint (SSE streaming)
- GET /api/stats — KPI numbers per department
- GET /api/health — health check

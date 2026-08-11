# SamyakSetu Knowledge Graph Index

The project knowledge graph is maintained as two independent documents so frontend and backend ownership can evolve without mixing implementation details.

- [Frontend knowledge graph](frontend-knowledge-graph.md) — Angular application structure, routing, authentication UI, session handling, and shared application shell.
- [Backend knowledge graph](backend-knowledge-graph.md) — FastAPI routes, validation schemas, security, persistence, and SQL Server integration.

## Integration boundary

```mermaid
flowchart LR
    FE[Angular frontend] -->|HTTP JSON: POST /auth/register| BE[FastAPI backend]
    FE -->|HTTP JSON: POST /auth/login| BE
    BE -->|TokenResponse: access_token, token_type| FE
    FE -->|Bearer token on protected requests when interceptor is registered| BE
```

The only implemented cross-stack API area is authentication. The frontend base URL is supplied by Angular environment configuration; the backend permits the Angular development origin through CORS.

# SamyakSetu Backend Knowledge Graph

## Scope

The backend is a FastAPI application in `backend/samyaksetu-api`. Its implemented business area is authentication: registration, credential validation, password hashing, JWT creation, and SQL Server persistence.

## Primary Nodes

| Area | Node | Location | Responsibility |
|---|---|---|---|
| Application | FastAPI app | `main.py` | Creates the app, configures CORS, and includes routers. |
| API | Authentication router | `routers/auth.py` | Implements Register and Login endpoints. |
| Validation | Pydantic auth schemas | `schemas/auth.py` | Defines request and response contracts. |
| Persistence | User SQLAlchemy model | `models/Users.py` | Maps application users to `tbl_Users`. |
| Database | Engine and session provider | `db/database.py` | Builds SQL Server ODBC engine and yields sessions. |
| Security | Password/JWT utilities | `core/security.py` | Hashes/verifies passwords and creates/decodes JWTs. |
| Settings | Environment configuration | `core/config.py` | Loads DB and security configuration from `.env`. |
| Database | SQL Server | External service | Persists `tbl_Users`. |

## Application Graph

```mermaid
flowchart LR
    APP[main.py: FastAPI app] -->|includes| ROUTER[routers/auth.py]
    APP -->|configures| CORS[CORS middleware]

    ROUTER -->|validates with| SCHEMA[schemas/auth.py]
    ROUTER -->|Depends on| DB_SESSION[get_db]
    ROUTER -->|uses| SECURITY[core/security.py]
    ROUTER -->|queries and writes| USER_MODEL[models/Users.py]

    DB_SESSION --> DATABASE[db/database.py]
    DATABASE -->|loads settings| CONFIG[core/config.py]
    CONFIG --> ENV[.env]
    DATABASE --> SQL[(SQL Server)]
    USER_MODEL -->|maps to| USERS[(tbl_Users)]
    SQL --- USERS
```

## API Contracts

| Endpoint | Method | Request schema | Successful response | Failure outcomes |
|---|---|---|---|---|
| `/` | `GET` | None | `{ status, message }` | — |
| `/auth/register` | `POST` | `RegisterRequest` | `MessageResponse` | `400` for duplicate email or mobile number |
| `/auth/login` | `POST` | `LoginRequest` | `TokenResponse` | `401` for invalid credentials |

### Schema graph

```mermaid
classDiagram
    class LoginRequest {
      +EmailStr email
      +str password
    }
    class RegisterRequest {
      +str fullname
      +EmailStr email
      +str password
      +str mobileno
    }
    class TokenResponse {
      +str access_token
      +str token_type = bearer
    }
    class MessageResponse {
      +str message
    }
```

## Registration Flow

```mermaid
sequenceDiagram
    participant C as Client
    participant R as Auth router
    participant DB as SQLAlchemy session
    participant S as Security
    participant SQL as SQL Server

    C->>R: POST /auth/register with RegisterRequest
    R->>DB: Find user by email
    R->>DB: Find user by mobile number
    alt Duplicate email or mobile
        R-->>C: HTTP 400 with detail
    else New user
        R->>S: hash_password(password)
        R->>DB: Add User
        DB->>SQL: INSERT tbl_Users
        R-->>C: MessageResponse
    end
```

## Login Flow

```mermaid
sequenceDiagram
    participant C as Client
    participant R as Auth router
    participant DB as SQLAlchemy session
    participant S as Security
    participant SQL as SQL Server

    C->>R: POST /auth/login with LoginRequest
    R->>DB: Find user by email
    DB->>SQL: SELECT tbl_Users
    alt User absent or password invalid
        R-->>C: HTTP 401 Invalid credentials
    else Credentials valid
        R->>S: verify_password(plain, hash)
        R->>S: create_access_token({sub: email})
        R-->>C: TokenResponse(access_token, token_type)
    end
```

## Persistence Model

```mermaid
erDiagram
    TBL_USERS {
        int UserID PK
        string email UK
        string password
        datetime CreatedAt
        string fullname
        string mobileno
        boolean is_active
    }
```

## Security and Configuration Notes

- Passwords are hashed with `passlib` and bcrypt before storage.
- Passwords are truncated to 72 UTF-8 bytes before bcrypt operations, matching bcrypt input limits.
- JWTs use the `HS256` algorithm and currently have a 30-minute default expiry.
- `core/config.py` loads `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `SECRET_KEY`, `ALGORITHM`, and token expiry configuration from `.env`.
- `core/security.py` currently contains a hard-coded `SECRET_KEY` and `ALGORITHM` rather than reading the loaded settings. This should be aligned before production deployment.
- CORS currently permits `http://localhost:4200`, which is suitable for the Angular development server.

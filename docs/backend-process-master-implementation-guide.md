# Backend Process Master Implementation Guide & Architectural Blueprint

## Purpose
This document is a comprehensive handoff guide and architectural specification for AI agents and developers implementing **Process Master** (`/process`) and future Master modules in the **Samyaksetu FastAPI Backend** (`f:\Payal\Samyaksetu\backend\samyaksetu-api`).

---

## Architectural Principles: Enterprise 3-Layer Pattern

To ensure enterprise scalability, high testability, and zero code duplication across master modules (Process Master, Department Master, Client Type Master, Designation Master, etc.), the backend strictly adopts the **3-Layer Architecture**:

```text
HTTP Request
     │
     ▼
┌────────────────────────────────────────────────────────┐
│ 1. ROUTER LAYER (routers/)                             │
│    - Handles HTTP protocol, endpoints, and status      │
│    - Extracts DTO schemas & dependencies (db session)  │
└────────────────────────────────────────────────────────┘
     │
     ▼
┌────────────────────────────────────────────────────────┐
│ 2. SERVICE LAYER (services/)                           │
│    - Executes business logic & uniqueness rules        │
│    - Orchestrates transactions & raises HTTPExceptions │
└────────────────────────────────────────────────────────┘
     │
     ▼
┌────────────────────────────────────────────────────────┐
│ 3. REPOSITORY LAYER (repositories/)                    │
│    - Encapsulates raw SQLAlchemy queries               │
│    - Extends generic BaseRepository for reuse          │
└────────────────────────────────────────────────────────┘
     │
     ▼
┌────────────────────────────────────────────────────────┐
│ 4. ORM & SCHEMA LAYERS (models/ & schemas/)            │
│    - SQL Server Table Declarative Models (models/)     │
│    - Pydantic DTO contracts (schemas/)                 │
└────────────────────────────────────────────────────────┘
```

---

## Standard Backend Folder Structure

```text
f:\Payal\Samyaksetu\backend\samyaksetu-api\
├── core\
│   ├── config.py             # Environment & settings
│   └── security.py           # JWT & password hashing
├── db\
│   └── database.py           # SQLAlchemy Engine, SessionLocal & get_db()
├── models\                   # SQLAlchemy ORM Table Definitions
│   ├── Users.py              # tbl_Users
│   └── process_master.py     # tbl_ProcessMaster [NEW]
├── schemas\                  # Pydantic Request/Response DTOs
│   ├── auth.py
│   └── process_master.py     # CreateProcessRequest, UpdateProcessRequest, ProcessRowResponse [NEW]
├── repositories\             # Data Access Layer (SQLAlchemy query encapsulation) [NEW]
│   ├── __init__.py
│   └── process_master_repository.py  # Standalone ProcessMasterRepository
├── services\                 # Business Logic Layer [NEW]
│   ├── __init__.py
│   └── process_master_service.py
├── routers\                  # FastAPI HTTP Endpoint Routers
│   ├── auth.py
│   └── process_master.py     # /process router [NEW]
└── main.py                   # App initialization & CORS
```

---

## Detailed Component Specifications for Process Master

### 1. Database Table (`tbl_ProcessMaster`) — `models/process_master.py`
- **Table Name**: `"tbl_ProcessMaster"`
- **Primary Key**: `ID` (`VARCHAR(36)` UUID string, matching `tbl_Users.ID`).
- **Columns**:
  - `ID`: `Column(String(36), primary_key=True, nullable=False)`
  - `processName`: `Column(String(100), unique=True, index=True, nullable=False)`
  - `rate`: `Column(Numeric(10, 2), nullable=False, default=0.0)`
  - `description`: `Column(String(500), nullable=True)`
  - `status`: `Column(String(20), nullable=False, default="Active")`
  - `createdBy`: `Column(String(100), nullable=True, default="System")`
  - `createdDate`: `Column(DateTime(timezone=True), server_default=func.now())`
  - `modifiedDate`: `Column(DateTime(timezone=True), onupdate=func.now(), nullable=True)`

### 2. Pydantic Schemas — `schemas/process_master.py`
- Must use Pydantic v2 `BaseModel` with `ConfigDict(from_attributes=True, populate_by_name=True)`.
- Use Field serialization/aliasing so backend `ID` maps to frontend `id`:
  ```python
  class ProcessRowResponse(BaseModel):
      id: str = Field(alias="ID")
      processName: str
      rate: float
      status: str
      description: Optional[str] = None
      createdBy: Optional[str] = "System"
      createdDate: datetime
      modifiedDate: Optional[datetime] = None
  ```

### 3. Standalone Repository per Master — `repositories/process_master_repository.py`
- Each master module implements its own standalone repository without any generic `BaseRepository` inheritance:
  ```python
  class ProcessMasterRepository:
      def get_all(self, db: Session) -> List[ProcessMaster]: ...
      def get_by_id(self, db: Session, id: str) -> Optional[ProcessMaster]: ...
      def get_by_name(self, db: Session, process_name: str) -> Optional[ProcessMaster]: ...
      def create(self, db: Session, payload: CreateProcessRequest, ID: str, createdDate: datetime) -> ProcessMaster: ...
      def update(self, db: Session, db_obj: ProcessMaster, payload: UpdateProcessRequest, modifiedDate: datetime) -> ProcessMaster: ...
      def delete(self, db: Session, id: str) -> bool: ...
  ```

### 4. Process Master Service — `services/process_master_service.py`
- Handle duplicate `processName` check:
  - If `get_by_name(processName)` exists, raise `HTTPException(status_code=400, detail="Process name already exists")`.
- Assign UUID v4 on create (`ID = str(uuid4())`).
- Return cleanly formatted entities to the router.

### 5. API Endpoints — `routers/process_master.py`
- `GET /process` -> returns `List[ProcessRowResponse]`
- `GET /process/{id}` -> returns `ProcessRowResponse` (404 if not found)
- `POST /process` -> accepts `CreateProcessRequest`, returns 200/201 `ProcessRowResponse`
- `PUT /process/{id}` -> accepts `UpdateProcessRequest`, returns `ProcessRowResponse`
- `DELETE /process/{id}` -> deletes record, returns `{ "message": "Process deleted successfully" }`

---

## How Future Master Modules Should Reuse This Blueprint
1. **Department Master**: Create `models/department_master.py`, inherit `BaseRepository` in `DepartmentRepository`, create `DepartmentService`, and register `routers/department_master.py`.
2. **Designation Master**: Follow the exact same 4-file pattern (Model, Schema, Repository, Service, Router).
3. **Client Type Master**: Same modular pattern—zero architecture rework required.

---

## Testing & Verification Checklist
- [ ] Table `"tbl_ProcessMaster"` is automatically created or migrated.
- [ ] `POST /process` creates record and returns camelCase JSON matching frontend `ProcessRow`.
- [ ] Duplicate `processName` returns `400 Bad Request`.
- [ ] Angular frontend at `http://localhost:4200` successfully loads, adds, edits, and deletes records via `ProcessService`.

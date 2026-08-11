from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from db.database import get_db
from schemas.employee_master import (
    CreateEmployeeRequest,
    EmployeeMessageResponse,
    EmployeeRowResponse,
    UpdateEmployeeRequest,
)
from services.employee_master_service import employee_master_service

router = APIRouter(prefix="/employees", tags=["employee-master"])


@router.get("", response_model=List[EmployeeRowResponse], status_code=status.HTTP_200_OK)
@router.get("/", response_model=List[EmployeeRowResponse], status_code=status.HTTP_200_OK)
def get_all_employees(db: Session = Depends(get_db)):
    """
    Retrieve all employee master entries from the database.
    """
    return employee_master_service.get_all_joined(db)


@router.get("/{id}", response_model=EmployeeRowResponse, status_code=status.HTTP_200_OK)
def get_employee_by_id(id: str, db: Session = Depends(get_db)):
    """
    Retrieve a single employee entry by its ID.
    """
    return employee_master_service.get_by_id_joined(db, id=id)


@router.post("", response_model=EmployeeRowResponse, status_code=status.HTTP_201_CREATED)
@router.post("/", response_model=EmployeeRowResponse, status_code=status.HTTP_201_CREATED)
def create_employee(payload: CreateEmployeeRequest, db: Session = Depends(get_db)):
    """
    Create a new employee master entry.
    """
    created = employee_master_service.create(db, payload=payload)
    return employee_master_service.get_by_id_joined(db, id=created.ID)


@router.put("/{id}", response_model=EmployeeRowResponse, status_code=status.HTTP_200_OK)
def update_employee(id: str, payload: UpdateEmployeeRequest, db: Session = Depends(get_db)):
    """
    Update an existing employee master entry by its ID.
    """
    updated = employee_master_service.update(db, id=id, payload=payload)
    return employee_master_service.get_by_id_joined(db, id=updated.ID)


@router.delete("/{id}", response_model=EmployeeMessageResponse, status_code=status.HTTP_200_OK)
def delete_employee(id: str, db: Session = Depends(get_db)):
    """
    Delete an employee master entry by its ID.
    """
    return employee_master_service.delete(db, id=id)

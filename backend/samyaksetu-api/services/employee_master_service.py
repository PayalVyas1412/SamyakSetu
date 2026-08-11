from datetime import datetime
from typing import List
from uuid import uuid4
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from models.employee_master import EmployeeMaster
from repositories.employee_master_repository import employee_master_repository
from schemas.employee_master import CreateEmployeeRequest, UpdateEmployeeRequest


class EmployeeMasterService:
    def get_all(self, db: Session) -> List[EmployeeMaster]:
        return employee_master_repository.get_all(db)

    def get_all_joined(self, db: Session) -> List[dict]:
        return employee_master_repository.get_all_joined(db)

    def get_by_id(self, db: Session, id: str) -> EmployeeMaster:
        obj = employee_master_repository.get_by_id(db, id=id)
        if not obj:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Employee not found",
            )
        return obj

    def get_by_id_joined(self, db: Session, id: str) -> dict:
        obj = employee_master_repository.get_by_id_joined(db, id=id)
        if not obj:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Employee not found",
            )
        return obj

    def create(self, db: Session, payload: CreateEmployeeRequest) -> EmployeeMaster:
        existing = employee_master_repository.get_by_employee_code(db, employee_code=payload.employeeCode)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Employee code already exists",
            )
        return employee_master_repository.create(
            db,
            payload=payload,
            ID=str(uuid4()),
            createdOn=datetime.now(),
        )

    def update(self, db: Session, id: str, payload: UpdateEmployeeRequest) -> EmployeeMaster:
        db_obj = self.get_by_id(db, id=id)

        if payload.employeeCode and payload.employeeCode.strip().lower() != (db_obj.employeeCode or "").strip().lower():
            existing = employee_master_repository.get_by_employee_code(db, employee_code=payload.employeeCode)
            if existing and existing.ID != id:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Employee code already exists",
                )

        return employee_master_repository.update(
            db,
            db_obj=db_obj,
            payload=payload,
            modifiedOn=datetime.now(),
        )

    def delete(self, db: Session, id: str) -> dict:
        db_obj = self.get_by_id(db, id=id)
        employee_master_repository.delete(db, db_obj=db_obj)
        return {"message": "Employee deleted successfully"}


employee_master_service = EmployeeMasterService()

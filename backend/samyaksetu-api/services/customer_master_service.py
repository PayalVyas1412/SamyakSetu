from datetime import datetime
from typing import List
from uuid import uuid4
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from models.customer_master import CustomerMaster
from repositories.customer_master_repository import customer_master_repository
from schemas.customer_master import CreateCustomerRequest, UpdateCustomerRequest


class CustomerMasterService:
    def get_all(self, db: Session) -> List[CustomerMaster]:
        return customer_master_repository.get_all(db)

    def get_by_id(self, db: Session, id: str) -> CustomerMaster:
        obj = customer_master_repository.get_by_id(db, id=id)
        if not obj:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Customer not found",
            )
        return obj

    def create(self, db: Session, payload: CreateCustomerRequest) -> CustomerMaster:
        existing = customer_master_repository.get_by_company_name(db, company_name=payload.companyName)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Customer company name already exists",
            )
        return customer_master_repository.create(
            db,
            payload=payload,
            ID=str(uuid4()),
            CreatedDate=datetime.now(),
        )

    def update(self, db: Session, id: str, payload: UpdateCustomerRequest) -> CustomerMaster:
        db_obj = self.get_by_id(db, id=id)

        if payload.companyName and payload.companyName.strip().lower() != (db_obj.companyName or "").strip().lower():
            existing = customer_master_repository.get_by_company_name(db, company_name=payload.companyName)
            if existing and existing.ID != id:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Customer company name already exists",
                )

        return customer_master_repository.update(
            db,
            db_obj=db_obj,
            payload=payload,
            ModifiedDate=datetime.now(),
        )

    def delete(self, db: Session, id: str) -> None:
        obj = self.get_by_id(db, id=id)
        customer_master_repository.delete(db, id=obj.ID)


customer_master_service = CustomerMasterService()

from datetime import datetime
from typing import List, Optional
from sqlalchemy import func
from sqlalchemy.orm import Session
from models.customer_master import CustomerMaster
from schemas.customer_master import CreateCustomerRequest, UpdateCustomerRequest


class CustomerMasterRepository:
    def get_all(self, db: Session) -> List[CustomerMaster]:
        return db.query(CustomerMaster).all()

    def get_by_id(self, db: Session, id: str) -> Optional[CustomerMaster]:
        return db.query(CustomerMaster).filter(CustomerMaster.ID == id).first()

    def get_by_company_name(self, db: Session, company_name: str) -> Optional[CustomerMaster]:
        """
        Checks if a customer record with the given company name already exists (case-insensitive).
        """
        if not company_name:
            return None
        return (
            db.query(CustomerMaster)
            .filter(func.lower(CustomerMaster.companyName) == company_name.strip().lower())
            .first()
        )

    def create(
        self,
        db: Session,
        payload: CreateCustomerRequest,
        ID: str,
        CreatedDate: datetime,
    ) -> CustomerMaster:
        obj_data = payload.model_dump(exclude_unset=True)
        obj_data["ID"] = ID
        obj_data["CreatedDate"] = CreatedDate
        db_obj = CustomerMaster(**obj_data)
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def update(
        self,
        db: Session,
        db_obj: CustomerMaster,
        payload: UpdateCustomerRequest,
        ModifiedDate: datetime,
    ) -> CustomerMaster:
        obj_data = payload.model_dump(exclude_unset=True)
        obj_data["ModifiedDate"] = ModifiedDate
        for field, value in obj_data.items():
            if hasattr(db_obj, field) and value is not None:
                setattr(db_obj, field, value)
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def delete(self, db: Session, id: str) -> bool:
        obj = self.get_by_id(db=db, id=id)
        if not obj:
            return False
        db.delete(obj)
        db.commit()
        return True


customer_master_repository = CustomerMasterRepository()

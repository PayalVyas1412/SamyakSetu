from typing import List
from uuid import uuid4
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from models.company_master import CompanyMaster
from repositories.company_master_repository import company_master_repository
from schemas.company_master import CreateCompanyRequest, UpdateCompanyRequest

class CompanyMasterService:
    def get_all(self, db: Session) -> List[CompanyMaster]:
        return company_master_repository.get_all(db)

    def get_by_id(self, db: Session, id: str) -> CompanyMaster:
        obj = company_master_repository.get_by_id(db, id=id)
        if not obj:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Company not found",
            )
        return obj

    def create(self, db: Session, payload: CreateCompanyRequest) -> CompanyMaster:
        new_id = str(uuid4())
        return company_master_repository.create(db, payload=payload, ID=new_id)

    def update(
        self, db: Session, id: str, payload: UpdateCompanyRequest
    ) -> CompanyMaster:
        db_obj = self.get_by_id(db, id=id)
        return company_master_repository.update(db, db_obj=db_obj, payload=payload)

    def delete(self, db: Session, id: str) -> None:
        db_obj = self.get_by_id(db, id=id)
        company_master_repository.delete(db, db_obj=db_obj)

company_master_service = CompanyMasterService()

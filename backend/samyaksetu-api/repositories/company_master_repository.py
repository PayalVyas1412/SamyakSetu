from typing import List, Optional
from sqlalchemy.orm import Session
from models.company_master import CompanyMaster
from schemas.company_master import CreateCompanyRequest, UpdateCompanyRequest

class CompanyMasterRepository:
    def get_all(self, db: Session) -> List[CompanyMaster]:
        return db.query(CompanyMaster).all()

    def get_by_id(self, db: Session, id: str) -> Optional[CompanyMaster]:
        return db.query(CompanyMaster).filter(CompanyMaster.ID == id).first()

    def create(self, db: Session, payload: CreateCompanyRequest, ID: str) -> CompanyMaster:
        db_obj = CompanyMaster(
            ID=ID,
            companyName=payload.companyName,
            shortName=payload.shortName,
            companyType=payload.companyType,
            GSTno=payload.GSTno,
            email=payload.email,
            website=payload.website,
            Address=payload.Address,
            postalcode=payload.postalcode,
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def update(
        self, db: Session, db_obj: CompanyMaster, payload: UpdateCompanyRequest
    ) -> CompanyMaster:
        if payload.companyName is not None:
            db_obj.companyName = payload.companyName
        if payload.shortName is not None:
            db_obj.shortName = payload.shortName
        if payload.companyType is not None:
            db_obj.companyType = payload.companyType
        if payload.GSTno is not None:
            db_obj.GSTno = payload.GSTno
        if payload.email is not None:
            db_obj.email = payload.email
        if payload.website is not None:
            db_obj.website = payload.website
        if payload.Address is not None:
            db_obj.Address = payload.Address
        if payload.postalcode is not None:
            db_obj.postalcode = payload.postalcode

        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def delete(self, db: Session, db_obj: CompanyMaster) -> None:
        db.delete(db_obj)
        db.commit()

company_master_repository = CompanyMasterRepository()

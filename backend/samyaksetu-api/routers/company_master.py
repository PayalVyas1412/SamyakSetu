from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from db.database import get_db
from schemas.company_master import (
    CompanyRowResponse,
    CreateCompanyRequest,
    UpdateCompanyRequest,
)
from services.company_master_service import company_master_service

router = APIRouter(
    prefix="/company",
    tags=["Company Master"],
)

@router.get("", response_model=List[CompanyRowResponse])
def get_all_companies(db: Session = Depends(get_db)):
    return company_master_service.get_all(db)

@router.get("/{id}", response_model=CompanyRowResponse)
def get_company(id: str, db: Session = Depends(get_db)):
    return company_master_service.get_by_id(db, id)

@router.post("", response_model=CompanyRowResponse, status_code=status.HTTP_201_CREATED)
def create_company(
    payload: CreateCompanyRequest, db: Session = Depends(get_db)
):
    return company_master_service.create(db, payload)

@router.put("/{id}", response_model=CompanyRowResponse)
def update_company(
    id: str, payload: UpdateCompanyRequest, db: Session = Depends(get_db)
):
    return company_master_service.update(db, id, payload)

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_company(id: str, db: Session = Depends(get_db)):
    company_master_service.delete(db, id)

from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from db.database import get_db
from schemas.customer_master import (
    CreateCustomerRequest,
    CustomerMessageResponse,
    CustomerRowResponse,
    UpdateCustomerRequest,
)
from services.customer_master_service import customer_master_service

router = APIRouter(prefix="/customers", tags=["customer-master"])


@router.get("", response_model=List[CustomerRowResponse], status_code=status.HTTP_200_OK)
@router.get("/", response_model=List[CustomerRowResponse], status_code=status.HTTP_200_OK)
def get_all_customers(db: Session = Depends(get_db)):
    """
    Retrieve all customer master entries from the database.
    """
    return customer_master_service.get_all(db)


@router.get("/{id}", response_model=CustomerRowResponse, status_code=status.HTTP_200_OK)
def get_customer_by_id(id: str, db: Session = Depends(get_db)):
    """
    Retrieve a single customer entry by its ID.
    """
    return customer_master_service.get_by_id(db, id=id)


@router.post("", response_model=CustomerRowResponse, status_code=status.HTTP_201_CREATED)
@router.post("/", response_model=CustomerRowResponse, status_code=status.HTTP_201_CREATED)
def create_customer(payload: CreateCustomerRequest, db: Session = Depends(get_db)):
    """
    Create a new customer master entry.
    """
    return customer_master_service.create(db, payload=payload)


@router.put("/{id}", response_model=CustomerRowResponse, status_code=status.HTTP_200_OK)
def update_customer(id: str, payload: UpdateCustomerRequest, db: Session = Depends(get_db)):
    """
    Update an existing customer master entry by its ID.
    """
    return customer_master_service.update(db, id=id, payload=payload)


@router.delete("/{id}", response_model=CustomerMessageResponse, status_code=status.HTTP_200_OK)
def delete_customer(id: str, db: Session = Depends(get_db)):
    """
    Delete a customer master entry by its ID.
    """
    customer_master_service.delete(db, id=id)
    return {"message": "Customer deleted successfully"}

from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from db.database import get_db
from schemas.barcode import (
    CreateBarcodeRequest,
    BarcodeMessageResponse,
    BarcodeRowResponse,
    UpdateBarcodeRequest,
)
from services.barcode_service import barcode_service

router = APIRouter(prefix="/barcodes", tags=["barcode-master"])


@router.get("", response_model=List[BarcodeRowResponse], status_code=status.HTTP_200_OK)
@router.get("/", response_model=List[BarcodeRowResponse], status_code=status.HTTP_200_OK)
def get_all_barcodes(db: Session = Depends(get_db)):
    """
    Retrieve all barcode master records from the database.
    """
    return barcode_service.get_all(db)


@router.get("/{id}", response_model=BarcodeRowResponse, status_code=status.HTTP_200_OK)
def get_barcode_by_id(id: str, db: Session = Depends(get_db)):
    """
    Retrieve a single barcode record by its ID.
    """
    return barcode_service.get_by_id(db, id=id)


@router.post("", response_model=BarcodeRowResponse, status_code=status.HTTP_201_CREATED)
@router.post("/", response_model=BarcodeRowResponse, status_code=status.HTTP_201_CREATED)
def create_barcode(payload: CreateBarcodeRequest, db: Session = Depends(get_db)):
    """
    Create a new barcode master record.
    """
    return barcode_service.create(db, payload=payload)


@router.put("/{id}", response_model=BarcodeRowResponse, status_code=status.HTTP_200_OK)
def update_barcode(id: str, payload: UpdateBarcodeRequest, db: Session = Depends(get_db)):
    """
    Update an existing barcode master record by its ID.
    """
    return barcode_service.update(db, id=id, payload=payload)


@router.delete("/{id}", response_model=BarcodeMessageResponse, status_code=status.HTTP_200_OK)
def delete_barcode(id: str, db: Session = Depends(get_db)):
    """
    Delete a barcode master record by its ID.
    """
    barcode_service.delete(db, id=id)
    return BarcodeMessageResponse(message="Barcode deleted successfully")

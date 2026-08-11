from datetime import datetime, timezone
from typing import List
from uuid import uuid4
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from models.barcode import BarcodeMaster
from repositories.barcode_repository import barcode_repository
from schemas.barcode import CreateBarcodeRequest, UpdateBarcodeRequest


class BarcodeService:
    def get_all(self, db: Session) -> List[BarcodeMaster]:
        return barcode_repository.get_all(db)

    def get_by_id(self, db: Session, id: str) -> BarcodeMaster:
        obj = barcode_repository.get_by_id(db, id=id)
        if not obj:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Barcode record not found",
            )
        return obj

    def create(self, db: Session, payload: CreateBarcodeRequest) -> BarcodeMaster:
        existing = barcode_repository.get_by_barcode(db, barcode=payload.barcode)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Barcode already exists",
            )
        return barcode_repository.create(
            db,
            payload=payload,
            ID=str(uuid4()),
            createdDate=datetime.now(timezone.utc),
        )

    def update(self, db: Session, id: str, payload: UpdateBarcodeRequest) -> BarcodeMaster:
        db_obj = self.get_by_id(db, id=id)

        if payload.barcode and payload.barcode.strip().lower() != (db_obj.Barcode or "").strip().lower():
            existing = barcode_repository.get_by_barcode(db, barcode=payload.barcode)
            if existing and existing.ID != id:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Barcode already exists",
                )

        return barcode_repository.update(
            db,
            db_obj=db_obj,
            payload=payload,
            modifiedDate=datetime.now(timezone.utc),
        )

    def delete(self, db: Session, id: str) -> None:
        obj = self.get_by_id(db, id=id)
        barcode_repository.delete(db, id=obj.ID)


barcode_service = BarcodeService()

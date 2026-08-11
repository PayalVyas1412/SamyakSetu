from datetime import datetime
from typing import List, Optional
from sqlalchemy import func
from sqlalchemy.orm import Session
from models.barcode import BarcodeMaster
from schemas.barcode import CreateBarcodeRequest, UpdateBarcodeRequest


class BarcodeRepository:
    def get_all(self, db: Session) -> List[BarcodeMaster]:
        return db.query(BarcodeMaster).all()

    def get_by_id(self, db: Session, id: str) -> Optional[BarcodeMaster]:
        return db.query(BarcodeMaster).filter(BarcodeMaster.ID == id).first()

    def get_by_barcode(self, db: Session, barcode: str) -> Optional[BarcodeMaster]:
        return (
            db.query(BarcodeMaster)
            .filter(func.lower(BarcodeMaster.Barcode) == barcode.strip().lower())
            .first()
        )

    def create(
        self,
        db: Session,
        payload: CreateBarcodeRequest,
        ID: str,
        createdDate: datetime,
    ) -> BarcodeMaster:
        db_obj = BarcodeMaster(
            ID=ID,
            Barcode=payload.barcode.strip(),
            createdDate=createdDate,
            ModifiedDate=None,
            createdBy=payload.createdBy or "samyak_admin",
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def update(
        self,
        db: Session,
        db_obj: BarcodeMaster,
        payload: UpdateBarcodeRequest,
        modifiedDate: datetime,
    ) -> BarcodeMaster:
        if payload.barcode is not None:
            db_obj.Barcode = payload.barcode.strip()
        if payload.createdBy is not None:
            db_obj.createdBy = payload.createdBy
        db_obj.ModifiedDate = modifiedDate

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


barcode_repository = BarcodeRepository()

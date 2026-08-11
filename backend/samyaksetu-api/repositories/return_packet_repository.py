from datetime import date
from typing import List, Optional
from sqlalchemy import func
from sqlalchemy.orm import Session
from models.return_packet import ReturnPacketMaster
from models.barcode import BarcodeMaster
from schemas.return_packet import CreateReturnPacketRequest, UpdateReturnPacketRequest


class ReturnPacketRepository:
    def get_all(self, db: Session) -> List[ReturnPacketMaster]:
        return db.query(ReturnPacketMaster).all()

    def get_all_joined(self, db: Session) -> List[dict]:
        rows = (
            db.query(
                ReturnPacketMaster,
                BarcodeMaster.Barcode.label("barcode_name"),
            )
            .join(
                BarcodeMaster,
                (ReturnPacketMaster.Barcode == BarcodeMaster.ID)
                | (ReturnPacketMaster.Barcode == BarcodeMaster.Barcode),
            )
            .all()
        )
        results = []
        for rp, b_name in rows:
            data = rp.__dict__.copy()
            data["BarcodeID"] = rp.Barcode
            data["Barcode"] = b_name or rp.Barcode
            results.append(data)
        return results

    def get_by_id(self, db: Session, id: str) -> Optional[ReturnPacketMaster]:
        return db.query(ReturnPacketMaster).filter(ReturnPacketMaster.ID == id).first()

    def get_by_id_joined(self, db: Session, id: str) -> Optional[dict]:
        row = (
            db.query(
                ReturnPacketMaster,
                BarcodeMaster.Barcode.label("barcode_name"),
            )
            .join(
                BarcodeMaster,
                (ReturnPacketMaster.Barcode == BarcodeMaster.ID)
                | (ReturnPacketMaster.Barcode == BarcodeMaster.Barcode),
            )
            .filter(ReturnPacketMaster.ID == id)
            .first()
        )
        if not row:
            rp = self.get_by_id(db, id=id)
            if not rp:
                return None
            data = rp.__dict__.copy()
            data["BarcodeID"] = rp.Barcode
            data["Barcode"] = rp.Barcode
            return data
        rp, b_name = row
        data = rp.__dict__.copy()
        data["BarcodeID"] = rp.Barcode
        data["Barcode"] = b_name or rp.Barcode
        return data

    def get_by_barcode(self, db: Session, barcode: str) -> Optional[ReturnPacketMaster]:
        if not barcode:
            return None
        return (
            db.query(ReturnPacketMaster)
            .filter(func.lower(ReturnPacketMaster.Barcode) == barcode.strip().lower())
            .first()
        )

    def create(
        self,
        db: Session,
        payload: CreateReturnPacketRequest,
        ID: str,
        issue_date_obj: Optional[date] = None,
    ) -> ReturnPacketMaster:
        db_obj = ReturnPacketMaster(
            ID=ID,
            Barcode=payload.barcode,
            Packet=payload.packetNo,
            Ref=payload.refNo,
            IssueDate=issue_date_obj,
            Carat=payload.carat,
            Pcs=str(payload.pcs or 0),
            StockCc=str(payload.stockCc or 0),
            StockPcs=str(payload.stockPcs or 0),
            Weight=int(float(payload.weight or 0)),
            Mtype=payload.mType,
            returnTo=payload.returnTo,
            Event=payload.event,
            Asort=payload.asort,
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def update(
        self,
        db: Session,
        db_obj: ReturnPacketMaster,
        payload: UpdateReturnPacketRequest,
        issue_date_obj: Optional[date] = None,
    ) -> ReturnPacketMaster:
        if payload.barcode is not None:
            db_obj.Barcode = payload.barcode
        if payload.packetNo is not None:
            db_obj.Packet = payload.packetNo
        if payload.refNo is not None:
            db_obj.Ref = payload.refNo
        if issue_date_obj is not None:
            db_obj.IssueDate = issue_date_obj
        if payload.carat is not None:
            db_obj.Carat = payload.carat
        if payload.pcs is not None:
            db_obj.Pcs = str(payload.pcs)
        if payload.stockCc is not None:
            db_obj.StockCc = str(payload.stockCc)
        if payload.stockPcs is not None:
            db_obj.StockPcs = str(payload.stockPcs)
        if payload.weight is not None:
            db_obj.Weight = int(float(payload.weight))
        if payload.mType is not None:
            db_obj.Mtype = payload.mType
        if payload.returnTo is not None:
            db_obj.returnTo = payload.returnTo
        if payload.event is not None:
            db_obj.Event = payload.event
        if payload.asort is not None:
            db_obj.Asort = payload.asort

        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def delete(self, db: Session, db_obj: ReturnPacketMaster) -> None:
        db.delete(db_obj)
        db.commit()


return_packet_repository = ReturnPacketRepository()

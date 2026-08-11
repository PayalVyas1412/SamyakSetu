from datetime import datetime
from typing import List, Optional
from uuid import uuid4
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from models.return_packet import ReturnPacketMaster
from repositories.return_packet_repository import return_packet_repository
from schemas.return_packet import CreateReturnPacketRequest, UpdateReturnPacketRequest


class ReturnPacketService:
    def get_all(self, db: Session) -> List[ReturnPacketMaster]:
        return return_packet_repository.get_all(db)

    def get_all_joined(self, db: Session) -> List[dict]:
        return return_packet_repository.get_all_joined(db)

    def get_by_id(self, db: Session, id: str) -> ReturnPacketMaster:
        obj = return_packet_repository.get_by_id(db, id=id)
        if not obj:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Return packet not found",
            )
        return obj

    def get_by_id_joined(self, db: Session, id: str) -> dict:
        obj = return_packet_repository.get_by_id_joined(db, id=id)
        if not obj:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Return packet not found",
            )
        return obj

    def create(self, db: Session, payload: CreateReturnPacketRequest) -> ReturnPacketMaster:
        existing = return_packet_repository.get_by_barcode(db, barcode=payload.barcode)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Return packet with this barcode already exists",
            )

        issue_date_obj = None
        if payload.issueDate and payload.issueDate != "-" and payload.issueDate.strip():
            try:
                issue_date_obj = datetime.strptime(payload.issueDate.strip(), "%Y-%m-%d").date()
            except ValueError:
                pass
        elif not payload.issueDate:
            issue_date_obj = datetime.now().date()

        return return_packet_repository.create(
            db,
            payload=payload,
            ID=str(uuid4()),
            issue_date_obj=issue_date_obj,
        )

    def update(self, db: Session, id: str, payload: UpdateReturnPacketRequest) -> ReturnPacketMaster:
        db_obj = self.get_by_id(db, id=id)

        if payload.barcode and payload.barcode.strip().lower() != (db_obj.Barcode or "").strip().lower():
            existing = return_packet_repository.get_by_barcode(db, barcode=payload.barcode)
            if existing and existing.ID != id:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Return packet with this barcode already exists",
                )

        issue_date_obj = None
        if payload.issueDate and payload.issueDate != "-" and payload.issueDate.strip():
            try:
                issue_date_obj = datetime.strptime(payload.issueDate.strip(), "%Y-%m-%d").date()
            except ValueError:
                pass

        return return_packet_repository.update(
            db,
            db_obj=db_obj,
            payload=payload,
            issue_date_obj=issue_date_obj,
        )

    def delete(self, db: Session, id: str) -> None:
        obj = self.get_by_id(db, id=id)
        return_packet_repository.delete(db, db_obj=obj)


return_packet_service = ReturnPacketService()

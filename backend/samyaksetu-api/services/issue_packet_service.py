from datetime import datetime
from typing import List, Optional
from uuid import uuid4
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from models.issue_packet import IssuePacketMaster
from repositories.issue_packet_repository import issue_packet_repository
from schemas.issue_packet import CreateIssuePacketRequest, UpdateIssuePacketRequest


class IssuePacketService:
    def get_all_joined(self, db: Session) -> List[dict]:
        return issue_packet_repository.get_all_joined(db)

    def get_by_id_joined(self, db: Session, id: str) -> dict:
        obj = issue_packet_repository.get_by_id_joined(db, id=id)
        if not obj:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Issue packet not found",
            )
        return obj

    def create(self, db: Session, payload: CreateIssuePacketRequest) -> dict:
        issue_date_obj = None
        if payload.issueDate and payload.issueDate != "-" and str(payload.issueDate).strip():
            date_str = str(payload.issueDate).strip()
            for fmt in ("%Y-%m-%d", "%d-%m-%Y", "%d/%m/%Y", "%Y/%m/%d"):
                try:
                    issue_date_obj = datetime.strptime(date_str, fmt).date()
                    break
                except ValueError:
                    pass
        elif not payload.issueDate:
            issue_date_obj = datetime.now().date()

        new_id = str(uuid4())
        issue_packet_repository.create(
            db,
            payload=payload,
            ID=new_id,
            issue_date_obj=issue_date_obj,
        )
        return self.get_by_id_joined(db, id=new_id)

    def update(self, db: Session, id: str, payload: UpdateIssuePacketRequest) -> dict:
        db_obj = issue_packet_repository.get_by_id(db, id=id)
        if not db_obj:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Issue packet not found",
            )

        issue_date_obj = None
        if payload.issueDate and payload.issueDate != "-" and str(payload.issueDate).strip():
            date_str = str(payload.issueDate).strip()
            for fmt in ("%Y-%m-%d", "%d-%m-%Y", "%d/%m/%Y", "%Y/%m/%d"):
                try:
                    issue_date_obj = datetime.strptime(date_str, fmt).date()
                    break
                except ValueError:
                    pass

        issue_packet_repository.update(
            db,
            db_obj=db_obj,
            payload=payload,
            issue_date_obj=issue_date_obj,
        )
        return self.get_by_id_joined(db, id=id)

    def delete(self, db: Session, id: str) -> None:
        db_obj = issue_packet_repository.get_by_id(db, id=id)
        if not db_obj:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Issue packet not found",
            )
        issue_packet_repository.delete(db, db_obj=db_obj)


issue_packet_service = IssuePacketService()

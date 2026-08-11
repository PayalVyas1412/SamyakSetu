from datetime import datetime, timezone
from typing import List
from uuid import uuid4
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from models.process_master import ProcessMaster
from repositories.process_master_repository import process_master_repository
from schemas.process_master import CreateProcessRequest, UpdateProcessRequest


class ProcessMasterService:
    def get_all(self, db: Session) -> List[ProcessMaster]:
        return process_master_repository.get_all(db)

    def get_by_id(self, db: Session, id: str) -> ProcessMaster:
        obj = process_master_repository.get_by_id(db, id=id)
        if not obj:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Process not found",
            )
        return obj

    def create(self, db: Session, payload: CreateProcessRequest) -> ProcessMaster:
        existing = process_master_repository.get_by_name(db, process_name=payload.processName)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Process name already exists",
            )
        return process_master_repository.create(
            db,
            payload=payload,
            ID=str(uuid4()),
            createdDate=datetime.now(timezone.utc),
        )

    def update(self, db: Session, id: str, payload: UpdateProcessRequest) -> ProcessMaster:
        db_obj = self.get_by_id(db, id=id)

        if payload.processName and payload.processName.strip().lower() != db_obj.processName.strip().lower():
            existing = process_master_repository.get_by_name(db, process_name=payload.processName)
            if existing and existing.ID != id:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Process name already exists",
                )

        return process_master_repository.update(
            db,
            db_obj=db_obj,
            payload=payload,
            modifiedDate=datetime.now(timezone.utc),
        )

    def delete(self, db: Session, id: str) -> None:
        obj = self.get_by_id(db, id=id)
        process_master_repository.delete(db, id=obj.ID)


process_master_service = ProcessMasterService()

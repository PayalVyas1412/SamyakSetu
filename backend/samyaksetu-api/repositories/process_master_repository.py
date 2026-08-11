from datetime import datetime
from typing import List, Optional
from sqlalchemy import func
from sqlalchemy.orm import Session
from models.process_master import ProcessMaster
from schemas.process_master import CreateProcessRequest, UpdateProcessRequest


class ProcessMasterRepository:
    def get_all(self, db: Session) -> List[ProcessMaster]:
        return db.query(ProcessMaster).all()

    def get_by_id(self, db: Session, id: str) -> Optional[ProcessMaster]:
        return db.query(ProcessMaster).filter(ProcessMaster.ID == id).first()

    def get_by_name(self, db: Session, process_name: str) -> Optional[ProcessMaster]:
        """
        Checks if a process record with the given name already exists (case-insensitive).
        """
        return (
            db.query(ProcessMaster)
            .filter(func.lower(ProcessMaster.processName) == process_name.strip().lower())
            .first()
        )

    def create(
        self,
        db: Session,
        payload: CreateProcessRequest,
        ID: str,
        createdDate: datetime,
    ) -> ProcessMaster:
        obj_data = payload.model_dump(exclude_unset=True)
        obj_data["ID"] = ID
        obj_data["createdDate"] = createdDate
        db_obj = ProcessMaster(**obj_data)
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def update(
        self,
        db: Session,
        db_obj: ProcessMaster,
        payload: UpdateProcessRequest,
        modifiedDate: datetime,
    ) -> ProcessMaster:
        obj_data = payload.model_dump(exclude_unset=True)
        obj_data["modifiedDate"] = modifiedDate
        for field, value in obj_data.items():
            if hasattr(db_obj, field) and value is not None:
                setattr(db_obj, field, value)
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


process_master_repository = ProcessMasterRepository()

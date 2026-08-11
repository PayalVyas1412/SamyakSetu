from datetime import datetime
from typing import List, Optional
from sqlalchemy import func
from sqlalchemy.orm import Session
from models.employee_master import EmployeeMaster
from models.process_master import ProcessMaster
from schemas.employee_master import CreateEmployeeRequest, UpdateEmployeeRequest


class EmployeeMasterRepository:
    def get_all(self, db: Session) -> List[EmployeeMaster]:
        return db.query(EmployeeMaster).order_by(EmployeeMaster.createdOn.desc()).all()

    def get_all_joined(self, db: Session) -> List[dict]:
        rows = (
            db.query(
                EmployeeMaster,
                ProcessMaster.processName.label("process_name"),
            )
            .outerjoin(
                ProcessMaster,
                (EmployeeMaster.Process == ProcessMaster.ID)
                | (EmployeeMaster.Process == ProcessMaster.processName),
            )
            .order_by(EmployeeMaster.createdOn.desc())
            .all()
        )
        results = []
        for emp, p_name in rows:
            data = emp.__dict__.copy()
            data["ProcessID"] = emp.Process
            data["Process"] = p_name or emp.Process
            results.append(data)
        return results

    def get_by_id(self, db: Session, id: str) -> Optional[EmployeeMaster]:
        return db.query(EmployeeMaster).filter(EmployeeMaster.ID == id).first()

    def get_by_id_joined(self, db: Session, id: str) -> Optional[dict]:
        row = (
            db.query(
                EmployeeMaster,
                ProcessMaster.processName.label("process_name"),
            )
            .outerjoin(
                ProcessMaster,
                (EmployeeMaster.Process == ProcessMaster.ID)
                | (EmployeeMaster.Process == ProcessMaster.processName),
            )
            .filter(EmployeeMaster.ID == id)
            .first()
        )
        if not row:
            emp = self.get_by_id(db, id=id)
            if not emp:
                return None
            data = emp.__dict__.copy()
            data["ProcessID"] = emp.Process
            data["Process"] = emp.Process
            return data
        emp, p_name = row
        data = emp.__dict__.copy()
        data["ProcessID"] = emp.Process
        data["Process"] = p_name or emp.Process
        return data

    def get_by_employee_code(self, db: Session, employee_code: str) -> Optional[EmployeeMaster]:
        if not employee_code:
            return None
        return (
            db.query(EmployeeMaster)
            .filter(func.lower(EmployeeMaster.employeeCode) == employee_code.strip().lower())
            .first()
        )

    def create(
        self,
        db: Session,
        payload: CreateEmployeeRequest,
        ID: str,
        createdOn: datetime,
    ) -> EmployeeMaster:
        obj_data = payload.model_dump(exclude_unset=True)
        obj_data["ID"] = ID
        obj_data["createdOn"] = createdOn

        # Clean empty string DOJ to None for SQL date column
        if "DOJ" in obj_data and (not obj_data["DOJ"] or not str(obj_data["DOJ"]).strip()):
            obj_data["DOJ"] = None

        proc_val = obj_data.pop("process", None)
        proc_id_val = obj_data.pop("processId", None)
        obj_data["Process"] = proc_val or proc_id_val or None

        db_obj = EmployeeMaster(**obj_data)
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def update(
        self,
        db: Session,
        db_obj: EmployeeMaster,
        payload: UpdateEmployeeRequest,
        modifiedOn: datetime,
    ) -> EmployeeMaster:
        update_data = payload.model_dump(exclude_unset=True)

        if "DOJ" in update_data and (not update_data["DOJ"] or not str(update_data["DOJ"]).strip()):
            update_data["DOJ"] = None

        proc_val = update_data.pop("process", None)
        proc_id_val = update_data.pop("processId", None)
        if proc_val is not None or proc_id_val is not None:
            setattr(db_obj, "Process", proc_val or proc_id_val or None)

        for field, value in update_data.items():
            setattr(db_obj, field, value)

        db_obj.modifiedOn = modifiedOn
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def delete(self, db: Session, db_obj: EmployeeMaster) -> None:
        db.delete(db_obj)
        db.commit()


employee_master_repository = EmployeeMasterRepository()

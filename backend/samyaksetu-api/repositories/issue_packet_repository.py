from datetime import date
from typing import List, Optional
from sqlalchemy.orm import Session
from models.issue_packet import IssuePacketMaster
from models.process_master import ProcessMaster
from models.employee_master import EmployeeMaster
from models.barcode import BarcodeMaster
from schemas.issue_packet import CreateIssuePacketRequest, UpdateIssuePacketRequest


class IssuePacketRepository:
    def get_all(self, db: Session) -> List[IssuePacketMaster]:
        return db.query(IssuePacketMaster).all()

    def get_all_joined(self, db: Session) -> List[dict]:
        rows = (
            db.query(
                IssuePacketMaster,
                ProcessMaster.processName.label("proc_name"),
                EmployeeMaster.employeeName.label("emp_name"),
                BarcodeMaster.Barcode.label("barcode_name"),
            )
            .join(
                ProcessMaster,
                (IssuePacketMaster.processID == ProcessMaster.ID)
                | (IssuePacketMaster.processID == ProcessMaster.processName),
            )
            .join(
                EmployeeMaster,
                (IssuePacketMaster.employeeID == EmployeeMaster.ID)
                | (IssuePacketMaster.employeeID == EmployeeMaster.employeeName),
            )
            .join(
                BarcodeMaster,
                (IssuePacketMaster.barcodeID == BarcodeMaster.ID)
                | (IssuePacketMaster.barcodeID == BarcodeMaster.Barcode),
            )
            .all()
        )
        results = []
        for ip, proc_name, emp_name, bc_name in rows:
            data = ip.__dict__.copy()
            data["id"] = ip.ID
            data["ID"] = ip.ID
            data["processID"] = ip.processID
            data["processName"] = proc_name or ip.processID
            data["employeeID"] = ip.employeeID
            data["employeeName"] = emp_name or ip.employeeID
            data["barcodeID"] = ip.barcodeID
            data["barcode"] = bc_name or ip.barcodeID
            results.append(data)
        return results

    def get_by_id(self, db: Session, id: str) -> Optional[IssuePacketMaster]:
        return db.query(IssuePacketMaster).filter(IssuePacketMaster.ID == id).first()

    def get_by_id_joined(self, db: Session, id: str) -> Optional[dict]:
        row = (
            db.query(
                IssuePacketMaster,
                ProcessMaster.processName.label("proc_name"),
                EmployeeMaster.employeeName.label("emp_name"),
                BarcodeMaster.Barcode.label("barcode_name"),
            )
            .join(
                ProcessMaster,
                (IssuePacketMaster.processID == ProcessMaster.ID)
                | (IssuePacketMaster.processID == ProcessMaster.processName),
            )
            .join(
                EmployeeMaster,
                (IssuePacketMaster.employeeID == EmployeeMaster.ID)
                | (IssuePacketMaster.employeeID == EmployeeMaster.employeeName),
            )
            .join(
                BarcodeMaster,
                (IssuePacketMaster.barcodeID == BarcodeMaster.ID)
                | (IssuePacketMaster.barcodeID == BarcodeMaster.Barcode),
            )
            .filter(IssuePacketMaster.ID == id)
            .first()
        )
        if not row:
            ip = self.get_by_id(db, id=id)
            if not ip:
                return None
            data = ip.__dict__.copy()
            data["id"] = ip.ID
            data["ID"] = ip.ID
            data["processID"] = ip.processID
            data["processName"] = ip.processID
            data["employeeID"] = ip.employeeID
            data["employeeName"] = ip.employeeID
            data["barcodeID"] = ip.barcodeID
            data["barcode"] = ip.barcodeID
            return data
        ip, proc_name, emp_name, bc_name = row
        data = ip.__dict__.copy()
        data["id"] = ip.ID
        data["ID"] = ip.ID
        data["processID"] = ip.processID
        data["processName"] = proc_name or ip.processID
        data["employeeID"] = ip.employeeID
        data["employeeName"] = emp_name or ip.employeeID
        data["barcodeID"] = ip.barcodeID
        data["barcode"] = bc_name or ip.barcodeID
        return data

    def create(
        self,
        db: Session,
        payload: CreateIssuePacketRequest,
        ID: str,
        issue_date_obj: Optional[date] = None,
    ) -> IssuePacketMaster:
        db_obj = IssuePacketMaster(
            ID=ID,
            processID=payload.processID,
            employeeID=payload.employeeID,
            barcodeID=payload.barcodeID,
            ref=payload.ref,
            packet=payload.packet,
            shape=payload.shape,
            color=payload.color,
            clarity=payload.clarity,
            issueDate=issue_date_obj,
            carat=payload.carat,
            pcs=payload.pcs,
            stockCts=payload.stockCts,
            stockPcs=payload.stockPcs,
            lastEmployee=payload.lastEmployee,
            Event=payload.Event,
            Bkg=int(float(payload.Bkg or 0)),
            pp=int(float(payload.pp or 0)),
            Assort=payload.Assort,
            CreatedBy=payload.CreatedBy,
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def update(
        self,
        db: Session,
        db_obj: IssuePacketMaster,
        payload: UpdateIssuePacketRequest,
        issue_date_obj: Optional[date] = None,
    ) -> IssuePacketMaster:
        if payload.processID is not None:
            db_obj.processID = payload.processID
        if payload.employeeID is not None:
            db_obj.employeeID = payload.employeeID
        if payload.barcodeID is not None:
            db_obj.barcodeID = payload.barcodeID
        if payload.ref is not None:
            db_obj.ref = payload.ref
        if payload.packet is not None:
            db_obj.packet = payload.packet
        if payload.shape is not None:
            db_obj.shape = payload.shape
        if payload.color is not None:
            db_obj.color = payload.color
        if payload.clarity is not None:
            db_obj.clarity = payload.clarity
        if issue_date_obj is not None:
            db_obj.issueDate = issue_date_obj
        if payload.carat is not None:
            db_obj.carat = payload.carat
        if payload.pcs is not None:
            db_obj.pcs = payload.pcs
        if payload.stockCts is not None:
            db_obj.stockCts = payload.stockCts
        if payload.stockPcs is not None:
            db_obj.stockPcs = payload.stockPcs
        if payload.lastEmployee is not None:
            db_obj.lastEmployee = payload.lastEmployee
        if payload.Event is not None:
            db_obj.Event = payload.Event
        if payload.Bkg is not None:
            db_obj.Bkg = int(float(payload.Bkg or 0))
        if payload.pp is not None:
            db_obj.pp = int(float(payload.pp or 0))
        if payload.Assort is not None:
            db_obj.Assort = payload.Assort
        if payload.CreatedBy is not None:
            db_obj.CreatedBy = payload.CreatedBy

        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def delete(self, db: Session, db_obj: IssuePacketMaster) -> None:
        db.delete(db_obj)
        db.commit()


issue_packet_repository = IssuePacketRepository()


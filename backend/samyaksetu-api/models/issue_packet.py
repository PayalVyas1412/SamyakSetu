from datetime import datetime
from sqlalchemy import Column, String, Integer, Date, Float, DateTime
from db.database import Base


class IssuePacketMaster(Base):
    __tablename__ = "tbl_issuePacket"

    ID = Column(String(36), primary_key=True, nullable=False)
    processID = Column(String(100), index=True, nullable=True)
    employeeID = Column(String(100), index=True, nullable=True)
    barcodeID = Column(String(100), index=True, nullable=True)
    ref = Column(String(100), nullable=True)
    packet = Column(String(100), nullable=True)
    shape = Column(String(100), nullable=True)
    color = Column(String(100), nullable=True)
    clarity = Column(String(100), nullable=True)
    issueDate = Column(Date, nullable=True)
    carat = Column(String(100), nullable=True)
    pcs = Column(String(100), nullable=True)
    stockCts = Column(String(100), nullable=True)
    stockPcs = Column(String(100), nullable=True)
    lastEmployee = Column(String(100), nullable=True)
    Event = Column(String(100), nullable=True)
    Bkg = Column(Integer, nullable=True)
    pp = Column(Integer, nullable=True)
    Assort = Column(String(100), nullable=True)
    CreatedBy = Column(String(100), nullable=True)
    CreatedDate = Column(DateTime, default=datetime.utcnow, nullable=True)
    ModifiedDate = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=True)

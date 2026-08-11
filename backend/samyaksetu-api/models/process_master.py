from sqlalchemy import Column, String, Numeric, DateTime
from sqlalchemy.sql import func
from db.database import Base

class ProcessMaster(Base):
    __tablename__ = "tbl_ProcessMaster"

    ID = Column(String(36), primary_key=True, nullable=False)
    processName = Column(String(100), unique=True, index=True, nullable=False)
    rate = Column(Numeric(10, 2), nullable=False, default=0.0)
    description = Column(String(500), nullable=True)
    status = Column(String(20), nullable=False, default="Active")
    createdBy = Column(String(100), nullable=True, default="System")
    createdDate = Column(DateTime(timezone=True), server_default=func.now())
    modifiedDate = Column(DateTime(timezone=True), onupdate=func.now(), nullable=True)

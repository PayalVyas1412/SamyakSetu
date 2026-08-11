from sqlalchemy import Column, String, DateTime, Date
from sqlalchemy.sql import func
from db.database import Base


class EmployeeMaster(Base):
    __tablename__ = "tbl_EmployeeDetails"

    ID = Column(String(36), primary_key=True, nullable=False)
    employeeCode = Column(String(100), index=True, nullable=True)
    employeeName = Column(String(50), index=True, nullable=True)
    mobileno = Column(String(10), nullable=True)
    email = Column(String(100), nullable=True)
    Address = Column(String(200), nullable=True)
    Shift = Column(String(50), nullable=True)
    Department = Column(String(100), nullable=True)
    Designation = Column(String(50), nullable=True)
    DOJ = Column(Date, nullable=True)
    Process = Column(String(100), index=True, nullable=True)
    createdOn = Column(DateTime, server_default=func.now(), nullable=True)
    modifiedOn = Column(DateTime, onupdate=func.now(), nullable=True)
    createdBy = Column(String(50), nullable=True, default="ADMIN")

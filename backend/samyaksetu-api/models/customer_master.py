from sqlalchemy import Column, String, DateTime
from sqlalchemy.sql import func
from db.database import Base


class CustomerMaster(Base):
    __tablename__ = "tbl_CustomerDetails"

    ID = Column(String(36), primary_key=True, nullable=False)
    customerName = Column(String(100), index=True, nullable=True)
    contactno = Column(String(10), nullable=True)
    email = Column(String(100), nullable=True)
    GSTno = Column(String(100), nullable=True)
    Adresss = Column(String(200), nullable=True)
    city = Column(String(50), nullable=True)
    state = Column(String(50), nullable=True)
    Country = Column(String(50), nullable=True)
    postalCode = Column(String(20), nullable=True)
    companyName = Column(String(100), index=True, nullable=True)
    CreatedDate = Column(DateTime, server_default=func.now(), nullable=True)
    ModifiedDate = Column(DateTime, onupdate=func.now(), nullable=True)
    CreatedBy = Column(String(50), nullable=True, default="samyak_admin")

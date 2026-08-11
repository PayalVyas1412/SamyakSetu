from sqlalchemy import Column, String, Integer
from db.database import Base

class CompanyMaster(Base):
    __tablename__ = "tbl_Company_master"

    ID = Column(String(36), primary_key=True, nullable=False)
    companyName = Column(String(100), nullable=True)
    shortName = Column(String(50), nullable=True)
    companyType = Column(String(50), nullable=True)
    GSTno = Column(String(20), nullable=True)
    email = Column(String(50), nullable=True)
    website = Column(String(50), nullable=True)
    Address = Column(String(200), nullable=True)
    postalcode = Column(Integer, nullable=True)

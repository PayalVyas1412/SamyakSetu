from sqlalchemy import Column, String, DateTime
from db.database import Base


class BarcodeMaster(Base):
    __tablename__ = "tbl_BarcodeMaster"

    ID = Column(String(36), primary_key=True, nullable=False)
    Barcode = Column(String(100), unique=True, index=True, nullable=True)
    createdDate = Column(DateTime(timezone=False), nullable=True)
    ModifiedDate = Column(DateTime(timezone=False), nullable=True)
    createdBy = Column(String(50), nullable=True)

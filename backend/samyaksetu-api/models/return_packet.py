from sqlalchemy import Column, String, Integer, Date
from db.database import Base


class ReturnPacketMaster(Base):
    __tablename__ = "tbl_returnPacket"

    ID = Column(String(36), primary_key=True, nullable=False)
    Barcode = Column(String(100), index=True, nullable=True)
    Packet = Column(String(50), nullable=True)
    Ref = Column(String(50), nullable=True)
    IssueDate = Column(Date, nullable=True)
    Carat = Column(String(50), nullable=True)
    Pcs = Column(String(50), nullable=True)
    StockCc = Column(String(50), nullable=True)
    StockPcs = Column(String(100), nullable=True)
    Weight = Column(Integer, nullable=True)
    Mtype = Column(String(100), nullable=True)
    returnTo = Column(String(100), nullable=True)
    Event = Column(String(100), nullable=True)
    Asort = Column(String(100), nullable=True)

from sqlalchemy import Column,Integer, String,Boolean,DateTime
from sqlalchemy.sql import func
from db.database import Base

class User(Base):
    __tablename__="tbl_Users"
    ID=Column(String(36),primary_key=True,nullable=False)
    email= Column(String(100), unique=True, index=True, nullable=False)
    password= Column(String(100), nullable=False)
    createdAt = Column(DateTime(timezone=True), server_default=func.now())
    username= Column(String(50), nullable=False)
    mobileno=Column(String(11),nullable=False)
    is_active     = Column(Boolean, default=True)
    fullname= Column(String(100), nullable=False)




  
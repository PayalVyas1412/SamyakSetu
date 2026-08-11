from typing import Optional
from pydantic import BaseModel, Field

class CompanyBase(BaseModel):
    companyName: str
    shortName: Optional[str] = None
    companyType: Optional[str] = None
    GSTno: Optional[str] = None
    email: Optional[str] = None
    website: Optional[str] = None
    Address: Optional[str] = None
    postalcode: Optional[int] = None

class CreateCompanyRequest(CompanyBase):
    pass

class UpdateCompanyRequest(BaseModel):
    companyName: Optional[str] = None
    shortName: Optional[str] = None
    companyType: Optional[str] = None
    GSTno: Optional[str] = None
    email: Optional[str] = None
    website: Optional[str] = None
    Address: Optional[str] = None
    postalcode: Optional[int] = None

class CompanyRowResponse(CompanyBase):
    id: str = Field(validation_alias="ID")

    class Config:
        from_attributes = True
        populate_by_name = True

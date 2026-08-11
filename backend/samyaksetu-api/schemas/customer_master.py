from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field, ConfigDict, EmailStr


class CreateCustomerRequest(BaseModel):
    customerName: str
    companyName: str
    contactno: str
    email: str
    GSTno: Optional[str] = None
    Adresss: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    Country: Optional[str] = None
    postalCode: Optional[str] = None
    CreatedBy: Optional[str] = "samyak_admin"


class UpdateCustomerRequest(BaseModel):
    customerName: Optional[str] = None
    companyName: Optional[str] = None
    contactno: Optional[str] = None
    email: Optional[str] = None
    GSTno: Optional[str] = None
    Adresss: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    Country: Optional[str] = None
    postalCode: Optional[str] = None
    CreatedBy: Optional[str] = None


class CustomerRowResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    id: str = Field(validation_alias="ID")
    customerName: Optional[str] = None
    companyName: Optional[str] = None
    contactno: Optional[str] = None
    email: Optional[str] = None
    GSTno: Optional[str] = None
    Adresss: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    Country: Optional[str] = None
    postalCode: Optional[str] = None
    CreatedBy: Optional[str] = "samyak_admin"
    CreatedDate: Optional[datetime] = None
    ModifiedDate: Optional[datetime] = None


class CustomerMessageResponse(BaseModel):
    message: str

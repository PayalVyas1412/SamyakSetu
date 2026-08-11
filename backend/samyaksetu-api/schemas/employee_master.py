from datetime import datetime, date
from typing import Optional
from pydantic import BaseModel, Field, ConfigDict


class CreateEmployeeRequest(BaseModel):
    employeeCode: str
    employeeName: str
    mobileno: str
    email: str
    Address: Optional[str] = None
    Shift: Optional[str] = None
    Department: Optional[str] = None
    Designation: Optional[str] = None
    DOJ: Optional[str] = None
    process: Optional[str] = None
    processId: Optional[str] = None
    createdBy: Optional[str] = "ADMIN"


class UpdateEmployeeRequest(BaseModel):
    employeeCode: Optional[str] = None
    employeeName: Optional[str] = None
    mobileno: Optional[str] = None
    email: Optional[str] = None
    Address: Optional[str] = None
    Shift: Optional[str] = None
    Department: Optional[str] = None
    Designation: Optional[str] = None
    DOJ: Optional[str] = None
    process: Optional[str] = None
    processId: Optional[str] = None
    createdBy: Optional[str] = None


class EmployeeRowResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    id: str = Field(validation_alias="ID")
    employeeCode: Optional[str] = None
    employeeName: Optional[str] = None
    mobileno: Optional[str] = None
    email: Optional[str] = None
    Address: Optional[str] = None
    Shift: Optional[str] = None
    Department: Optional[str] = None
    Designation: Optional[str] = None
    DOJ: Optional[date] = None
    process: Optional[str] = Field(None, validation_alias="Process")
    processId: Optional[str] = Field(None, validation_alias="ProcessID")
    createdOn: Optional[datetime] = None
    modifiedOn: Optional[datetime] = None
    createdBy: Optional[str] = "ADMIN"


class EmployeeMessageResponse(BaseModel):
    message: str

from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field, ConfigDict


class CreateProcessRequest(BaseModel):
    processName: str
    rate: float
    status: str = "Active"
    description: Optional[str] = None
    createdBy: Optional[str] = "System"


class UpdateProcessRequest(BaseModel):
    processName: Optional[str] = None
    rate: Optional[float] = None
    status: Optional[str] = None
    description: Optional[str] = None
    createdBy: Optional[str] = None


class ProcessRowResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    id: str = Field(validation_alias="ID")
    processName: str
    rate: float
    status: str
    description: Optional[str] = None
    createdBy: Optional[str] = "System"
    createdDate: Optional[datetime] = None
    modifiedDate: Optional[datetime] = None


class ProcessMessageResponse(BaseModel):
    message: str

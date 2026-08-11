from datetime import date, datetime
from typing import Optional, Any
from pydantic import BaseModel, ConfigDict, Field, field_validator


class CreateBarcodeRequest(BaseModel):
    barcode: str
    createdBy: Optional[str] = "samyak_admin"


class UpdateBarcodeRequest(BaseModel):
    barcode: Optional[str] = None
    createdBy: Optional[str] = None


class BarcodeRowResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    id: str = Field(validation_alias="ID")
    barcode: Optional[str] = Field(None, validation_alias="Barcode")
    createdDate: Optional[str] = Field(None, validation_alias="createdDate")
    ModifiedDate: Optional[str] = Field(None, validation_alias="ModifiedDate")
    createdBy: Optional[str] = Field(None, validation_alias="createdBy")

    @field_validator("createdDate", "ModifiedDate", mode="before")
    @classmethod
    def format_date(cls, v: Any) -> Optional[str]:
        if v is None or v == "":
            return None
        if isinstance(v, (date, datetime)):
            return v.strftime("%Y-%m-%d %H:%M:%S")
        return str(v)


class BarcodeMessageResponse(BaseModel):
    message: str

from typing import Optional, Any
from pydantic import BaseModel, ConfigDict, Field, field_validator
from datetime import date, datetime


class CreateReturnPacketRequest(BaseModel):
    barcode: str
    refNo: str
    packetNo: str
    issueDate: Optional[str] = None
    carat: Optional[str] = None
    pcs: Optional[int] = 0
    stockCc: Optional[int] = 0
    stockPcs: Optional[int] = 0
    weight: Optional[float] = 0.0
    mType: Optional[str] = None
    returnTo: Optional[str] = None
    event: Optional[str] = None
    asort: Optional[str] = None
    CreatedBy: Optional[str] = None


class UpdateReturnPacketRequest(BaseModel):
    barcode: Optional[str] = None
    refNo: Optional[str] = None
    packetNo: Optional[str] = None
    issueDate: Optional[str] = None
    carat: Optional[str] = None
    pcs: Optional[int] = None
    stockCc: Optional[int] = None
    stockPcs: Optional[int] = None
    weight: Optional[float] = None
    mType: Optional[str] = None
    returnTo: Optional[str] = None
    event: Optional[str] = None
    asort: Optional[str] = None
    CreatedBy: Optional[str] = None


class ReturnPacketRowResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    id: str = Field(validation_alias="ID")
    barcode: Optional[str] = Field(None, validation_alias="Barcode")
    barcodeId: Optional[str] = Field(None, validation_alias="BarcodeID")
    refNo: Optional[str] = Field(None, validation_alias="Ref")
    packetNo: Optional[str] = Field(None, validation_alias="Packet")
    issueDate: Optional[str] = Field(None, validation_alias="IssueDate")
    carat: Optional[str] = Field(None, validation_alias="Carat")
    pcs: Optional[int] = Field(0, validation_alias="Pcs")
    stockCc: Optional[int] = Field(0, validation_alias="StockCc")
    stockPcs: Optional[int] = Field(0, validation_alias="StockPcs")
    weight: Optional[float] = Field(0.0, validation_alias="Weight")
    mType: Optional[str] = Field(None, validation_alias="Mtype")
    returnTo: Optional[str] = Field(None, validation_alias="returnTo")
    event: Optional[str] = Field(None, validation_alias="Event")
    asort: Optional[str] = Field(None, validation_alias="Asort")

    @field_validator("issueDate", mode="before")
    @classmethod
    def format_issue_date(cls, v: Any) -> Optional[str]:
        if v is None or v == "":
            return "-"
        if isinstance(v, (date, datetime)):
            return v.strftime("%Y-%m-%d")
        return str(v)

    @field_validator("pcs", "stockCc", "stockPcs", mode="before")
    @classmethod
    def coerce_int(cls, v: Any) -> int:
        if v is None or v == "":
            return 0
        try:
            return int(float(v))
        except (ValueError, TypeError):
            return 0

    @field_validator("weight", mode="before")
    @classmethod
    def coerce_float(cls, v: Any) -> float:
        if v is None or v == "":
            return 0.0
        try:
            return float(v)
        except (ValueError, TypeError):
            return 0.0


class ReturnPacketMessageResponse(BaseModel):
    message: str

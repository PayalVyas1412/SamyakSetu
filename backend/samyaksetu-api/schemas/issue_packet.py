from typing import Optional, Any
from pydantic import BaseModel, ConfigDict, Field, field_validator
from datetime import date, datetime


class CreateIssuePacketRequest(BaseModel):
    processID: Optional[str] = None
    employeeID: Optional[str] = None
    barcodeID: Optional[str] = None
    ref: Optional[str] = None
    packet: Optional[str] = None
    shape: Optional[str] = None
    color: Optional[str] = None
    clarity: Optional[str] = None
    issueDate: Optional[str] = None
    carat: Optional[str] = None
    pcs: Optional[str] = None
    stockCts: Optional[str] = None
    stockPcs: Optional[str] = None
    lastEmployee: Optional[str] = None
    Event: Optional[str] = None
    Bkg: Optional[Any] = "0"
    pp: Optional[Any] = "0"
    Assort: Optional[str] = None
    CreatedBy: Optional[str] = None


class UpdateIssuePacketRequest(BaseModel):
    processID: Optional[str] = None
    employeeID: Optional[str] = None
    barcodeID: Optional[str] = None
    ref: Optional[str] = None
    packet: Optional[str] = None
    shape: Optional[str] = None
    color: Optional[str] = None
    clarity: Optional[str] = None
    issueDate: Optional[str] = None
    carat: Optional[str] = None
    pcs: Optional[str] = None
    stockCts: Optional[str] = None
    stockPcs: Optional[str] = None
    lastEmployee: Optional[str] = None
    Event: Optional[str] = None
    Bkg: Optional[Any] = None
    pp: Optional[Any] = None
    Assort: Optional[str] = None
    CreatedBy: Optional[str] = None


class IssuePacketRowResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    id: str = Field(validation_alias="ID")
    processID: Optional[str] = Field(None, validation_alias="processID")
    processName: Optional[str] = Field(None, validation_alias="processName")
    process: Optional[str] = Field(None, validation_alias="processName")
    employeeID: Optional[str] = Field(None, validation_alias="employeeID")
    employeeName: Optional[str] = Field(None, validation_alias="employeeName")
    employee: Optional[str] = Field(None, validation_alias="employeeName")
    barcodeID: Optional[str] = Field(None, validation_alias="barcodeID")
    barcode: Optional[str] = Field(None, validation_alias="barcode")
    ref: Optional[str] = Field(None, validation_alias="ref")
    packet: Optional[str] = Field(None, validation_alias="packet")
    shape: Optional[str] = Field(None, validation_alias="shape")
    color: Optional[str] = Field(None, validation_alias="color")
    clarity: Optional[str] = Field(None, validation_alias="clarity")
    issueDate: Optional[str] = Field(None, validation_alias="issueDate")
    carat: Optional[str] = Field(None, validation_alias="carat")
    pcs: Optional[str] = Field(None, validation_alias="pcs")
    stockCts: Optional[str] = Field(None, validation_alias="stockCts")
    stockPcs: Optional[str] = Field(None, validation_alias="stockPcs")
    lastEmployee: Optional[str] = Field(None, validation_alias="lastEmployee")
    Event: Optional[str] = Field(None, validation_alias="Event")
    Bkg: Optional[Any] = Field("0", validation_alias="Bkg")
    pp: Optional[Any] = Field("0", validation_alias="pp")
    Assort: Optional[str] = Field(None, validation_alias="Assort")
    CreatedBy: Optional[str] = Field(None, validation_alias="CreatedBy")

    @field_validator("issueDate", mode="before")
    @classmethod
    def format_issue_date(cls, v: Any) -> Optional[str]:
        if v is None or v == "":
            return "-"
        if isinstance(v, (date, datetime)):
            return v.strftime("%Y-%m-%d")
        return str(v)

    @field_validator("Bkg", "pp", mode="before")
    @classmethod
    def coerce_float(cls, v: Any) -> float:
        if v is None or v == "":
            return 0.0
        try:
            return float(v)
        except (ValueError, TypeError):
            return 0.0


class IssuePacketMessageResponse(BaseModel):
    message: str

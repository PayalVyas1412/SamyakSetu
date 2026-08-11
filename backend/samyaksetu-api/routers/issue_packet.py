from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from db.database import get_db
from schemas.issue_packet import (
    CreateIssuePacketRequest,
    IssuePacketMessageResponse,
    IssuePacketRowResponse,
    UpdateIssuePacketRequest,
)
from services.issue_packet_service import issue_packet_service

router = APIRouter(prefix="/issue-packets", tags=["issue-packet-master"])


@router.get("", response_model=List[IssuePacketRowResponse], status_code=status.HTTP_200_OK)
@router.get("/", response_model=List[IssuePacketRowResponse], status_code=status.HTTP_200_OK)
def get_all_issue_packets(db: Session = Depends(get_db)):
    """
    Retrieve all issue packet master entries from the database with INNER JOIN to Process, Employee, and Barcode.
    """
    return issue_packet_service.get_all_joined(db)


@router.get("/{id}", response_model=IssuePacketRowResponse, status_code=status.HTTP_200_OK)
def get_issue_packet_by_id(id: str, db: Session = Depends(get_db)):
    """
    Retrieve a single issue packet entry by its ID.
    """
    return issue_packet_service.get_by_id_joined(db, id=id)


@router.post("", response_model=IssuePacketRowResponse, status_code=status.HTTP_201_CREATED)
@router.post("/", response_model=IssuePacketRowResponse, status_code=status.HTTP_201_CREATED)
def create_issue_packet(payload: CreateIssuePacketRequest, db: Session = Depends(get_db)):
    """
    Create a new issue packet entry.
    """
    return issue_packet_service.create(db, payload=payload)


@router.put("/{id}", response_model=IssuePacketRowResponse, status_code=status.HTTP_200_OK)
def update_issue_packet(id: str, payload: UpdateIssuePacketRequest, db: Session = Depends(get_db)):
    """
    Update an existing issue packet entry by its ID.
    """
    return issue_packet_service.update(db, id=id, payload=payload)


@router.delete("/{id}", response_model=IssuePacketMessageResponse, status_code=status.HTTP_200_OK)
def delete_issue_packet(id: str, db: Session = Depends(get_db)):
    """
    Delete an issue packet entry by its ID.
    """
    issue_packet_service.delete(db, id=id)
    return {"message": "Issue packet entry deleted successfully"}

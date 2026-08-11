from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from db.database import get_db
from schemas.return_packet import (
    CreateReturnPacketRequest,
    ReturnPacketMessageResponse,
    ReturnPacketRowResponse,
    UpdateReturnPacketRequest,
)
from services.return_packet_service import return_packet_service

router = APIRouter(prefix="/return-packets", tags=["return-packet-master"])


@router.get("", response_model=List[ReturnPacketRowResponse], status_code=status.HTTP_200_OK)
@router.get("/", response_model=List[ReturnPacketRowResponse], status_code=status.HTTP_200_OK)
def get_all_return_packets(db: Session = Depends(get_db)):
    """
    Retrieve all return packet master entries from the database.
    """
    return return_packet_service.get_all_joined(db)


@router.get("/{id}", response_model=ReturnPacketRowResponse, status_code=status.HTTP_200_OK)
def get_return_packet_by_id(id: str, db: Session = Depends(get_db)):
    """
    Retrieve a single return packet entry by its ID.
    """
    return return_packet_service.get_by_id_joined(db, id=id)


@router.post("", response_model=ReturnPacketRowResponse, status_code=status.HTTP_201_CREATED)
@router.post("/", response_model=ReturnPacketRowResponse, status_code=status.HTTP_201_CREATED)
def create_return_packet(payload: CreateReturnPacketRequest, db: Session = Depends(get_db)):
    """
    Create a new return packet master entry.
    """
    obj = return_packet_service.create(db, payload=payload)
    return return_packet_service.get_by_id_joined(db, id=obj.ID)


@router.put("/{id}", response_model=ReturnPacketRowResponse, status_code=status.HTTP_200_OK)
def update_return_packet(id: str, payload: UpdateReturnPacketRequest, db: Session = Depends(get_db)):
    """
    Update an existing return packet master entry by its ID.
    """
    obj = return_packet_service.update(db, id=id, payload=payload)
    return return_packet_service.get_by_id_joined(db, id=obj.ID)


@router.delete("/{id}", response_model=ReturnPacketMessageResponse, status_code=status.HTTP_200_OK)
def delete_return_packet(id: str, db: Session = Depends(get_db)):
    """
    Delete a return packet master entry by its ID.
    """
    return_packet_service.delete(db, id=id)
    return {"message": "Return packet entry deleted successfully"}

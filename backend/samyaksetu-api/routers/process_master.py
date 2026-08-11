from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from db.database import get_db
from schemas.process_master import (
    CreateProcessRequest,
    ProcessMessageResponse,
    ProcessRowResponse,
    UpdateProcessRequest,
)
from services.process_master_service import process_master_service

router = APIRouter(prefix="/process", tags=["process-master"])


@router.get("", response_model=List[ProcessRowResponse], status_code=status.HTTP_200_OK)
def get_all_processes(db: Session = Depends(get_db)):
    """
    Retrieve all process master entries from the database.
    """
    return process_master_service.get_all(db)


@router.get("/{id}", response_model=ProcessRowResponse, status_code=status.HTTP_200_OK)
def get_process_by_id(id: str, db: Session = Depends(get_db)):
    """
    Retrieve a single process entry by its ID.
    """
    return process_master_service.get_by_id(db, id=id)


@router.post("", response_model=ProcessRowResponse, status_code=status.HTTP_201_CREATED)
def create_process(payload: CreateProcessRequest, db: Session = Depends(get_db)):
    """
    Create a new process master entry.
    """
    return process_master_service.create(db, payload=payload)


@router.put("/{id}", response_model=ProcessRowResponse, status_code=status.HTTP_200_OK)
def update_process(id: str, payload: UpdateProcessRequest, db: Session = Depends(get_db)):
    """
    Update an existing process master entry by its ID.
    """
    return process_master_service.update(db, id=id, payload=payload)


@router.delete("/{id}", response_model=ProcessMessageResponse, status_code=status.HTTP_200_OK)
def delete_process(id: str, db: Session = Depends(get_db)):
    """
    Delete a process master entry by its ID.
    """
    process_master_service.delete(db, id=id)
    return {"message": "Process deleted successfully"}

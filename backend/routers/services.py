from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
import sys
sys.path.append('..')

from database import get_db
from models import Service
from schemas import ServiceCreate, ServiceUpdate, ServiceResponse, ServiceType

router = APIRouter(prefix="/services", tags=["services"])

def calculate_service_response(service: Service) -> dict:
    monthly_equivalent = service.average_value / 2 if service.is_bimonthly else service.average_value
    
    return {
        "id": service.id,
        "service_type": service.service_type,
        "name": service.name,
        "average_value": service.average_value,
        "is_bimonthly": service.is_bimonthly,
        "is_active": service.is_active,
        "monthly_equivalent": monthly_equivalent,
    }

@router.get("/", response_model=List[ServiceResponse])
async def get_services(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Service).where(Service.is_active == True))
    services = result.scalars().all()
    return [calculate_service_response(s) for s in services]

@router.get("/{service_id}", response_model=ServiceResponse)
async def get_service(service_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Service).where(Service.id == service_id))
    service = result.scalar_one_or_none()
    if not service:
        raise HTTPException(status_code=404, detail="Service not found")
    return calculate_service_response(service)

@router.post("/", response_model=ServiceResponse)
async def create_service(service_data: ServiceCreate, db: AsyncSession = Depends(get_db)):
    if service_data.service_type == ServiceType.WATER:
        service_data = ServiceCreate(
            **{**service_data.model_dump(), "is_bimonthly": True}
        )
    
    service = Service(**service_data.model_dump())
    db.add(service)
    await db.commit()
    await db.refresh(service)
    return calculate_service_response(service)

@router.patch("/{service_id}", response_model=ServiceResponse)
async def update_service(service_id: int, service_data: ServiceUpdate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Service).where(Service.id == service_id))
    service = result.scalar_one_or_none()
    if not service:
        raise HTTPException(status_code=404, detail="Service not found")
    
    update_data = service_data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(service, key, value)
    
    await db.commit()
    await db.refresh(service)
    return calculate_service_response(service)

@router.delete("/{service_id}")
async def delete_service(service_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Service).where(Service.id == service_id))
    service = result.scalar_one_or_none()
    if not service:
        raise HTTPException(status_code=404, detail="Service not found")
    
    service.is_active = False
    await db.commit()
    return {"message": "Service deleted successfully"}

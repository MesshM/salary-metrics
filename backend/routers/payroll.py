from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
import sys
sys.path.append('..')

from database import get_db
from models import Payroll, PaymentFrequency
from schemas import PayrollCreate, PayrollUpdate, PayrollResponse

router = APIRouter(prefix="/payroll", tags=["payroll"])

TRANSPORT_SUBSIDY = 249095
HEALTH_RATE = 0.04
PENSION_RATE = 0.04

def calculate_payroll_response(payroll: Payroll) -> dict:
    base_for_deductions = payroll.gross_salary
    health_deduction = base_for_deductions * HEALTH_RATE
    pension_deduction = base_for_deductions * PENSION_RATE
    total_deductions = health_deduction + pension_deduction
    
    total_with_subsidy = payroll.gross_salary
    if payroll.include_transport_subsidy:
        total_with_subsidy += payroll.transport_subsidy
    
    net_salary = total_with_subsidy - total_deductions
    per_payment = net_salary / 2 if payroll.payment_frequency == PaymentFrequency.BIWEEKLY else net_salary
    
    return {
        "id": payroll.id,
        "gross_salary": payroll.gross_salary,
        "include_transport_subsidy": payroll.include_transport_subsidy,
        "transport_subsidy": payroll.transport_subsidy,
        "payment_frequency": payroll.payment_frequency,
        "is_active": payroll.is_active,
        "total_with_subsidy": total_with_subsidy,
        "health_deduction": health_deduction,
        "pension_deduction": pension_deduction,
        "total_deductions": total_deductions,
        "net_salary": net_salary,
        "per_payment": per_payment,
    }

@router.get("/", response_model=List[PayrollResponse])
async def get_payrolls(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Payroll).where(Payroll.is_active == True))
    payrolls = result.scalars().all()
    return [calculate_payroll_response(p) for p in payrolls]

@router.get("/current", response_model=PayrollResponse)
async def get_current_payroll(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Payroll).where(Payroll.is_active == True).order_by(Payroll.id.desc())
    )
    payroll = result.scalars().first()
    if not payroll:
        raise HTTPException(status_code=404, detail="No active payroll found")
    return calculate_payroll_response(payroll)

@router.post("/", response_model=PayrollResponse)
async def create_payroll(payroll_data: PayrollCreate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Payroll).where(Payroll.is_active == True))
    existing = result.scalars().all()
    for p in existing:
        p.is_active = False
    
    payroll = Payroll(
        **payroll_data.model_dump(),
        transport_subsidy=TRANSPORT_SUBSIDY
    )
    db.add(payroll)
    await db.commit()
    await db.refresh(payroll)
    return calculate_payroll_response(payroll)

@router.patch("/{payroll_id}", response_model=PayrollResponse)
async def update_payroll(payroll_id: int, payroll_data: PayrollUpdate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Payroll).where(Payroll.id == payroll_id))
    payroll = result.scalar_one_or_none()
    if not payroll:
        raise HTTPException(status_code=404, detail="Payroll not found")
    
    update_data = payroll_data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(payroll, key, value)
    
    await db.commit()
    await db.refresh(payroll)
    return calculate_payroll_response(payroll)

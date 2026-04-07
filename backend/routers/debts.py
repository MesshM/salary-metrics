from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
from datetime import date
from dateutil.relativedelta import relativedelta
import sys
sys.path.append('..')

from database import get_db
from models import Debt
from schemas import DebtCreate, DebtUpdate, DebtResponse

router = APIRouter(prefix="/debts", tags=["debts"])

def calculate_debt_response(debt: Debt) -> dict:
    total_with_interest = debt.installment_value * debt.total_installments
    total_interest = total_with_interest - debt.total_debt
    remaining_installments = debt.total_installments - debt.paid_installments
    remaining_amount = remaining_installments * debt.installment_value
    estimated_end_date = debt.start_date + relativedelta(months=debt.total_installments)
    
    return {
        "id": debt.id,
        "name": debt.name,
        "entity": debt.entity,
        "total_installments": debt.total_installments,
        "paid_installments": debt.paid_installments,
        "total_debt": debt.total_debt,
        "installment_value": debt.installment_value,
        "payment_day": debt.payment_day,
        "start_date": debt.start_date,
        "is_active": debt.is_active,
        "total_with_interest": total_with_interest,
        "total_interest": total_interest,
        "remaining_installments": remaining_installments,
        "remaining_amount": remaining_amount,
        "estimated_end_date": estimated_end_date,
    }

@router.get("/", response_model=List[DebtResponse])
async def get_debts(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Debt).where(Debt.is_active == True))
    debts = result.scalars().all()
    return [calculate_debt_response(d) for d in debts]

@router.get("/{debt_id}", response_model=DebtResponse)
async def get_debt(debt_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Debt).where(Debt.id == debt_id))
    debt = result.scalar_one_or_none()
    if not debt:
        raise HTTPException(status_code=404, detail="Debt not found")
    return calculate_debt_response(debt)

@router.post("/", response_model=DebtResponse)
async def create_debt(debt_data: DebtCreate, db: AsyncSession = Depends(get_db)):
    debt = Debt(**debt_data.model_dump())
    db.add(debt)
    await db.commit()
    await db.refresh(debt)
    return calculate_debt_response(debt)

@router.patch("/{debt_id}", response_model=DebtResponse)
async def update_debt(debt_id: int, debt_data: DebtUpdate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Debt).where(Debt.id == debt_id))
    debt = result.scalar_one_or_none()
    if not debt:
        raise HTTPException(status_code=404, detail="Debt not found")
    
    update_data = debt_data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(debt, key, value)
    
    await db.commit()
    await db.refresh(debt)
    return calculate_debt_response(debt)

@router.delete("/{debt_id}")
async def delete_debt(debt_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Debt).where(Debt.id == debt_id))
    debt = result.scalar_one_or_none()
    if not debt:
        raise HTTPException(status_code=404, detail="Debt not found")
    
    debt.is_active = False
    await db.commit()
    return {"message": "Debt deleted successfully"}

@router.post("/{debt_id}/pay")
async def pay_installment(debt_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Debt).where(Debt.id == debt_id))
    debt = result.scalar_one_or_none()
    if not debt:
        raise HTTPException(status_code=404, detail="Debt not found")
    
    if debt.paid_installments >= debt.total_installments:
        raise HTTPException(status_code=400, detail="Debt already fully paid")
    
    debt.paid_installments += 1
    if debt.paid_installments >= debt.total_installments:
        debt.is_active = False
    
    await db.commit()
    await db.refresh(debt)
    return calculate_debt_response(debt)

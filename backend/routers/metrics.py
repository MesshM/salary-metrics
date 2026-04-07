from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
import sys
sys.path.append('..')

from database import get_db
from models import Debt, Service, Payroll, PaymentFrequency
from schemas import MetricsResponse

router = APIRouter(prefix="/metrics", tags=["metrics"])

HEALTH_RATE = 0.04
PENSION_RATE = 0.04

@router.get("/", response_model=MetricsResponse)
async def get_metrics(db: AsyncSession = Depends(get_db)):
    payroll_result = await db.execute(
        select(Payroll).where(Payroll.is_active == True).order_by(Payroll.id.desc())
    )
    payroll = payroll_result.scalars().first()
    
    if not payroll:
        raise HTTPException(status_code=404, detail="No active payroll configured")
    
    health_deduction = payroll.gross_salary * HEALTH_RATE
    pension_deduction = payroll.gross_salary * PENSION_RATE
    total_deductions = health_deduction + pension_deduction
    
    total_with_subsidy = payroll.gross_salary
    if payroll.include_transport_subsidy:
        total_with_subsidy += payroll.transport_subsidy
    
    net_salary = total_with_subsidy - total_deductions
    per_payment = net_salary / 2 if payroll.payment_frequency == PaymentFrequency.BIWEEKLY else net_salary
    
    debts_result = await db.execute(select(Debt).where(Debt.is_active == True))
    debts = debts_result.scalars().all()
    
    debts_detail = []
    total_monthly_debts = 0
    for debt in debts:
        debts_detail.append({
            "id": debt.id,
            "name": debt.name,
            "entity": debt.entity,
            "monthly_payment": debt.installment_value,
            "payment_day": debt.payment_day,
            "remaining": debt.total_installments - debt.paid_installments,
        })
        total_monthly_debts += debt.installment_value
    
    services_result = await db.execute(select(Service).where(Service.is_active == True))
    services = services_result.scalars().all()
    
    services_detail = []
    total_monthly_services = 0
    for service in services:
        monthly_equiv = service.average_value / 2 if service.is_bimonthly else service.average_value
        services_detail.append({
            "id": service.id,
            "name": service.name,
            "type": service.service_type.value,
            "value": service.average_value,
            "is_bimonthly": service.is_bimonthly,
            "payment_day": service.payment_day if service.payment_day else 15,
            "monthly_equivalent": monthly_equiv,
        })
        total_monthly_services += monthly_equiv
    
    total_monthly_expenses = total_monthly_debts + total_monthly_services
    monthly_available = net_salary - total_monthly_expenses
    per_payment_available = monthly_available / 2 if payroll.payment_frequency == PaymentFrequency.BIWEEKLY else monthly_available
    
    payment_suggestions = []
    
    if payroll.payment_frequency == PaymentFrequency.BIWEEKLY:
        first_half_debts = [d for d in debts_detail if d["payment_day"] <= 15]
        second_half_debts = [d for d in debts_detail if d["payment_day"] > 15]
        
        first_half_total = sum(d["monthly_payment"] for d in first_half_debts)
        second_half_total = sum(d["monthly_payment"] for d in second_half_debts)
        
        services_total = total_monthly_services
        
        payment_suggestions.append(
            f"💰 Primera quincena: Deudas ${first_half_total:,.0f} COP (días 1-15)"
        )
        payment_suggestions.append(
            f"💰 Segunda quincena: Deudas ${second_half_total:,.0f} COP (días 16-31)"
        )
        payment_suggestions.append(
            f"🏠 Servicios mensuales: ${services_total:,.0f} COP - Distribuir entre quincenas"
        )
        
        if first_half_total > per_payment:
            payment_suggestions.append(
                "⚠️ Las deudas de la primera quincena superan el pago. Considera renegociar fechas."
            )
        if second_half_total > per_payment:
            payment_suggestions.append(
                "⚠️ Las deudas de la segunda quincena superan el pago. Considera renegociar fechas."
            )
        
        savings_suggestion = per_payment_available * 0.2
        payment_suggestions.append(
            f"💡 Sugerencia: Ahorra ${savings_suggestion:,.0f} COP por quincena (20% del disponible)"
        )
    else:
        payment_suggestions.append(
            f"💰 Pago mensual de deudas: ${total_monthly_debts:,.0f} COP"
        )
        payment_suggestions.append(
            f"🏠 Pago mensual de servicios: ${total_monthly_services:,.0f} COP"
        )
        savings_suggestion = monthly_available * 0.2
        payment_suggestions.append(
            f"💡 Sugerencia: Ahorra ${savings_suggestion:,.0f} COP al mes (20% del disponible)"
        )
    
    return MetricsResponse(
        net_salary=net_salary,
        per_payment=per_payment,
        payment_frequency=payroll.payment_frequency,
        total_monthly_debts=total_monthly_debts,
        total_monthly_services=total_monthly_services,
        total_monthly_expenses=total_monthly_expenses,
        monthly_available=monthly_available,
        per_payment_available=per_payment_available,
        debts_detail=debts_detail,
        services_detail=services_detail,
        payment_suggestions=payment_suggestions,
    )

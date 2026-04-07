from pydantic import BaseModel, Field
from datetime import date
from typing import Optional, List
from enum import Enum

class PaymentFrequency(str, Enum):
    MONTHLY = "monthly"
    BIWEEKLY = "biweekly"

class ServiceType(str, Enum):
    ELECTRICITY = "electricity"
    WATER = "water"
    GAS = "gas"
    INTERNET = "internet"
    CELLPHONE = "cellphone"
    RENT = "rent"

# Debt Schemas
class DebtBase(BaseModel):
    name: str = Field(..., max_length=100)
    entity: str = Field(..., max_length=100)
    total_installments: int = Field(..., gt=0)
    total_debt: float = Field(..., gt=0)
    installment_value: float = Field(..., gt=0)
    payment_day: int = Field(..., ge=1, le=31)
    start_date: date

class DebtCreate(DebtBase):
    pass

class DebtUpdate(BaseModel):
    name: Optional[str] = None
    entity: Optional[str] = None
    total_installments: Optional[int] = None
    paid_installments: Optional[int] = None
    total_debt: Optional[float] = None
    installment_value: Optional[float] = None
    payment_day: Optional[int] = None
    is_active: Optional[bool] = None

class DebtResponse(DebtBase):
    id: int
    paid_installments: int
    is_active: bool
    total_with_interest: float
    total_interest: float
    remaining_installments: int
    remaining_amount: float
    estimated_end_date: date

    class Config:
        from_attributes = True

# Service Schemas
class ServiceBase(BaseModel):
    service_type: ServiceType
    name: str = Field(..., max_length=100)
    average_value: float = Field(..., ge=0)
    is_bimonthly: bool = False
    payment_day: int = Field(default=15, ge=1, le=31)

class ServiceCreate(ServiceBase):
    pass

class ServiceUpdate(BaseModel):
    name: Optional[str] = None
    average_value: Optional[float] = None
    is_bimonthly: Optional[bool] = None
    payment_day: Optional[int] = Field(default=None, ge=1, le=31)
    is_active: Optional[bool] = None

class ServiceResponse(ServiceBase):
    id: int
    is_active: bool
    monthly_equivalent: float

    class Config:
        from_attributes = True

# Payroll Schemas
class PayrollBase(BaseModel):
    gross_salary: float = Field(..., gt=0)
    include_transport_subsidy: bool = False
    payment_frequency: PaymentFrequency = PaymentFrequency.MONTHLY

class PayrollCreate(PayrollBase):
    pass

class PayrollUpdate(BaseModel):
    gross_salary: Optional[float] = None
    include_transport_subsidy: Optional[bool] = None
    payment_frequency: Optional[PaymentFrequency] = None
    is_active: Optional[bool] = None

class PayrollResponse(PayrollBase):
    id: int
    transport_subsidy: float
    is_active: bool
    total_with_subsidy: float
    health_deduction: float
    pension_deduction: float
    total_deductions: float
    net_salary: float
    per_payment: float

    class Config:
        from_attributes = True

# Metrics Schema
class MetricsResponse(BaseModel):
    net_salary: float
    per_payment: float
    payment_frequency: PaymentFrequency
    total_monthly_debts: float
    total_monthly_services: float
    total_monthly_expenses: float
    monthly_available: float
    per_payment_available: float
    debts_detail: List[dict]
    services_detail: List[dict]
    payment_suggestions: List[str]

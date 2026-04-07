from sqlalchemy import Column, Integer, String, Float, Boolean, Date, Enum as SQLEnum
from database import Base
import enum

class PaymentFrequency(str, enum.Enum):
    MONTHLY = "monthly"
    BIWEEKLY = "biweekly"

class ServiceType(str, enum.Enum):
    ELECTRICITY = "electricity"
    WATER = "water"
    GAS = "gas"
    INTERNET = "internet"
    CELLPHONE = "cellphone"
    RENT = "rent"

class Debt(Base):
    __tablename__ = "debts"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    entity = Column(String(100), nullable=False)
    total_installments = Column(Integer, nullable=False)
    paid_installments = Column(Integer, default=0)
    total_debt = Column(Float, nullable=False)
    installment_value = Column(Float, nullable=False)
    payment_day = Column(Integer, nullable=False)
    start_date = Column(Date, nullable=False)
    is_active = Column(Boolean, default=True)

class Service(Base):
    __tablename__ = "services"
    
    id = Column(Integer, primary_key=True, index=True)
    service_type = Column(SQLEnum(ServiceType), nullable=False)
    name = Column(String(100), nullable=False)
    average_value = Column(Float, nullable=False)
    is_bimonthly = Column(Boolean, default=False)
    payment_day = Column(Integer, default=15)
    is_active = Column(Boolean, default=True)

class Payroll(Base):
    __tablename__ = "payroll"
    
    id = Column(Integer, primary_key=True, index=True)
    gross_salary = Column(Float, nullable=False)
    include_transport_subsidy = Column(Boolean, default=False)
    transport_subsidy = Column(Float, default=249095)
    payment_frequency = Column(SQLEnum(PaymentFrequency), default=PaymentFrequency.MONTHLY)
    is_active = Column(Boolean, default=True)

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import init_db
from routers import debts, services, payroll, metrics

@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield

app = FastAPI(
    title="Salary Metrics API",
    description="API para gestionar métricas de salario, deudas y servicios",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "https://tudominio.com",
        "https://www.tudominio.com",
        "https://*.vercel.app",  # Para previews de Vercel
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(debts.router)
app.include_router(services.router)
app.include_router(payroll.router)
app.include_router(metrics.router)

@app.get("/")
async def root():
    return {"message": "Salary Metrics API", "version": "1.0.0"}

@app.get("/health")
async def health():
    return {"status": "healthy"}

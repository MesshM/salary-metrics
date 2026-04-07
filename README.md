# 💰 Salary Metrics App

Aplicación web para gestionar métricas de salario, deudas y servicios con distribución inteligente de pagos quincenales.

## 🚀 Tech Stack

### Frontend
- **Next.js 16.2** (React 19, TypeScript)
- **Tailwind CSS v4**
- **HeroUI v3** (Componentes UI)
- **ECharts** (Visualización de datos)

### Backend
- **FastAPI** (Python)
- **PostgreSQL** (DigitalOcean)
- **SQLAlchemy** (ORM Async)
- **Asyncpg** (Driver PostgreSQL)

## 📋 Características

- ✅ Gestión de nómina (quincenal/mensual)
- ✅ Seguimiento de deudas con días de pago
- ✅ Gestión de servicios (luz, agua, gas, internet, celular, alquiler)
- ✅ **Distribución inteligente de pagos** quincenales
- ✅ Métricas y gráficos interactivos
- ✅ Cálculo automático de deducciones (salud y pensión)
- ✅ Plan de ahorro sugerido
- ✅ Efectos liquidglass UI

## 🛠️ Instalación Local

### Backend

```bash
cd backend

# Crear entorno virtual
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Linux/Mac

# Instalar dependencias
pip install -r requirements.txt

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales

# Iniciar servidor
uvicorn main:app --reload
```

Backend disponible en: `http://localhost:8000`
Documentación API: `http://localhost:8000/docs`

### Frontend

```bash
cd frontend

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env.local
# Editar .env.local con la URL del backend

# Iniciar en desarrollo
npm run dev
```

Frontend disponible en: `http://localhost:3000`

## 🌐 Despliegue

### Frontend - Vercel
- Auto-deploy desde GitHub
- Variables: `NEXT_PUBLIC_API_URL`

### Backend - DigitalOcean App Platform
- Auto-deploy desde GitHub
- Variables: `DATABASE_URL`, `PORT`

### Database - DigitalOcean PostgreSQL
- Managed Database
- Auto-backups

## 📝 Variables de Entorno

### Backend (.env)
```
DATABASE_URL=postgresql+asyncpg://user:pass@host:port/db?ssl=require
PORT=8000
```

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## 🎨 Estructura del Proyecto

```
salary-metrics/
├── backend/
│   ├── main.py              # FastAPI app
│   ├── database.py          # Database config
│   ├── models.py            # SQLAlchemy models
│   ├── schemas.py           # Pydantic schemas
│   └── routers/
│       ├── debts.py
│       ├── services.py
│       ├── payroll.py
│       └── metrics.py
├── frontend/
│   ├── src/
│   │   ├── app/             # Next.js App Router
│   │   ├── components/      # React components
│   │   ├── lib/             # Utilities
│   │   └── types/           # TypeScript types
│   └── public/
└── README.md
```

## 📄 Licencia

Proyecto personal - Uso educativo

## 👨‍💻 Autor

Desarrollado con GitHub Copilot

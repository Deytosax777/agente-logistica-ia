# Agente de Operaciones y Logística con IA

Sistema multi-agente inteligente para la gestión autónoma de incidencias logísticas. Analiza reportes de almacén en lenguaje natural, registra faltantes en base de datos, redacta correos al proveedor y predice productos en riesgo — todo desde una interfaz web moderna.

---

## Tabla de Contenidos

- [Demo](#demo)
- [Características](#características)
- [Arquitectura](#arquitectura)
- [Stack Tecnológico](#stack-tecnológico)
- [Instalación](#instalación)
- [Configuración](#configuración)
- [Ejecución](#ejecución)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [API Reference](#api-reference)
- [Base de Datos](#base-de-datos)

---

## Demo

El supervisor recibe un reporte en lenguaje natural:

> *"Solo llegaron 50 pantallas LED de TechPerú SAC. Se esperaban 200 unidades. Situación crítica — paraliza la línea de ensamblaje."*

Y de forma autónoma, en segundos:

1. **Auditoría** — Clasifica nivel de alerta (CRÍTICO / ALTO / MEDIO / BAJO)
2. **Inventario** — Registra la incidencia en Supabase con todos los parámetros extraídos
3. **Compras** — Redacta el correo profesional de mitigación al proveedor
4. **Respuesta ejecutiva** — Sintetiza las acciones tomadas para el operario

---

## Características

- **Supervisor multi-agente** con LangGraph ReAct — orquesta 5 agentes especializados
- **Streaming en tiempo real** — respuestas token a token vía SSE (Server-Sent Events)
- **Memoria de conversación** — contexto persistente por sesión con `MemorySaver`
- **Predicción de riesgos** — análisis de tendencias históricas para identificar productos en riesgo
- **Dashboard con gráficos** — visualización de incidencias por proveedor, urgencia y volumen
- **Filtro y búsqueda** — tabla de incidencias con búsqueda en tiempo real y filtros por urgencia
- **Exportación CSV** — descarga del historial completo con un clic
- **API REST documentada** — FastAPI con Swagger UI en `/docs`

---

## Arquitectura

### Sistema Multi-Agente

```
                    ┌──────────────────────────────────┐
                    │         SUPERVISOR (ReAct)        │
                    │       LangGraph + Llama 3.3 70B   │
                    └──────────┬───────────────────────┘
                               │ decide qué agentes usar
          ┌────────────────────┼────────────────────────┐
          ▼                    ▼                        ▼
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────────┐
│ Agente Auditoría│  │ Agente Inventario│  │  Agente Compras     │
│ Clasifica nivel │  │ INSERT Supabase  │  │  Redacta correo     │
│ de alerta       │  │ incidencias      │  │  proveedor          │
└─────────────────┘  └─────────────────┘  └─────────────────────┘
          ▼                    ▼                        ▼
┌─────────────────────────────────────────────────────────────────┐
│ Agente Reportes                   Agente Predicción             │
│ Consulta historial Supabase       Analiza tendencias + LLM      │
└─────────────────────────────────────────────────────────────────┘
```

### Flujo de Streaming SSE

```
Frontend (Next.js)
       │ POST /api/chat/stream
       ▼
FastAPI StreamingResponse
       │ asyncio.Queue bridges sync → async
       ▼
supervisor.stream() [thread pool]
       │ stream_mode="messages"
       ▼
LangGraph AIMessageChunk tokens
       │ data: "token"\n\n
       ▼
Frontend Reader → append token → blinking cursor
```

### Herramientas del Supervisor

| Agente | Herramienta interna | Acción |
|--------|-------------------|--------|
| Auditoría | `clasificar_nivel_alerta` | Calcula porcentaje faltante y nivel de criticidad |
| Inventario | `guardar_incidencia_en_base_datos` | INSERT en Supabase con extracción LLM de parámetros |
| Compras | `redactar_correo_mitigacion_proveedor` | Genera borrador de correo profesional |
| Reportes | `consultar_incidencias_recientes` | SELECT últimas 20 incidencias formateadas |
| Predicción | `analizar_tendencias_inventario` + LLM | Identifica productos en riesgo con análisis estadístico |

---

## Stack Tecnológico

### Backend

| Tecnología | Versión | Rol |
|-----------|---------|-----|
| [FastAPI](https://fastapi.tiangolo.com/) | 0.111+ | API REST + SSE streaming |
| [LangGraph](https://langchain-ai.github.io/langgraph/) | 0.2+ | Orquestación multi-agente ReAct |
| [LangChain](https://python.langchain.com/) | 0.2+ | Abstracción de herramientas y mensajes |
| [Groq](https://groq.com/) | — | LLM Llama 3.3 70B Versatile (temperatura 0) |
| [Supabase](https://supabase.com/) | — | Base de datos PostgreSQL en la nube |
| Python | 3.10+ | Lenguaje base |

### Frontend

| Tecnología | Versión | Rol |
|-----------|---------|-----|
| [Next.js](https://nextjs.org/) | 14 (App Router) | Framework React full-stack |
| [Tailwind CSS](https://tailwindcss.com/) | 3+ | Estilos utility-first |
| [Recharts](https://recharts.org/) | 2+ | Gráficos interactivos (Bar, Pie) |
| TypeScript | 5+ | Tipado estático |

---

## Instalación

### Requisitos previos

- Python 3.10+
- Node.js 18+
- Cuenta en [Groq](https://console.groq.com) (gratis)
- Cuenta en [Supabase](https://supabase.com) (gratis)

### 1. Clonar el repositorio

```bash
git clone <url-del-repositorio>
cd entrevista_agente
```

### 2. Backend — entorno virtual Python

```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS / Linux
python -m venv venv
source venv/bin/activate

pip install -r requirements.txt
```

### 3. Frontend — dependencias Node

```bash
cd frontend
npm install
```

---

## Configuración

### Variables de entorno — Backend

Crea un archivo `.env` en la raíz del proyecto:

```env
GROQ_API_KEY=tu_groq_api_key
SUPABASE_URL=https://tu-proyecto.supabase.co
SUPABASE_KEY=tu_supabase_anon_key
```

| Variable | Dónde obtenerla |
|---------|----------------|
| `GROQ_API_KEY` | [console.groq.com](https://console.groq.com) → API Keys |
| `SUPABASE_URL` | Supabase → Project Settings → API → Project URL |
| `SUPABASE_KEY` | Supabase → Project Settings → API → `anon public` |

### Variables de entorno — Frontend

Crea `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## Base de Datos

Ejecuta este SQL en el **SQL Editor** de Supabase antes de iniciar la aplicación:

```sql
CREATE TABLE incidencias (
    id          BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
    producto    TEXT NOT NULL,
    proveedor   TEXT NOT NULL,
    cantidad    INTEGER NOT NULL,
    urgencia    TEXT NOT NULL,
    created_at  TIMESTAMPTZ DEFAULT NOW()
);
```

---

## Ejecución

### Opción A — Terminales separadas

**Terminal 1 — Backend:**
```bash
# Desde la raíz del proyecto, con venv activado
uvicorn backend.main:app --reload
# http://localhost:8000
# Swagger UI: http://localhost:8000/docs
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
# http://localhost:3000
```

### Opción B — PowerShell (Windows)

```powershell
# Backend
Start-Process powershell -ArgumentList '-NoExit', '-Command', 'cd "RUTA\entrevista_agente"; venv\Scripts\Activate.ps1; uvicorn backend.main:app --reload'

# Frontend
Start-Process powershell -ArgumentList '-NoExit', '-Command', 'cd "RUTA\entrevista_agente\frontend"; npm run dev'
```

---

## Estructura del Proyecto

```
entrevista_agente/
├── backend/
│   ├── main.py                  # FastAPI app + CORS + routers
│   ├── agents.py                # Supervisor ReAct + 5 sub-agentes
│   ├── tools.py                 # Herramientas LangChain (Supabase, LLM)
│   ├── db.py                    # Cliente Supabase
│   └── routers/
│       ├── chat.py              # POST /api/chat (respuesta completa)
│       ├── stream.py            # POST /api/chat/stream (SSE)
│       ├── incidencias.py       # GET /api/incidencias, GET /api/incidencias/export
│       └── prediccion.py        # GET /api/prediccion
├── frontend/
│   ├── app/
│   │   ├── layout.tsx           # Layout raíz (Navbar)
│   │   ├── page.tsx             # Dashboard (tabla + gráficos + exportar)
│   │   ├── chat/page.tsx        # Chat operativo con streaming
│   │   └── prediccion/page.tsx  # Análisis predictivo de riesgos
│   └── components/
│       ├── ChatWindow.tsx        # Chat SSE con cursor animado y botón Stop
│       ├── Charts.tsx            # Gráficos Recharts (Bar, Pie)
│       ├── ExportButton.tsx      # Botón exportar CSV
│       ├── IncidenciasTable.tsx  # Tabla con búsqueda y filtros
│       └── Navbar.tsx            # Navegación principal
├── requirements.txt
├── .env                         # Variables de entorno (no subir a git)
└── .gitignore
```

---

## API Reference

| Método | Endpoint | Descripción |
|--------|---------|-------------|
| `POST` | `/api/chat` | Envía mensaje al supervisor, devuelve respuesta completa |
| `POST` | `/api/chat/stream` | Envía mensaje, responde con SSE token a token |
| `GET` | `/api/incidencias` | Lista las últimas incidencias registradas |
| `GET` | `/api/incidencias/export` | Descarga historial completo en CSV |
| `GET` | `/api/prediccion` | Ejecuta análisis predictivo de riesgos |

La documentación interactiva completa (Swagger UI) está disponible en `http://localhost:8000/docs`.

---

## Ejemplos de Uso

### Registrar una incidencia

Escribe en el chat operativo:

```
Solo llegaron 30 cajas de tornillos M8 de MetalPro SA.
Se esperaban 200. Urgencia alta — frena producción.
```

El supervisor ejecutará los 3 agentes automáticamente y responderá con un resumen ejecutivo.

### Consultar historial

```
Dame un resumen de las últimas incidencias registradas.
```

### Análisis predictivo

Navega a `/prediccion` o pregunta en el chat:

```
¿Qué productos tienen mayor riesgo de faltante según el historial?
```

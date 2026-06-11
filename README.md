# 📦 Agente de Operaciones y Logística con IA

Agente inteligente que analiza reportes de almacén en lenguaje natural y ejecuta acciones de forma autónoma: registra incidencias en base de datos y redacta correos de mitigación al proveedor. Construido con **LangGraph** (patrón ReAct), **Groq** (LLM), **Supabase** y **Streamlit**.

---

## Tabla de Contenidos

- [Demo](#demo)
- [Características](#características)
- [Arquitectura del Agente](#arquitectura-del-agente)
- [Tecnologías](#tecnologías)
- [Instalación](#instalación)
- [Configuración](#configuración)
- [Uso](#uso)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Base de Datos](#base-de-datos)

---

## Demo

El agente recibe un reporte como este:

> *"El supervisor de almacén reporta que solo llegaron 50 pantallas LED de TechPerú SAC. Se esperaban 200 unidades. Faltan 150 unidades. Situación crítica — paraliza la línea de ensamblaje."*

Y de forma autónoma:
1. Identifica que hay una incidencia
2. Guarda el registro en Supabase
3. Redacta un correo profesional al proveedor
4. Reporta al usuario qué acciones tomó

---

## Características

- **Análisis autónomo** de reportes de almacén en texto libre
- **Registro automático** de incidencias en base de datos (Supabase)
- **Redacción automática** de correos de mitigación al proveedor
- **Interfaz web** conversacional con Streamlit
- **Script CLI** para pruebas rápidas sin interfaz
- **Memoria de sesión** — el historial del chat se mantiene durante la sesión

---

## Arquitectura del Agente

El agente utiliza el patrón **ReAct** (Reasoning + Acting) implementado con `create_react_agent` de LangGraph.

### Flujo de ejecución

```
Reporte del usuario
        │
        ▼
┌───────────────────┐
│   Nodo Agente     │  ← LLM razona y decide qué herramientas usar
│  (Llama 3.3 70B)  │
└────────┬──────────┘
         │ ¿Hay tool_calls?
    ┌────┴────┐
    │   SÍ   │
    ▼         ▼
┌──────────────────────────┐  ┌──────────────────────────────────┐
│ guardar_incidencia_en_   │  │ redactar_correo_mitigacion_      │
│ base_de_datos            │  │ proveedor                        │
│ → INSERT en Supabase     │  │ → Genera borrador de correo      │
└──────────┬───────────────┘  └────────────────┬─────────────────┘
           └──────────┬────────────────────────┘
                      │ Resultados devueltos al LLM
                      ▼
             ┌────────────────┐
             │   Nodo Agente  │  ← LLM genera respuesta final
             └───────┬────────┘
                     │ ¿Más herramientas?  NO
                     ▼
             Respuesta al usuario
```

### Estado del grafo

LangGraph administra un estado con una lista de mensajes que crece en cada ciclo:

| Tipo de mensaje | Contenido |
|----------------|-----------|
| `SystemMessage` | Instrucciones del rol y comportamiento del agente |
| `HumanMessage` | Reporte del almacén enviado por el usuario |
| `AIMessage` | Razonamiento y decisiones del LLM (puede incluir `tool_calls`) |
| `ToolMessage` | Resultado devuelto por cada herramienta ejecutada |

El ciclo Agente → Herramientas → Agente se repite hasta que el LLM decide que no necesita más herramientas, momento en que emite la respuesta final (`messages[-1].content`).

### Herramientas disponibles

| Herramienta | Parámetros | Acción |
|-------------|-----------|--------|
| `guardar_incidencia_en_base_datos` | `producto`, `proveedor`, `cantidad`, `urgencia` | INSERT en tabla `incidencias` de Supabase |
| `redactar_correo_mitigacion_proveedor` | `proveedor`, `producto`, `motivo` | Genera borrador de correo profesional |

---

## Tecnologías

| Tecnología | Rol |
|-----------|-----|
| [LangGraph](https://langchain-ai.github.io/langgraph/) | Orquestación del agente (ReAct) |
| [LangChain](https://python.langchain.com/) | Abstracción de herramientas y mensajes |
| [Groq](https://groq.com/) | Proveedor de LLM (Llama 3.3 70B) |
| [Supabase](https://supabase.com/) | Base de datos PostgreSQL en la nube |
| [Streamlit](https://streamlit.io/) | Interfaz web del chat |
| Python 3.10+ | Lenguaje base |

---

## Instalación

### 1. Clonar el repositorio

```bash
git clone <url-del-repositorio>
cd entrevista_agente
```

### 2. Crear y activar entorno virtual

```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS / Linux
python -m venv venv
source venv/bin/activate
```

### 3. Instalar dependencias

```bash
pip install -r requirements.txt
```

---

## Configuración

### Variables de entorno

Crea un archivo `.env` en la raíz del proyecto con las siguientes variables:

```env
GROQ_API_KEY=tu_groq_api_key
SUPABASE_URL=https://tu-proyecto.supabase.co
SUPABASE_KEY=tu_supabase_anon_key
```

| Variable | Cómo obtenerla |
|---------|---------------|
| `GROQ_API_KEY` | Regístrate en [console.groq.com](https://console.groq.com) |
| `SUPABASE_URL` | Panel de Supabase → Project Settings → API |
| `SUPABASE_KEY` | Panel de Supabase → Project Settings → API → `anon public` |

---

## Base de Datos

Crea la tabla `incidencias` en tu proyecto de Supabase antes de ejecutar la aplicación. Ve al **SQL Editor** y ejecuta:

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

## Uso

### Interfaz web (Streamlit)

```bash
streamlit run app.py
```

Abre tu navegador en `http://localhost:8501` y escribe un reporte de almacén en el chat.

**Ejemplo de reporte:**
```
Solo llegaron 30 cajas de tornillos M8 de MetalPro SA.
Se esperaban 200. Urgencia alta — frena producción.
```

### Script CLI (prueba rápida)

```bash
python agente_groq.py
```

Ejecuta el agente con un reporte de ejemplo predefinido e imprime la respuesta en consola.

---

## Estructura del Proyecto

```
entrevista_agente/
├── app.py               # Aplicación Streamlit con interfaz de chat
├── agente_groq.py       # Script CLI para pruebas sin interfaz
├── requirements.txt     # Dependencias Python
├── .env                 # Variables de entorno (no subir a git)
└── .gitignore
```

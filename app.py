import streamlit as st
import os
from dotenv import load_dotenv
from langchain_core.tools import tool
from langchain_core.messages import SystemMessage, HumanMessage
from langchain_groq import ChatGroq
from langgraph.prebuilt import create_react_agent
from supabase import create_client, Client

# 1. Configuración de la interfaz web
st.set_page_config(page_title="Agente Logístico AI", page_icon="📦")
st.title("📦 Agente de Operaciones y Logística")
st.markdown("Desarrollado con **Llama 3 (Groq)** y **LangGraph** — Arquitectura Multi-Agente.")

# 2. Cargar variables de entorno e inicializar Supabase
load_dotenv()
url: str = os.getenv("SUPABASE_URL")
key: str = os.getenv("SUPABASE_KEY")
supabase: Client = create_client(url, key)

# 3. Herramientas — solo lógica, sin llamadas a st.*
@tool
def guardar_incidencia_en_base_datos(producto: str, proveedor: str, cantidad: str, urgencia: str) -> str:
    """Registra formalmente una incidencia logística en la base de datos operativa de Supabase."""
    try:
        cantidad_val = int(cantidad)
        supabase.table("incidencias").insert({
            "producto": producto,
            "proveedor": proveedor,
            "cantidad": cantidad_val,
            "urgencia": urgencia
        }).execute()
        return f"Éxito: Incidencia registrada en Supabase para el producto '{producto}' ({cantidad_val} unidades)."
    except Exception as e:
        return f"Error al guardar en la base de datos: {str(e)}"

@tool
def redactar_correo_mitigacion_proveedor(proveedor: str, producto: str, motivo: str) -> str:
    """Genera automáticamente un borrador de correo profesional dirigido al proveedor."""
    return f"Éxito: Correo de mitigación redactado para el proveedor '{proveedor}' sobre el producto '{producto}'."

# 4. LLM compartido
llm = ChatGroq(
    model="llama-3.3-70b-versatile",
    temperature=0.0,
    groq_api_key=os.getenv("GROQ_API_KEY")
)

# 5. Agente de Inventario — experto en base de datos
agente_inventario = create_react_agent(
    llm,
    tools=[guardar_incidencia_en_base_datos],
    prompt=SystemMessage(content=(
        "Eres un Analista de Inventario experto en operaciones de almacén y base de datos. "
        "Recibirás un reporte logístico. Tu única responsabilidad es identificar cualquier incidencia "
        "de faltante de producto y registrarla en la base de datos usando la herramienta disponible. "
        "Responde con un resumen profesional de lo que registraste."
    ))
)

# 6. Agente de Compras — experto en proveedores
agente_compras = create_react_agent(
    llm,
    tools=[redactar_correo_mitigacion_proveedor],
    prompt=SystemMessage(content=(
        "Eres un Analista de Compras experto en gestión de proveedores. "
        "Recibirás un reporte logístico. Tu única responsabilidad es redactar un correo de mitigación "
        "dirigido al proveedor afectado usando la herramienta disponible. "
        "Responde con un resumen profesional del correo que redactaste."
    ))
)

# 7. Lógica del Chat
if "mensajes" not in st.session_state:
    st.session_state.mensajes = []

for msg in st.session_state.mensajes:
    with st.chat_message(msg["role"]):
        st.markdown(msg["content"])

if reporte_usuario := st.chat_input("Escribe el reporte del almacén aquí..."):
    with st.chat_message("user"):
        st.markdown(reporte_usuario)
    st.session_state.mensajes.append({"role": "user", "content": reporte_usuario})

    with st.chat_message("assistant"):

        # --- Agente de Inventario ---
        with st.status("👷‍♂️ Agente de Inventario trabajando..."):
            respuesta_inventario = agente_inventario.invoke({
                "messages": [HumanMessage(content=reporte_usuario)]
            })
            resultado_inventario = respuesta_inventario["messages"][-1].content
        st.info(resultado_inventario)

        # --- Agente de Compras ---
        with st.status("👨‍💼 Agente de Compras trabajando..."):
            respuesta_compras = agente_compras.invoke({
                "messages": [HumanMessage(content=reporte_usuario)]
            })
            resultado_compras = respuesta_compras["messages"][-1].content
        st.success(resultado_compras)

    respuesta_completa = f"**Inventario:**\n{resultado_inventario}\n\n**Compras:**\n{resultado_compras}"
    st.session_state.mensajes.append({"role": "assistant", "content": respuesta_completa})

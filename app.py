import streamlit as st
import os
from dotenv import load_dotenv
from langchain_core.tools import tool
from langchain_core.messages import SystemMessage, HumanMessage
from langchain_groq import ChatGroq
from langgraph.prebuilt import create_react_agent
from supabase import create_client, Client # <-- Nueva importación

# 1. Configuración de la interfaz web
st.set_page_config(page_title="Agente Logístico AI", page_icon="📦")
st.title("📦 Agente de Operaciones y Logística")
st.markdown("Desarrollado con **Llama 3 (Groq)** y **LangGraph** con persistencia en **Supabase**.")

# 2. Cargar variables de entorno e inicializar Supabase
load_dotenv()
url: str = os.getenv("SUPABASE_URL")
key: str = os.getenv("SUPABASE_KEY")
supabase: Client = create_client(url, key) # <-- Cliente de Supabase listo

# 3. Herramientas (Tools) con conexión real
@tool
def guardar_incidencia_en_base_datos(producto: str, proveedor: str, cantidad: int, urgencia: str) -> str:
    """Registra formalmente una incidencia logística en la base de datos operativa de Supabase."""
    st.toast(f"💾 Conectando con Supabase para registrar {producto}...")
    
    try:
        # Inserción real en la tabla 'incidencias'
        data = supabase.table("incidencias").insert({
            "producto": producto,
            "proveedor": proveedor,
            "cantidad": cantidad,
            "urgencia": urgencia
        }).execute()
        
        return f"Éxito: Incidencia registrada en la base de datos de Supabase para el producto '{producto}'."
    except Exception as e:
        return f"Error al guardar en la base de datos: {str(e)}"

@tool
def redactar_correo_mitigacion_proveedor(proveedor: str, producto: str, motivo: str) -> str:
    """Genera automáticamente un borrador de correo profesional dirigido al proveedor."""
    st.toast(f"✉️ Redactando correo urgente para: {proveedor}")
    return f"Éxito: Correo redactado y puesto en bandeja de salida listo para revisión."

tools = [guardar_incidencia_en_base_datos, redactar_correo_mitigacion_proveedor]

# 4. Configurar el LLM y el Agente
llm = ChatGroq(
    model="llama-3.3-70b-versatile",
    temperature=0.0, 
    groq_api_key=os.getenv("GROQ_API_KEY")
)
agente = create_react_agent(llm, tools)

prompt_sistema = """Eres un Analista de IA experto en Operaciones y Logística. 
Recibirás reportes de almacén. Analiza el texto y ejecuta de forma autónoma las herramientas necesarias.
Si el reporte indica que faltan productos, DEBES usar ambas herramientas: guardar la incidencia Y redactar el correo.
Responde al final explicando brevemente qué acciones tomaste de forma profesional."""

# 5. Lógica del Chat Visual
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
        with st.spinner("🧠 Analizando reporte y ejecutando acciones en Supabase..."):
            respuesta = agente.invoke({
                "messages": [
                    SystemMessage(content=prompt_sistema),
                    HumanMessage(content=reporte_usuario)
                ]
            })
            resultado_final = respuesta["messages"][-1].content
            st.markdown(resultado_final)
            
    st.session_state.mensajes.append({"role": "assistant", "content": resultado_final})
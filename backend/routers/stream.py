import asyncio
import json
from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from langchain_core.messages import HumanMessage, AIMessage, AIMessageChunk
from backend.agents import supervisor

router = APIRouter()


class StreamRequest(BaseModel):
    mensaje: str
    thread_id: str = "default"


async def event_generator(mensaje: str, thread_id: str):
    queue: asyncio.Queue = asyncio.Queue()
    loop = asyncio.get_event_loop()
    config = {"configurable": {"thread_id": thread_id}}

    def run_stream():
        try:
            for chunk, _ in supervisor.stream(
                {"messages": [HumanMessage(content=mensaje)]},
                config,
                stream_mode="messages",
            ):
                if isinstance(chunk, (AIMessage, AIMessageChunk)) and chunk.content:
                    loop.call_soon_threadsafe(queue.put_nowait, chunk.content)
        except Exception as e:
            loop.call_soon_threadsafe(queue.put_nowait, f"\n[Error: {str(e)}]")
        finally:
            loop.call_soon_threadsafe(queue.put_nowait, None)

    asyncio.ensure_future(asyncio.to_thread(run_stream))

    while True:
        token = await queue.get()
        if token is None:
            yield "data: [DONE]\n\n"
            break
        yield f"data: {json.dumps(token)}\n\n"


@router.post("/chat/stream")
async def chat_stream(body: StreamRequest):
    return StreamingResponse(
        event_generator(body.mensaje, body.thread_id),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        },
    )

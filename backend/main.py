"""
MeetAI — FastAPI WebSocket Signaling Server
Handles room management, WebRTC signaling, chat, whiteboard, and admin controls.
"""

import json
import os
import uuid
import asyncio
from datetime import datetime
from typing import Dict, List, Optional, Set
from dataclasses import dataclass, field

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

# ---------------------------------------------------------------------------
# Data models
# ---------------------------------------------------------------------------

@dataclass
class Participant:
    user_id: str
    name: str
    websocket: WebSocket
    is_host: bool = False
    audio_enabled: bool = True
    video_enabled: bool = True


@dataclass
class Room:
    room_id: str
    host_id: Optional[str] = None
    participants: Dict[str, Participant] = field(default_factory=dict)
    waiting: Dict[str, Participant] = field(default_factory=dict)
    chat_history: List[dict] = field(default_factory=list)


# ---------------------------------------------------------------------------
# App & state
# ---------------------------------------------------------------------------

app = FastAPI(title="MeetAI", version="1.0.0")

rooms: Dict[str, Room] = {}

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

async def send_json(ws: WebSocket, data: dict):
    """Send JSON message to a single WebSocket."""
    try:
        await ws.send_json(data)
    except Exception:
        pass


async def broadcast(room: Room, data: dict, exclude: Optional[Set[str]] = None):
    """Broadcast JSON message to all participants in a room."""
    exclude = exclude or set()
    tasks = []
    for uid, p in room.participants.items():
        if uid not in exclude:
            tasks.append(send_json(p.websocket, data))
    if tasks:
        await asyncio.gather(*tasks)


async def send_participant_list(room: Room):
    """Send updated participant list to everyone in the room."""
    participants_data = [
        {
            "userId": uid,
            "name": p.name,
            "isHost": p.is_host,
            "audioEnabled": p.audio_enabled,
            "videoEnabled": p.video_enabled,
        }
        for uid, p in room.participants.items()
    ]
    await broadcast(room, {
        "type": "participant-list",
        "participants": participants_data,
        "hostId": room.host_id,
    })


async def remove_participant(room: Room, user_id: str, reason: str = "left"):
    """Remove a participant from a room and notify others."""
    if user_id in room.participants:
        participant = room.participants.pop(user_id)
        await broadcast(room, {
            "type": "user-left",
            "userId": user_id,
            "name": participant.name,
            "reason": reason,
        })

        # If host left, assign new host
        if room.host_id == user_id and room.participants:
            new_host_id = next(iter(room.participants))
            room.host_id = new_host_id
            room.participants[new_host_id].is_host = True
            await broadcast(room, {
                "type": "host-changed",
                "hostId": new_host_id,
                "hostName": room.participants[new_host_id].name,
            })

        await send_participant_list(room)

        # Clean up empty rooms
        if not room.participants and not room.waiting:
            rooms.pop(room.room_id, None)

    # Also remove from waiting if present
    room.waiting.pop(user_id, None)


# ---------------------------------------------------------------------------
# WebSocket endpoint
# ---------------------------------------------------------------------------

@app.websocket("/ws/{room_id}")
async def websocket_endpoint(websocket: WebSocket, room_id: str):
    await websocket.accept()
    user_id = str(uuid.uuid4())[:8]
    current_room: Optional[Room] = None
    joined = False

    try:
        while True:
            raw = await websocket.receive_text()
            data = json.loads(raw)
            msg_type = data.get("type")

            # ── JOIN REQUEST ─────────────────────────────────────
            if msg_type == "join":
                name = data.get("name", "Anonymous")
                participant = Participant(
                    user_id=user_id,
                    name=name,
                    websocket=websocket,
                )

                # Create room if it doesn't exist
                if room_id not in rooms:
                    rooms[room_id] = Room(room_id=room_id)

                current_room = rooms[room_id]

                # First user becomes host — no waiting room
                if not current_room.participants:
                    participant.is_host = True
                    current_room.host_id = user_id
                    current_room.participants[user_id] = participant
                    joined = True
                    await send_json(websocket, {
                        "type": "joined",
                        "userId": user_id,
                        "name": name,
                        "isHost": True,
                        "roomId": room_id,
                    })
                    await send_participant_list(current_room)
                    # Send chat history
                    if current_room.chat_history:
                        await send_json(websocket, {
                            "type": "chat-history",
                            "messages": current_room.chat_history,
                        })
                else:
                    # Put in waiting room
                    current_room.waiting[user_id] = participant
                    await send_json(websocket, {
                        "type": "waiting",
                        "userId": user_id,
                        "message": "Waiting for host to admit you...",
                    })
                    # Notify host
                    if current_room.host_id and current_room.host_id in current_room.participants:
                        host = current_room.participants[current_room.host_id]
                        await send_json(host.websocket, {
                            "type": "waiting-room-update",
                            "waiting": [
                                {"userId": uid, "name": w.name}
                                for uid, w in current_room.waiting.items()
                            ],
                        })

            # ── ADMIT USER ───────────────────────────────────────
            elif msg_type == "admit" and current_room:
                target_id = data.get("userId")
                if (current_room.host_id == user_id and
                        target_id in current_room.waiting):
                    admitted = current_room.waiting.pop(target_id)
                    current_room.participants[target_id] = admitted

                    # Notify the admitted user
                    await send_json(admitted.websocket, {
                        "type": "joined",
                        "userId": target_id,
                        "name": admitted.name,
                        "isHost": False,
                        "roomId": room_id,
                    })

                    # Notify existing participants about new user
                    await broadcast(current_room, {
                        "type": "user-joined",
                        "userId": target_id,
                        "name": admitted.name,
                    }, exclude={target_id})

                    # Send list of existing participants to the new user
                    existing = [
                        {
                            "userId": uid,
                            "name": p.name,
                            "isHost": p.is_host,
                        }
                        for uid, p in current_room.participants.items()
                        if uid != target_id
                    ]
                    await send_json(admitted.websocket, {
                        "type": "existing-participants",
                        "participants": existing,
                    })

                    # Send chat history to admitted user
                    if current_room.chat_history:
                        await send_json(admitted.websocket, {
                            "type": "chat-history",
                            "messages": current_room.chat_history,
                        })

                    await send_participant_list(current_room)

                    # Update host's waiting room view
                    host = current_room.participants[current_room.host_id]
                    await send_json(host.websocket, {
                        "type": "waiting-room-update",
                        "waiting": [
                            {"userId": uid, "name": w.name}
                            for uid, w in current_room.waiting.items()
                        ],
                    })

            # ── REJECT USER ──────────────────────────────────────
            elif msg_type == "reject" and current_room:
                target_id = data.get("userId")
                if (current_room.host_id == user_id and
                        target_id in current_room.waiting):
                    rejected = current_room.waiting.pop(target_id)
                    await send_json(rejected.websocket, {
                        "type": "rejected",
                        "message": "The host has rejected your request to join.",
                    })

                    # Update host's waiting room view
                    if current_room.host_id in current_room.participants:
                        host = current_room.participants[current_room.host_id]
                        await send_json(host.websocket, {
                            "type": "waiting-room-update",
                            "waiting": [
                                {"userId": uid, "name": w.name}
                                for uid, w in current_room.waiting.items()
                            ],
                        })

            # ── WEBRTC SIGNALING ──────────────────────────────────
            elif msg_type in ("offer", "answer", "ice-candidate") and current_room:
                target_id = data.get("targetUserId")
                if target_id and target_id in current_room.participants:
                    target = current_room.participants[target_id]
                    await send_json(target.websocket, {
                        "type": msg_type,
                        "fromUserId": user_id,
                        **{k: v for k, v in data.items()
                           if k not in ("type", "targetUserId")},
                    })

            # ── CHAT MESSAGE ──────────────────────────────────────
            elif msg_type == "chat" and current_room:
                chat_msg = {
                    "id": str(uuid.uuid4())[:8],
                    "userId": user_id,
                    "name": data.get("name", "Anonymous"),
                    "message": data.get("message", ""),
                    "timestamp": datetime.utcnow().isoformat(),
                }
                current_room.chat_history.append(chat_msg)
                # Keep only last 200 messages
                if len(current_room.chat_history) > 200:
                    current_room.chat_history = current_room.chat_history[-200:]
                await broadcast(current_room, {
                    "type": "chat",
                    **chat_msg,
                })

            # ── WHITEBOARD ────────────────────────────────────────
            elif msg_type == "whiteboard" and current_room:
                await broadcast(current_room, {
                    "type": "whiteboard",
                    "fromUserId": user_id,
                    "action": data.get("action"),
                    "data": data.get("data"),
                }, exclude={user_id})

            # ── TOGGLE AUDIO/VIDEO ────────────────────────────────
            elif msg_type == "toggle-audio" and current_room:
                if user_id in current_room.participants:
                    current_room.participants[user_id].audio_enabled = data.get("enabled", True)
                    await broadcast(current_room, {
                        "type": "toggle-audio",
                        "userId": user_id,
                        "enabled": data.get("enabled", True),
                    }, exclude={user_id})

            elif msg_type == "toggle-video" and current_room:
                if user_id in current_room.participants:
                    current_room.participants[user_id].video_enabled = data.get("enabled", True)
                    await broadcast(current_room, {
                        "type": "toggle-video",
                        "userId": user_id,
                        "enabled": data.get("enabled", True),
                    }, exclude={user_id})

            # ── SCREEN SHARE ─────────────────────────────────────
            elif msg_type == "screen-share" and current_room:
                await broadcast(current_room, {
                    "type": "screen-share",
                    "userId": user_id,
                    "enabled": data.get("enabled", False),
                }, exclude={user_id})

            # ── ADMIN: MUTE USER ──────────────────────────────────
            elif msg_type == "mute-user" and current_room:
                target_id = data.get("userId")
                if (current_room.host_id == user_id and
                        target_id in current_room.participants):
                    current_room.participants[target_id].audio_enabled = False
                    await send_json(
                        current_room.participants[target_id].websocket,
                        {"type": "force-mute", "userId": target_id},
                    )
                    await broadcast(current_room, {
                        "type": "toggle-audio",
                        "userId": target_id,
                        "enabled": False,
                    })

            # ── ADMIN: KICK USER ──────────────────────────────────
            elif msg_type == "kick-user" and current_room:
                target_id = data.get("userId")
                if (current_room.host_id == user_id and
                        target_id in current_room.participants):
                    kicked = current_room.participants[target_id]
                    await send_json(kicked.websocket, {
                        "type": "kicked",
                        "message": "You have been removed from the meeting by the host.",
                    })
                    await remove_participant(current_room, target_id, reason="kicked")

    except WebSocketDisconnect:
        pass
    except Exception as e:
        print(f"WebSocket error for user {user_id}: {e}")
    finally:
        if current_room:
            await remove_participant(current_room, user_id, reason="disconnected")


# ---------------------------------------------------------------------------
# Static file serving (built Vue frontend)
# ---------------------------------------------------------------------------

STATIC_DIR = os.path.join(os.path.dirname(__file__), "static")

if os.path.isdir(STATIC_DIR):
    app.mount("/assets", StaticFiles(directory=os.path.join(STATIC_DIR, "assets")), name="assets")

    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        """Serve Vue SPA — always return index.html for client-side routing."""
        file_path = os.path.join(STATIC_DIR, full_path)
        if full_path and os.path.isfile(file_path):
            return FileResponse(file_path)
        return FileResponse(os.path.join(STATIC_DIR, "index.html"))


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    import uvicorn
    from generate_certs import generate_self_signed_cert

    cert_file, key_file = generate_self_signed_cert()

    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8443,
        ssl_keyfile=key_file,
        ssl_certfile=cert_file,
        reload=False,
        log_level="info",
    )

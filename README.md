# 🎥 MeetAI — Self-Hosted Video Conferencing

A complete, self-hosted **Google Meet clone** built with **FastAPI**, **Vue.js 3**, and **WebRTC** — running in a single Docker container.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Python](https://img.shields.io/badge/python-3.11+-green.svg)
![Vue](https://img.shields.io/badge/vue.js-3-brightgreen.svg)
![Docker](https://img.shields.io/badge/docker-ready-blue.svg)

---

## ✨ Features

### 🔹 Core Video Conferencing
- **WebRTC Mesh Topology** — peer-to-peer connections, no media server required
- **Up to 10 participants** per room
- **HTTPS with auto-generated SSL certificates** — works on mobile browsers
- **STUN server** via Google for NAT traversal

### 🔹 Room Management
- **Waiting Room** — host must admit new participants
- **Admin Controls** — mute or kick participants
- **Auto Host Reassignment** — if the host leaves, the next participant becomes host

### 🔹 Screen Sharing
- Share your entire screen or a specific window
- Smooth track replacement (`replaceTrack`) — no connection renegotiation
- **"Presenting" badge** visible to all participants
- Auto-restore webcam when sharing stops

### 🔹 Client-Side Recording
- Record meetings directly in your browser using `MediaRecorder` API
- **Mixed audio** — captures local mic + all remote participants via Web Audio API
- Live recording timer with red pulsing indicator
- Auto-downloads as `.webm` file when stopped

### 🔹 Interactive Whiteboard
- Touch-friendly drawing canvas
- Color picker and brush size controls
- Real-time sync across all participants via WebSocket

### 🔹 Chat
- Real-time messaging with history
- Chat history preserved for late joiners
- Auto-scroll with timestamps

### 🔹 Mobile-First Design
- Responsive layout with slide-up overlays on mobile
- Front/back camera switching (`facingMode`)
- 48px touch targets on all controls
- `playsinline`, `autoplay`, `muted` attributes for iOS Safari

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────┐
│              Single Docker Container            │
│                                                 │
│   ┌──────────────┐     ┌─────────────────────┐  │
│   │  Vue.js 3    │────▶│  FastAPI (Uvicorn)   │  │
│   │  SPA         │ WS  │  Signaling Server    │  │
│   │  (Static)    │     │  Port 8443 (HTTPS)   │  │
│   └──────────────┘     └─────────────────────┘  │
│                                                 │
└─────────────────────────────────────────────────┘
         │                        │
         │     WebRTC Mesh        │
         ▼                        ▼
    ┌─────────┐            ┌─────────┐
    │Browser 1│◄──────────▶│Browser 2│
    └─────────┘   P2P      └─────────┘
```

---

## 🚀 Quick Start

### Prerequisites
- [Docker](https://www.docker.com/products/docker-desktop/) installed and running

### Run with Docker Compose

```bash
git clone <repo-url>
cd meetAi

# Build and start
docker-compose up --build

# App is available at:
# https://localhost:8443
```

> **Note:** Accept the self-signed certificate warning on first visit.

### Run for Development (without Docker)

```bash
# Terminal 1 — Backend
cd backend
pip install -r requirements.txt
python main.py

# Terminal 2 — Frontend
cd frontend
npm install
npm run dev
```

---

## 📱 Mobile Access

1. Find your host machine's IP address:
   ```bash
   # Windows
   ipconfig

   # Linux / macOS
   hostname -I
   ```

2. On your mobile device, open:
   ```
   https://<HOST_IP>:8443
   ```

3. Accept the self-signed certificate warning

> **Important:** Mobile browsers require HTTPS for camera/microphone access. SSL certificates are auto-generated on first startup with SANs covering common private IP ranges (`192.168.x.x`, `10.0.x.x`).

---

## 📂 Project Structure

```
meetAi/
├── backend/
│   ├── main.py                 # FastAPI signaling server
│   ├── generate_certs.py       # SSL certificate generator
│   └── requirements.txt        # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── views/
│   │   │   ├── JoinView.vue    # Landing page
│   │   │   └── RoomView.vue    # Main conference view
│   │   ├── components/
│   │   │   ├── VideoGrid.vue   # Responsive video layout
│   │   │   ├── VideoTile.vue   # Individual participant tile
│   │   │   ├── ControlBar.vue  # Meeting controls
│   │   │   ├── ChatDrawer.vue  # Chat panel
│   │   │   ├── Whiteboard.vue  # Drawing canvas
│   │   │   ├── WaitingRoom.vue # Host admission UI
│   │   │   └── ParticipantList.vue
│   │   ├── stores/
│   │   │   ├── room.js         # WebSocket & room state
│   │   │   └── webrtc.js       # RTCPeerConnection mesh
│   │   ├── composables/
│   │   │   ├── useMediaDevices.js  # Camera/mic/screen share
│   │   │   └── useRecording.js     # MediaRecorder + audio mixing
│   │   ├── router/index.js
│   │   ├── main.js
│   │   └── App.vue
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
├── Dockerfile                  # Multi-stage build
├── docker-compose.yml          # Single-service deployment
├── entrypoint.sh               # Cert generation + server start
└── .dockerignore
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | Python 3.11+, FastAPI, Uvicorn, WebSockets |
| **Frontend** | Vue.js 3, Vite, Pinia, TailwindCSS |
| **Protocol** | WebRTC (Mesh), WebSocket (Signaling) |
| **Styling** | TailwindCSS with glassmorphism, dark theme |
| **Deployment** | Docker, single container |
| **SSL** | Self-signed via `cryptography` library |

---

## ⚙️ Configuration

| Environment Variable | Default | Description |
|---------------------|---------|-------------|
| `PORT` | `8443` | HTTPS port |
| `CERT_DIR` | `/app/certs` | SSL certificate directory |

The Docker volume `meetai-certs` persists SSL certificates across container restarts.

---

## 🔒 Security Notes

- **End-to-end encryption** — WebRTC media streams are encrypted by default (DTLS-SRTP)
- **Self-signed SSL** — auto-generated for development; replace with proper certificates for production
- **In-memory state** — room data is not persisted; designed for single-instance deployment
- **Client-side recording** — recordings never leave the user's device

---

## 📋 Browser Support

| Browser | Video | Screen Share | Recording |
|---------|-------|-------------|-----------|
| Chrome (Desktop) | ✅ | ✅ | ✅ |
| Chrome (Android) | ✅ | ❌ | ✅ |
| Firefox | ✅ | ✅ | ✅ |
| Safari (Desktop) | ✅ | ✅ | ⚠️ Limited |
| Safari (iOS) | ✅ | ❌ | ⚠️ Limited |
| Edge | ✅ | ✅ | ✅ |

---

## 📄 License

MIT License — feel free to use, modify, and distribute.

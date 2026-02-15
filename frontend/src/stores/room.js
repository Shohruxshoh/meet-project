/**
 * Room Store — manages WebSocket connection, room state, participants,
 * waiting room, chat, and admin actions.
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useRoomStore = defineStore('room', () => {
    // ── State ──────────────────────────────────────────────
    const ws = ref(null)
    const connected = ref(false)
    const userId = ref('')
    const userName = ref('')
    const roomId = ref('')
    const isHost = ref(false)
    const participants = ref([])
    const waitingUsers = ref([])
    const chatMessages = ref([])
    const isInWaitingRoom = ref(false)
    const wasRejected = ref(false)
    const wasKicked = ref(false)
    const rejectedMessage = ref('')
    const screenSharingUserId = ref('')  // who is currently presenting

    // ── Callbacks (set by RoomView) ────────────────────────
    let onUserJoined = null
    let onUserLeft = null
    let onOffer = null
    let onAnswer = null
    let onIceCandidate = null
    let onExistingParticipants = null
    let onForceMute = null
    let onWhiteboard = null
    let onToggleAudio = null
    let onToggleVideo = null
    let onScreenShare = null

    // ── Computed ───────────────────────────────────────────
    const participantCount = computed(() => participants.value.length)
    const hostId = computed(() => {
        const host = participants.value.find(p => p.isHost)
        return host ? host.userId : ''
    })

    // ── Actions ────────────────────────────────────────────
    function setCallbacks(callbacks) {
        onUserJoined = callbacks.onUserJoined || null
        onUserLeft = callbacks.onUserLeft || null
        onOffer = callbacks.onOffer || null
        onAnswer = callbacks.onAnswer || null
        onIceCandidate = callbacks.onIceCandidate || null
        onExistingParticipants = callbacks.onExistingParticipants || null
        onForceMute = callbacks.onForceMute || null
        onWhiteboard = callbacks.onWhiteboard || null
        onToggleAudio = callbacks.onToggleAudio || null
        onToggleVideo = callbacks.onToggleVideo || null
        onScreenShare = callbacks.onScreenShare || null
    }

    function connect(room, name) {
        roomId.value = room
        userName.value = name

        const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:'
        const wsUrl = `${protocol}//${location.host}/ws/${room}`

        const socket = new WebSocket(wsUrl)
        ws.value = socket

        socket.onopen = () => {
            connected.value = true
            socket.send(JSON.stringify({ type: 'join', name }))
        }

        socket.onmessage = (event) => {
            const data = JSON.parse(event.data)
            handleMessage(data)
        }

        socket.onclose = () => {
            connected.value = false
        }

        socket.onerror = (err) => {
            console.error('WebSocket error:', err)
        }
    }

    function handleMessage(data) {
        switch (data.type) {
            case 'joined':
                userId.value = data.userId
                isHost.value = data.isHost
                isInWaitingRoom.value = false
                break

            case 'waiting':
                userId.value = data.userId
                isInWaitingRoom.value = true
                break

            case 'rejected':
                isInWaitingRoom.value = false
                wasRejected.value = true
                rejectedMessage.value = data.message
                break

            case 'kicked':
                wasKicked.value = true
                rejectedMessage.value = data.message
                break

            case 'participant-list':
                participants.value = data.participants
                break

            case 'waiting-room-update':
                waitingUsers.value = data.waiting
                break

            case 'user-joined':
                if (onUserJoined) onUserJoined(data)
                break

            case 'user-left':
                if (onUserLeft) onUserLeft(data)
                break

            case 'existing-participants':
                if (onExistingParticipants) onExistingParticipants(data.participants)
                break

            case 'host-changed':
                isHost.value = data.hostId === userId.value
                break

            case 'offer':
                if (onOffer) onOffer(data)
                break

            case 'answer':
                if (onAnswer) onAnswer(data)
                break

            case 'ice-candidate':
                if (onIceCandidate) onIceCandidate(data)
                break

            case 'chat':
                chatMessages.value.push({
                    id: data.id,
                    userId: data.userId,
                    name: data.name,
                    message: data.message,
                    timestamp: data.timestamp,
                })
                break

            case 'chat-history':
                chatMessages.value = data.messages
                break

            case 'force-mute':
                if (onForceMute) onForceMute()
                break

            case 'whiteboard':
                if (onWhiteboard) onWhiteboard(data)
                break

            case 'toggle-audio':
                if (onToggleAudio) onToggleAudio(data)
                break

            case 'toggle-video':
                if (onToggleVideo) onToggleVideo(data)
                break

            case 'screen-share':
                screenSharingUserId.value = data.enabled ? data.userId : ''
                if (onScreenShare) onScreenShare(data)
                break
        }
    }

    function send(data) {
        if (ws.value && ws.value.readyState === WebSocket.OPEN) {
            ws.value.send(JSON.stringify(data))
        }
    }

    function admitUser(targetUserId) {
        send({ type: 'admit', userId: targetUserId })
    }

    function rejectUser(targetUserId) {
        send({ type: 'reject', userId: targetUserId })
    }

    function sendChat(message) {
        send({ type: 'chat', name: userName.value, message })
    }

    function sendWhiteboard(action, drawData) {
        send({ type: 'whiteboard', action, data: drawData })
    }

    function muteUser(targetUserId) {
        send({ type: 'mute-user', userId: targetUserId })
    }

    function kickUser(targetUserId) {
        send({ type: 'kick-user', userId: targetUserId })
    }

    function sendOffer(targetUserId, offer) {
        send({ type: 'offer', targetUserId, sdp: offer.sdp, sdpType: offer.type })
    }

    function sendAnswer(targetUserId, answer) {
        send({ type: 'answer', targetUserId, sdp: answer.sdp, sdpType: answer.type })
    }

    function sendIceCandidate(targetUserId, candidate) {
        send({ type: 'ice-candidate', targetUserId, candidate })
    }

    function toggleAudio(enabled) {
        send({ type: 'toggle-audio', enabled })
    }

    function toggleVideo(enabled) {
        send({ type: 'toggle-video', enabled })
    }

    function toggleScreenShare(enabled) {
        send({ type: 'screen-share', enabled })
        if (enabled) {
            screenSharingUserId.value = userId.value
        } else {
            screenSharingUserId.value = ''
        }
    }

    function disconnect() {
        if (ws.value) {
            ws.value.close()
            ws.value = null
        }
        connected.value = false
        participants.value = []
        waitingUsers.value = []
        chatMessages.value = []
        isInWaitingRoom.value = false
        wasRejected.value = false
        wasKicked.value = false
        screenSharingUserId.value = ''
    }

    return {
        // State
        ws, connected, userId, userName, roomId, isHost,
        participants, waitingUsers, chatMessages,
        isInWaitingRoom, wasRejected, wasKicked, rejectedMessage,
        screenSharingUserId,
        // Computed
        participantCount, hostId,
        // Actions
        setCallbacks, connect, send, disconnect,
        admitUser, rejectUser, sendChat, sendWhiteboard,
        muteUser, kickUser,
        sendOffer, sendAnswer, sendIceCandidate,
        toggleAudio, toggleVideo, toggleScreenShare,
    }
})

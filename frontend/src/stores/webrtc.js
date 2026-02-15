/**
 * WebRTC Store — manages RTCPeerConnection mesh for all remote peers.
 * Creates one peer connection per remote participant.
 */
import { defineStore } from 'pinia'
import { ref } from 'vue'
import { useRoomStore } from './room'

const ICE_SERVERS = [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
]

export const useWebrtcStore = defineStore('webrtc', () => {
    const peerConnections = ref({})   // { peerId: RTCPeerConnection }
    const remoteStreams = ref({})      // { peerId: MediaStream }
    let localStream = null

    function setLocalStream(stream) {
        localStream = stream
    }

    function getLocalStream() {
        return localStream
    }

    /**
     * Create a peer connection for a remote user and set up event handlers.
     */
    function createPeerConnection(peerId) {
        const roomStore = useRoomStore()

        if (peerConnections.value[peerId]) {
            peerConnections.value[peerId].close()
        }

        const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS })

        // Add local tracks
        if (localStream) {
            localStream.getTracks().forEach(track => {
                pc.addTrack(track, localStream)
            })
        }

        // ICE candidate handler
        pc.onicecandidate = (event) => {
            if (event.candidate) {
                roomStore.sendIceCandidate(peerId, event.candidate)
            }
        }

        // Remote track handler
        pc.ontrack = (event) => {
            if (!remoteStreams.value[peerId]) {
                remoteStreams.value[peerId] = new MediaStream()
            }
            // Avoid duplicate tracks
            const existing = remoteStreams.value[peerId].getTracks()
            const newTrack = event.track
            if (!existing.find(t => t.id === newTrack.id)) {
                remoteStreams.value[peerId].addTrack(newTrack)
            }
            // Force Vue reactivity update
            remoteStreams.value = { ...remoteStreams.value }
        }

        // Connection state monitoring
        pc.onconnectionstatechange = () => {
            if (pc.connectionState === 'failed' || pc.connectionState === 'disconnected') {
                console.warn(`Peer ${peerId} connection state: ${pc.connectionState}`)
            }
        }

        pc.oniceconnectionstatechange = () => {
            if (pc.iceConnectionState === 'failed') {
                console.warn(`ICE failed for peer ${peerId}, restarting...`)
                pc.restartIce()
            }
        }

        peerConnections.value[peerId] = pc
        return pc
    }

    /**
     * Create and send an offer to a remote peer.
     */
    async function createOffer(peerId) {
        const roomStore = useRoomStore()
        let pc = peerConnections.value[peerId]
        if (!pc) {
            pc = createPeerConnection(peerId)
        }

        try {
            const offer = await pc.createOffer()
            await pc.setLocalDescription(offer)
            roomStore.sendOffer(peerId, offer)
        } catch (err) {
            console.error(`Error creating offer for ${peerId}:`, err)
        }
    }

    /**
     * Handle an incoming offer and send back an answer.
     */
    async function handleOffer(peerId, sdp, sdpType) {
        const roomStore = useRoomStore()
        let pc = peerConnections.value[peerId]
        if (!pc) {
            pc = createPeerConnection(peerId)
        }

        try {
            await pc.setRemoteDescription(new RTCSessionDescription({ type: sdpType, sdp }))
            const answer = await pc.createAnswer()
            await pc.setLocalDescription(answer)
            roomStore.sendAnswer(peerId, answer)
        } catch (err) {
            console.error(`Error handling offer from ${peerId}:`, err)
        }
    }

    /**
     * Handle an incoming answer.
     */
    async function handleAnswer(peerId, sdp, sdpType) {
        const pc = peerConnections.value[peerId]
        if (pc) {
            try {
                await pc.setRemoteDescription(new RTCSessionDescription({ type: sdpType, sdp }))
            } catch (err) {
                console.error(`Error handling answer from ${peerId}:`, err)
            }
        }
    }

    /**
     * Handle an incoming ICE candidate.
     */
    async function handleIceCandidate(peerId, candidate) {
        const pc = peerConnections.value[peerId]
        if (pc) {
            try {
                await pc.addIceCandidate(new RTCIceCandidate(candidate))
            } catch (err) {
                console.error(`Error adding ICE candidate from ${peerId}:`, err)
            }
        }
    }

    /**
     * Replace local tracks on all peer connections (for camera switch).
     */
    function replaceTrack(oldTrack, newTrack) {
        Object.values(peerConnections.value).forEach(pc => {
            const sender = pc.getSenders().find(s => s.track && s.track.kind === newTrack.kind)
            if (sender) {
                sender.replaceTrack(newTrack)
            }
        })
    }

    /**
     * Remove a peer connection.
     */
    function removePeer(peerId) {
        if (peerConnections.value[peerId]) {
            peerConnections.value[peerId].close()
            delete peerConnections.value[peerId]
        }
        if (remoteStreams.value[peerId]) {
            delete remoteStreams.value[peerId]
            remoteStreams.value = { ...remoteStreams.value }
        }
    }

    /**
     * Cleanup all connections.
     */
    function cleanup() {
        Object.keys(peerConnections.value).forEach(peerId => {
            peerConnections.value[peerId].close()
        })
        peerConnections.value = {}
        remoteStreams.value = {}
        localStream = null
    }

    return {
        peerConnections,
        remoteStreams,
        setLocalStream,
        getLocalStream,
        createPeerConnection,
        createOffer,
        handleOffer,
        handleAnswer,
        handleIceCandidate,
        replaceTrack,
        removePeer,
        cleanup,
    }
})

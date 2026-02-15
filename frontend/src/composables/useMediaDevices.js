/**
 * useMediaDevices — Composable for camera/mic access,
 * camera switching (front/back), screen sharing, and track management.
 */
import { ref } from 'vue'

export function useMediaDevices() {
    const localStream = ref(null)
    const audioEnabled = ref(true)
    const videoEnabled = ref(true)
    const facingMode = ref('user')  // 'user' = front, 'environment' = back
    const hasMultipleCameras = ref(false)
    const isSharingScreen = ref(false)
    let savedCameraTrack = null  // original webcam track saved during screen share

    /**
     * Check if device has multiple cameras (for camera switch button).
     */
    async function checkCameras() {
        try {
            const devices = await navigator.mediaDevices.enumerateDevices()
            const cameras = devices.filter(d => d.kind === 'videoinput')
            hasMultipleCameras.value = cameras.length > 1
        } catch {
            hasMultipleCameras.value = false
        }
    }

    /**
     * Get user media with current facing mode.
     */
    async function startMedia() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true,
                    autoGainControl: true,
                },
                video: {
                    facingMode: facingMode.value,
                    width: { ideal: 1280 },
                    height: { ideal: 720 },
                },
            })
            localStream.value = stream
            await checkCameras()
            return stream
        } catch (err) {
            console.error('Error accessing media devices:', err)
            // Try audio only
            try {
                const stream = await navigator.mediaDevices.getUserMedia({
                    audio: true,
                    video: false,
                })
                localStream.value = stream
                videoEnabled.value = false
                return stream
            } catch (audioErr) {
                console.error('Error accessing audio:', audioErr)
                return null
            }
        }
    }

    /**
     * Toggle microphone.
     */
    function toggleAudio() {
        if (localStream.value) {
            const audioTrack = localStream.value.getAudioTracks()[0]
            if (audioTrack) {
                audioEnabled.value = !audioEnabled.value
                audioTrack.enabled = audioEnabled.value
            }
        }
        return audioEnabled.value
    }

    /**
     * Toggle camera.
     */
    function toggleVideo() {
        if (localStream.value) {
            const videoTrack = localStream.value.getVideoTracks()[0]
            if (videoTrack) {
                videoEnabled.value = !videoEnabled.value
                videoTrack.enabled = videoEnabled.value
            }
        }
        return videoEnabled.value
    }

    /**
     * Force mute audio (admin action).
     */
    function forceMuteAudio() {
        if (localStream.value) {
            const audioTrack = localStream.value.getAudioTracks()[0]
            if (audioTrack) {
                audioEnabled.value = false
                audioTrack.enabled = false
            }
        }
    }

    /**
     * Switch between front and back camera.
     * Returns { oldTrack, newTrack } for replacing in peer connections.
     */
    async function switchCamera() {
        if (!localStream.value) return null

        const oldVideoTrack = localStream.value.getVideoTracks()[0]
        facingMode.value = facingMode.value === 'user' ? 'environment' : 'user'

        try {
            const newStream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: facingMode.value,
                    width: { ideal: 1280 },
                    height: { ideal: 720 },
                },
            })

            const newVideoTrack = newStream.getVideoTracks()[0]

            // Replace the video track in the local stream
            if (oldVideoTrack) {
                localStream.value.removeTrack(oldVideoTrack)
                oldVideoTrack.stop()
            }
            localStream.value.addTrack(newVideoTrack)

            return { oldTrack: oldVideoTrack, newTrack: newVideoTrack }
        } catch (err) {
            console.error('Error switching camera:', err)
            // Revert facing mode on failure
            facingMode.value = facingMode.value === 'user' ? 'environment' : 'user'
            return null
        }
    }

    /**
     * Start screen sharing. Replaces the video track in localStream.
     * Returns { oldTrack, newTrack } for replacing in peer connections,
     * or null on failure / user cancel.
     */
    async function startScreenShare() {
        if (!localStream.value) return null
        try {
            const screenStream = await navigator.mediaDevices.getDisplayMedia({
                video: { cursor: 'always' },
                audio: false,
            })

            const screenTrack = screenStream.getVideoTracks()[0]
            const oldVideoTrack = localStream.value.getVideoTracks()[0]

            // Save the camera track so we can restore later
            savedCameraTrack = oldVideoTrack

            // Swap track in local stream (don't stop the camera track)
            if (oldVideoTrack) {
                localStream.value.removeTrack(oldVideoTrack)
            }
            localStream.value.addTrack(screenTrack)
            isSharingScreen.value = true

            // Automatically stop when user clicks browser's "Stop sharing" button
            screenTrack.onended = () => {
                stopScreenShare()
            }

            return { oldTrack: oldVideoTrack, newTrack: screenTrack }
        } catch (err) {
            console.error('Screen share error:', err)
            return null
        }
    }

    /**
     * Stop screen sharing and restore the webcam track.
     * Returns { oldTrack, newTrack } for replacing in peer connections,
     * or null if not sharing.
     */
    function stopScreenShare() {
        if (!isSharingScreen.value || !localStream.value) return null

        const screenTrack = localStream.value.getVideoTracks()[0]
        if (screenTrack) {
            screenTrack.stop()
            localStream.value.removeTrack(screenTrack)
        }

        // Restore the saved camera track
        if (savedCameraTrack && savedCameraTrack.readyState === 'live') {
            localStream.value.addTrack(savedCameraTrack)
        }

        const restoredTrack = savedCameraTrack
        isSharingScreen.value = false
        savedCameraTrack = null

        return restoredTrack ? { oldTrack: screenTrack, newTrack: restoredTrack } : null
    }

    /**
     * Stop all tracks and cleanup.
     */
    function stopMedia() {
        if (savedCameraTrack) {
            savedCameraTrack.stop()
            savedCameraTrack = null
        }
        if (localStream.value) {
            localStream.value.getTracks().forEach(track => track.stop())
            localStream.value = null
        }
        isSharingScreen.value = false
    }

    return {
        localStream,
        audioEnabled,
        videoEnabled,
        facingMode,
        hasMultipleCameras,
        isSharingScreen,
        startMedia,
        toggleAudio,
        toggleVideo,
        forceMuteAudio,
        switchCamera,
        startScreenShare,
        stopScreenShare,
        stopMedia,
    }
}

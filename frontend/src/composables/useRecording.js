/**
 * useRecording — Client-side meeting recording composable.
 * Uses MediaRecorder API with mixed audio (local mic + remote participants)
 * via Web Audio API AudioContext.
 */
import { ref } from 'vue'

export function useRecording() {
    const isRecording = ref(false)
    const recordingDuration = ref(0)
    let mediaRecorder = null
    let recordedChunks = []
    let durationInterval = null
    let audioContext = null
    let mixedDestination = null

    /**
     * Start recording the meeting.
     * Combines the local video stream with mixed audio from all participants.
     *
     * @param {MediaStream} localStream - The local video+audio stream
     * @param {Object} remoteStreams - Map of peerId -> MediaStream
     * @returns {boolean} Whether recording started successfully
     */
    function startRecording(localStream, remoteStreams) {
        if (isRecording.value || !localStream) return false

        try {
            // Create audio mixing context
            audioContext = new (window.AudioContext || window.webkitAudioContext)()
            mixedDestination = audioContext.createMediaStreamDestination()

            // Add local audio track to the mix
            const localAudioTracks = localStream.getAudioTracks()
            if (localAudioTracks.length > 0) {
                const localAudioStream = new MediaStream(localAudioTracks)
                const localSource = audioContext.createMediaStreamSource(localAudioStream)
                localSource.connect(mixedDestination)
            }

            // Add all remote audio tracks to the mix
            if (remoteStreams) {
                Object.values(remoteStreams).forEach(remoteStream => {
                    if (remoteStream && remoteStream.getAudioTracks().length > 0) {
                        const remoteAudioStream = new MediaStream(remoteStream.getAudioTracks())
                        const remoteSource = audioContext.createMediaStreamSource(remoteAudioStream)
                        remoteSource.connect(mixedDestination)
                    }
                })
            }

            // Build combined stream: local video + mixed audio
            const combinedStream = new MediaStream()

            // Add video track(s) from the local stream
            localStream.getVideoTracks().forEach(track => {
                combinedStream.addTrack(track)
            })

            // Add mixed audio track(s)
            mixedDestination.stream.getAudioTracks().forEach(track => {
                combinedStream.addTrack(track)
            })

            // Determine the best supported MIME type
            const mimeType = getSupportedMimeType()

            // Create MediaRecorder
            mediaRecorder = new MediaRecorder(combinedStream, {
                mimeType,
                videoBitsPerSecond: 2500000, // 2.5 Mbps
            })

            recordedChunks = []

            mediaRecorder.ondataavailable = (event) => {
                if (event.data && event.data.size > 0) {
                    recordedChunks.push(event.data)
                }
            }

            mediaRecorder.onstop = () => {
                downloadRecording()
                cleanup()
            }

            mediaRecorder.onerror = (event) => {
                console.error('MediaRecorder error:', event.error)
                cleanup()
            }

            // Start recording with 1-second chunks
            mediaRecorder.start(1000)
            isRecording.value = true
            recordingDuration.value = 0

            // Track duration
            durationInterval = setInterval(() => {
                recordingDuration.value++
            }, 1000)

            return true
        } catch (err) {
            console.error('Failed to start recording:', err)
            cleanup()
            return false
        }
    }

    /**
     * Stop the current recording. Triggers automatic download.
     */
    function stopRecording() {
        if (!isRecording.value || !mediaRecorder) return

        if (mediaRecorder.state === 'recording') {
            mediaRecorder.stop()
        }
        isRecording.value = false
    }

    /**
     * Download the recorded file as .webm
     */
    function downloadRecording() {
        if (recordedChunks.length === 0) return

        const mimeType = mediaRecorder?.mimeType || 'video/webm'
        const blob = new Blob(recordedChunks, { type: mimeType })
        const url = URL.createObjectURL(blob)

        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
        const filename = `MeetAI-Recording-${timestamp}.webm`

        const a = document.createElement('a')
        a.href = url
        a.download = filename
        a.style.display = 'none'
        document.body.appendChild(a)
        a.click()

        // Cleanup
        setTimeout(() => {
            document.body.removeChild(a)
            URL.revokeObjectURL(url)
        }, 100)
    }

    /**
     * Get the best supported MIME type for recording.
     */
    function getSupportedMimeType() {
        const types = [
            'video/webm;codecs=vp9,opus',
            'video/webm;codecs=vp8,opus',
            'video/webm;codecs=vp9',
            'video/webm;codecs=vp8',
            'video/webm',
            'video/mp4',
        ]
        for (const type of types) {
            if (MediaRecorder.isTypeSupported(type)) {
                return type
            }
        }
        return 'video/webm'
    }

    /**
     * Cleanup recorder resources.
     */
    function cleanup() {
        if (durationInterval) {
            clearInterval(durationInterval)
            durationInterval = null
        }
        if (audioContext && audioContext.state !== 'closed') {
            audioContext.close()
        }
        audioContext = null
        mixedDestination = null
        mediaRecorder = null
        recordedChunks = []
        recordingDuration.value = 0
    }

    /**
     * Format seconds as MM:SS
     */
    function formatDuration(seconds) {
        const m = Math.floor(seconds / 60).toString().padStart(2, '0')
        const s = (seconds % 60).toString().padStart(2, '0')
        return `${m}:${s}`
    }

    return {
        isRecording,
        recordingDuration,
        startRecording,
        stopRecording,
        formatDuration,
        cleanup,
    }
}

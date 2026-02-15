<template>
  <div class="h-full flex flex-col bg-dark-900 relative">
    <!-- Rejected / Kicked Overlay -->
    <div v-if="roomStore.wasRejected || roomStore.wasKicked" class="fixed inset-0 z-50 flex items-center justify-center bg-dark-950/90 p-4">
      <div class="glass rounded-2xl p-8 text-center max-w-sm w-full">
        <div class="w-16 h-16 rounded-full bg-danger/20 flex items-center justify-center mx-auto mb-4">
          <svg class="w-8 h-8 text-danger" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
          </svg>
        </div>
        <h2 class="text-xl font-semibold text-white mb-2">{{ roomStore.wasKicked ? 'Removed from Meeting' : 'Request Rejected' }}</h2>
        <p class="text-dark-300 mb-6">{{ roomStore.rejectedMessage }}</p>
        <button @click="goHome" class="px-6 py-3 rounded-xl gradient-accent text-white font-medium">Return Home</button>
      </div>
    </div>

    <!-- Waiting Room Overlay -->
    <div v-if="roomStore.isInWaitingRoom" class="fixed inset-0 z-50 flex items-center justify-center bg-dark-950/90 p-4">
      <div class="glass rounded-2xl p-8 text-center max-w-sm w-full">
        <div class="w-16 h-16 rounded-full bg-accent/20 flex items-center justify-center mx-auto mb-4 animate-pulse-soft">
          <svg class="w-8 h-8 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h2 class="text-xl font-semibold text-white mb-2">Waiting Room</h2>
        <p class="text-dark-300 mb-4">Waiting for the host to admit you...</p>
        <div class="flex justify-center gap-1">
          <span class="w-2 h-2 rounded-full bg-accent animate-bounce" style="animation-delay: 0s"></span>
          <span class="w-2 h-2 rounded-full bg-accent animate-bounce" style="animation-delay: 0.1s"></span>
          <span class="w-2 h-2 rounded-full bg-accent animate-bounce" style="animation-delay: 0.2s"></span>
        </div>
        <button @click="goHome" class="mt-6 px-6 py-2 rounded-xl bg-dark-700 text-dark-200 text-sm font-medium hover:bg-dark-600">Cancel</button>
      </div>
    </div>

    <!-- Top Bar -->
    <div v-if="!roomStore.isInWaitingRoom" class="flex items-center justify-between px-3 md:px-4 py-2 glass-light z-30">
      <div class="flex items-center gap-3 min-w-0">
        <div class="w-8 h-8 rounded-lg gradient-accent flex items-center justify-center flex-shrink-0">
          <svg class="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 7.5v9a2.25 2.25 0 002.25 2.25z" />
          </svg>
        </div>
        <div class="min-w-0">
          <h1 class="text-sm font-semibold text-white truncate">{{ roomId }}</h1>
          <p class="text-xs text-dark-400">{{ roomStore.participantCount }} participant{{ roomStore.participantCount !== 1 ? 's' : '' }}</p>
        </div>
      </div>

      <div class="flex items-center gap-2">
        <!-- Screen Share Banner -->
        <div v-if="roomStore.screenSharingUserId"
             class="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-success/10 border border-success/20">
          <svg class="w-3.5 h-3.5 text-success" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 17.25v1.007a3 3 0 01-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0115 18.257V17.25m6-12V15a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 15V5.25m18 0A2.25 2.25 0 0018.75 3H5.25A2.25 2.25 0 003 5.25m18 0V12" />
          </svg>
          <span class="text-xs text-success font-medium">{{ presenterName }} is presenting</span>
        </div>

        <!-- Participants Toggle (Desktop) -->
        <button
          @click="showParticipants = !showParticipants"
          class="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium
                 hover:bg-dark-700/50 text-dark-200 transition-colors"
        >
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
          </svg>
          {{ roomStore.participantCount }}
        </button>
      </div>
    </div>

    <!-- Main Content Area -->
    <div v-if="!roomStore.isInWaitingRoom" class="flex-1 flex flex-col md:flex-row overflow-hidden relative">
      <!-- Video Grid Area -->
      <div class="flex-1 relative overflow-hidden"
           :class="{ 'md:mr-80': showChat || showParticipants }">
        <!-- Whiteboard Mode -->
        <Whiteboard
          v-if="showWhiteboard"
          ref="whiteboardRef"
          @close="showWhiteboard = false"
        />

        <!-- Video Grid -->
        <VideoGrid
          v-else
          :localStream="media.localStream.value"
          :audioEnabled="media.audioEnabled.value"
          :videoEnabled="media.videoEnabled.value"
        />

        <!-- Waiting Room Popup (Host Only) -->
        <WaitingRoom v-if="roomStore.isHost && roomStore.waitingUsers.length > 0" />
      </div>

      <!-- Sidebar (Chat / Participants) - Desktop -->
      <div v-if="showChat || showParticipants"
           class="hidden md:flex flex-col w-80 absolute right-0 top-0 bottom-0 glass-light z-20 animate-fade-in">
        <!-- Sidebar Tabs -->
        <div class="flex border-b border-dark-700/50">
          <button @click="showChat = true; showParticipants = false"
                  :class="showChat ? 'text-accent border-accent' : 'text-dark-400 border-transparent'"
                  class="flex-1 py-3 text-sm font-medium border-b-2 transition-colors">
            Chat
          </button>
          <button @click="showParticipants = true; showChat = false"
                  :class="showParticipants ? 'text-accent border-accent' : 'text-dark-400 border-transparent'"
                  class="flex-1 py-3 text-sm font-medium border-b-2 transition-colors">
            People ({{ roomStore.participantCount }})
          </button>
        </div>
        <ChatDrawer v-if="showChat" @close="showChat = false" />
        <ParticipantList v-if="showParticipants" @close="showParticipants = false" />
      </div>

      <!-- Mobile Chat Overlay -->
      <transition name="slide-up">
        <div v-if="showChatMobile" class="md:hidden fixed inset-0 z-40 flex flex-col">
          <div class="flex-1 bg-dark-950/60" @click="showChatMobile = false"></div>
          <div class="h-[70vh] glass rounded-t-2xl flex flex-col animate-slide-up">
            <div class="flex items-center justify-between px-4 py-3 border-b border-dark-700/50">
              <h3 class="font-semibold text-white">Chat</h3>
              <button @click="showChatMobile = false" class="w-8 h-8 rounded-full hover:bg-dark-700 flex items-center justify-center">
                <svg class="w-5 h-5 text-dark-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <ChatDrawer />
          </div>
        </div>
      </transition>

      <!-- Mobile Participants Overlay -->
      <transition name="slide-up">
        <div v-if="showParticipantsMobile" class="md:hidden fixed inset-0 z-40 flex flex-col">
          <div class="flex-1 bg-dark-950/60" @click="showParticipantsMobile = false"></div>
          <div class="h-[70vh] glass rounded-t-2xl flex flex-col animate-slide-up">
            <div class="flex items-center justify-between px-4 py-3 border-b border-dark-700/50">
              <h3 class="font-semibold text-white">Participants ({{ roomStore.participantCount }})</h3>
              <button @click="showParticipantsMobile = false" class="w-8 h-8 rounded-full hover:bg-dark-700 flex items-center justify-center">
                <svg class="w-5 h-5 text-dark-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <ParticipantList />
          </div>
        </div>
      </transition>
    </div>

    <!-- Control Bar -->
    <ControlBar
      v-if="!roomStore.isInWaitingRoom"
      :audioEnabled="media.audioEnabled.value"
      :videoEnabled="media.videoEnabled.value"
      :hasMultipleCameras="media.hasMultipleCameras.value"
      :isSharingScreen="media.isSharingScreen.value"
      :isRecording="recording.isRecording.value"
      :recordingTime="recording.formatDuration(recording.recordingDuration.value)"
      :showChat="showChat"
      :showWhiteboard="showWhiteboard"
      @toggle-audio="handleToggleAudio"
      @toggle-video="handleToggleVideo"
      @switch-camera="handleSwitchCamera"
      @toggle-screen-share="handleToggleScreenShare"
      @toggle-recording="handleToggleRecording"
      @toggle-chat="handleToggleChat"
      @toggle-whiteboard="showWhiteboard = !showWhiteboard"
      @toggle-participants="handleToggleParticipants"
      @hang-up="handleHangUp"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useRoomStore } from '@/stores/room'
import { useWebrtcStore } from '@/stores/webrtc'
import { useMediaDevices } from '@/composables/useMediaDevices'
import { useRecording } from '@/composables/useRecording'
import VideoGrid from '@/components/VideoGrid.vue'
import ControlBar from '@/components/ControlBar.vue'
import ChatDrawer from '@/components/ChatDrawer.vue'
import Whiteboard from '@/components/Whiteboard.vue'
import WaitingRoom from '@/components/WaitingRoom.vue'
import ParticipantList from '@/components/ParticipantList.vue'

const props = defineProps({ roomId: String })
const route = useRoute()
const router = useRouter()
const roomStore = useRoomStore()
const webrtcStore = useWebrtcStore()
const media = useMediaDevices()
const recording = useRecording()

const showChat = ref(false)
const showChatMobile = ref(false)
const showParticipants = ref(false)
const showParticipantsMobile = ref(false)
const showWhiteboard = ref(false)
const whiteboardRef = ref(null)

// ── Computed ─────────────────────────────────────────
const presenterName = computed(() => {
  if (!roomStore.screenSharingUserId) return ''
  if (roomStore.screenSharingUserId === roomStore.userId) return 'You'
  const p = roomStore.participants.find(p => p.userId === roomStore.screenSharingUserId)
  return p ? p.name : 'Someone'
})

// ── Lifecycle ────────────────────────────────────────
onMounted(async () => {
  const name = route.query.name || 'Anonymous'

  // Start local media
  const stream = await media.startMedia()
  if (stream) {
    webrtcStore.setLocalStream(stream)
  }

  // Set up WebRTC callbacks
  roomStore.setCallbacks({
    onUserJoined: async (data) => {
      // New user joined — we (existing participant) create an offer
      await webrtcStore.createOffer(data.userId)
    },
    onUserLeft: (data) => {
      webrtcStore.removePeer(data.userId)
    },
    onExistingParticipants: async (participants) => {
      // We just got admitted — existing participants will send us offers
      // No action needed here, we wait for their offers
    },
    onOffer: async (data) => {
      await webrtcStore.handleOffer(data.fromUserId, data.sdp, data.sdpType)
    },
    onAnswer: async (data) => {
      await webrtcStore.handleAnswer(data.fromUserId, data.sdp, data.sdpType)
    },
    onIceCandidate: async (data) => {
      await webrtcStore.handleIceCandidate(data.fromUserId, data.candidate)
    },
    onForceMute: () => {
      media.forceMuteAudio()
    },
    onToggleAudio: (data) => {
      // Update participant audio state in the grid
      const p = roomStore.participants.find(p => p.userId === data.userId)
      if (p) p.audioEnabled = data.enabled
    },
    onToggleVideo: (data) => {
      const p = roomStore.participants.find(p => p.userId === data.userId)
      if (p) p.videoEnabled = data.enabled
    },
    onWhiteboard: (data) => {
      if (whiteboardRef.value) {
        whiteboardRef.value.handleRemoteWhiteboard(data)
      }
    },
    onScreenShare: (data) => {
      // Remote screen share state is already handled by the store
      // via screenSharingUserId reactivity
    },
  })

  // Connect to signaling server
  roomStore.connect(props.roomId, name)
})

onUnmounted(() => {
  if (recording.isRecording.value) {
    recording.stopRecording()
  }
  media.stopMedia()
  webrtcStore.cleanup()
  roomStore.disconnect()
})

// ── Handlers ─────────────────────────────────────────
function handleToggleAudio() {
  const enabled = media.toggleAudio()
  roomStore.toggleAudio(enabled)
}

function handleToggleVideo() {
  const enabled = media.toggleVideo()
  roomStore.toggleVideo(enabled)
}

async function handleSwitchCamera() {
  const result = await media.switchCamera()
  if (result) {
    webrtcStore.replaceTrack(result.oldTrack, result.newTrack)
  }
}

async function handleToggleScreenShare() {
  if (media.isSharingScreen.value) {
    // Stop screen sharing
    const result = media.stopScreenShare()
    if (result) {
      webrtcStore.replaceTrack(result.oldTrack, result.newTrack)
    }
    roomStore.toggleScreenShare(false)
  } else {
    // Start screen sharing
    const result = await media.startScreenShare()
    if (result) {
      webrtcStore.replaceTrack(result.oldTrack, result.newTrack)
      roomStore.toggleScreenShare(true)

      // When screen share ends via browser UI, broadcast the change
      const screenTrack = media.localStream.value?.getVideoTracks()[0]
      if (screenTrack) {
        const originalOnEnded = screenTrack.onended
        screenTrack.onended = () => {
          if (originalOnEnded) originalOnEnded()
          // stopScreenShare already restores the camera
          const restoreResult = media.stopScreenShare()
          if (restoreResult) {
            webrtcStore.replaceTrack(restoreResult.oldTrack, restoreResult.newTrack)
          }
          roomStore.toggleScreenShare(false)
        }
      }
    }
  }
}

function handleToggleRecording() {
  if (recording.isRecording.value) {
    recording.stopRecording()
  } else {
    recording.startRecording(media.localStream.value, webrtcStore.remoteStreams)
  }
}

function handleToggleChat() {
  // Mobile vs Desktop
  if (window.innerWidth < 768) {
    showChatMobile.value = !showChatMobile.value
  } else {
    showChat.value = !showChat.value
    showParticipants.value = false
  }
}

function handleToggleParticipants() {
  if (window.innerWidth < 768) {
    showParticipantsMobile.value = !showParticipantsMobile.value
  } else {
    showParticipants.value = !showParticipants.value
    showChat.value = false
  }
}

function handleHangUp() {
  if (recording.isRecording.value) {
    recording.stopRecording()
  }
  media.stopMedia()
  webrtcStore.cleanup()
  roomStore.disconnect()
  router.push('/')
}

function goHome() {
  if (recording.isRecording.value) {
    recording.stopRecording()
  }
  media.stopMedia()
  webrtcStore.cleanup()
  roomStore.disconnect()
  router.push('/')
}
</script>

<template>
  <div class="h-full flex items-center justify-center p-4 gradient-bg overflow-y-auto">
    <!-- Ambient Glow -->
    <div class="fixed inset-0 pointer-events-none">
      <div class="absolute top-1/4 left-1/4 w-96 h-96 bg-accent/10 rounded-full blur-[120px]"></div>
      <div class="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-500/10 rounded-full blur-[100px]"></div>
    </div>

    <div class="relative z-10 w-full max-w-md">
      <!-- Logo -->
      <div class="text-center mb-8">
        <div class="inline-flex items-center gap-3 mb-3">
          <div class="w-12 h-12 rounded-2xl gradient-accent flex items-center justify-center shadow-lg shadow-accent/30">
            <svg class="w-7 h-7 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 7.5v9a2.25 2.25 0 002.25 2.25z" />
            </svg>
          </div>
          <h1 class="text-3xl font-bold text-white">MeetAI</h1>
        </div>
        <p class="text-dark-300 text-sm">Secure video conferencing for everyone</p>
      </div>

      <!-- Join Card -->
      <div class="glass rounded-2xl p-6 md:p-8 space-y-6">
        <!-- Camera Preview -->
        <div class="relative rounded-xl overflow-hidden bg-dark-800 aspect-video">
          <video
            ref="previewVideo"
            autoplay
            playsinline
            muted
            class="w-full h-full object-cover mirror"
          ></video>
          <div v-if="!previewStream" class="absolute inset-0 flex items-center justify-center">
            <div class="text-center">
              <svg class="w-12 h-12 text-dark-500 mx-auto mb-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M12 18.75H4.5a2.25 2.25 0 01-2.25-2.25V9m12.841 9.091L16.5 19.5m-1.409-1.409c.407-.407.659-.97.659-1.591v-9a2.25 2.25 0 00-2.25-2.25h-9c-.621 0-1.184.252-1.591.659m12.182 12.182L2.909 5.909M1.5 4.5l1.409 1.409" />
              </svg>
              <p class="text-dark-400 text-sm">Camera preview</p>
            </div>
          </div>
          <!-- Preview Controls -->
          <div v-if="previewStream" class="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
            <button
              @click="togglePreviewAudio"
              :class="previewAudioOn ? 'bg-dark-700/80' : 'bg-danger/80'"
              class="w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-sm transition-colors"
            >
              <svg v-if="previewAudioOn" class="w-4 h-4 text-white" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8.25 4.5a3.75 3.75 0 117.5 0v8.25a3.75 3.75 0 11-7.5 0V4.5z" />
                <path d="M6 10.5a.75.75 0 01.75.75v1.5a5.25 5.25 0 1010.5 0v-1.5a.75.75 0 011.5 0v1.5a6.751 6.751 0 01-6 6.709v2.291h3a.75.75 0 010 1.5h-7.5a.75.75 0 010-1.5h3v-2.291a6.751 6.751 0 01-6-6.709v-1.5A.75.75 0 016 10.5z" />
              </svg>
              <svg v-else class="w-4 h-4 text-white" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z" />
                <path d="M17.25 12L21.75 12M21.75 8.25l-4.5 3.75 4.5 3.75" stroke="currentColor" stroke-width="1.5" fill="none" />
              </svg>
            </button>
            <button
              @click="togglePreviewVideo"
              :class="previewVideoOn ? 'bg-dark-700/80' : 'bg-danger/80'"
              class="w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-sm transition-colors"
            >
              <svg v-if="previewVideoOn" class="w-4 h-4 text-white" viewBox="0 0 24 24" fill="currentColor">
                <path d="M4.5 4.5a3 3 0 00-3 3v9a3 3 0 003 3h9a3 3 0 003-3v-9a3 3 0 00-3-3h-9zM19.94 18.75l-2.69-2.69V7.94l2.69-2.69c.944-.945 2.56-.276 2.56 1.06v11.38c0 1.336-1.616 2.005-2.56 1.06z" />
              </svg>
              <svg v-else class="w-4 h-4 text-white" viewBox="0 0 24 24" fill="currentColor">
                <path d="M3.53 2.47a.75.75 0 00-1.06 1.06l18 18a.75.75 0 101.06-1.06l-18-18zM22.5 17.69c0 1.336-1.616 2.005-2.56 1.06l-2.69-2.69V7.94l5.25-5.25v15zM15.75 7.5v5.068L7.682 4.5H13.5a2.25 2.25 0 012.25 2.25v.75zM1.5 16.5V7.682l9.068 9.068H4.5A3 3 0 011.5 16.5z" />
              </svg>
            </button>
          </div>
        </div>

        <!-- Input Fields -->
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-dark-200 mb-1.5">Your Name</label>
            <input
              v-model="name"
              type="text"
              placeholder="Enter your name"
              maxlength="30"
              class="w-full px-4 py-3 rounded-xl bg-dark-800/50 border border-dark-600/50
                     text-white placeholder-dark-400 focus:outline-none focus:ring-2
                     focus:ring-accent/50 focus:border-accent/50 transition-all"
              @keyup.enter="joinRoom"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-dark-200 mb-1.5">Room ID</label>
            <input
              v-model="room"
              type="text"
              placeholder="Enter room ID or create new"
              maxlength="30"
              class="w-full px-4 py-3 rounded-xl bg-dark-800/50 border border-dark-600/50
                     text-white placeholder-dark-400 focus:outline-none focus:ring-2
                     focus:ring-accent/50 focus:border-accent/50 transition-all"
              @keyup.enter="joinRoom"
            />
          </div>
        </div>

        <!-- Join Button -->
        <button
          @click="joinRoom"
          :disabled="!name.trim() || !room.trim()"
          class="w-full py-3.5 rounded-xl font-semibold text-white gradient-accent
                 shadow-lg shadow-accent/25 hover:shadow-accent/40
                 disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none
                 transition-all duration-200 active:scale-[0.98]"
        >
          Join Meeting
        </button>
      </div>

      <!-- Footer -->
      <p class="text-center text-dark-500 text-xs mt-6">
        End-to-end encrypted • Peer-to-peer connection
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const name = ref('')
const room = ref('')
const previewVideo = ref(null)
const previewStream = ref(null)
const previewAudioOn = ref(true)
const previewVideoOn = ref(true)

onMounted(async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: true,
      video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
    })
    previewStream.value = stream
    if (previewVideo.value) {
      previewVideo.value.srcObject = stream
    }
  } catch (err) {
    console.warn('Camera preview not available:', err)
  }
})

onUnmounted(() => {
  if (previewStream.value) {
    previewStream.value.getTracks().forEach(t => t.stop())
  }
})

function togglePreviewAudio() {
  if (previewStream.value) {
    const track = previewStream.value.getAudioTracks()[0]
    if (track) {
      previewAudioOn.value = !previewAudioOn.value
      track.enabled = previewAudioOn.value
    }
  }
}

function togglePreviewVideo() {
  if (previewStream.value) {
    const track = previewStream.value.getVideoTracks()[0]
    if (track) {
      previewVideoOn.value = !previewVideoOn.value
      track.enabled = previewVideoOn.value
    }
  }
}

function joinRoom() {
  if (!name.value.trim() || !room.value.trim()) return
  // Stop preview before navigating
  if (previewStream.value) {
    previewStream.value.getTracks().forEach(t => t.stop())
  }
  router.push({
    name: 'Room',
    params: { roomId: room.value.trim() },
    query: { name: name.value.trim() },
  })
}
</script>

<style scoped>
.mirror {
  transform: scaleX(-1);
}
</style>

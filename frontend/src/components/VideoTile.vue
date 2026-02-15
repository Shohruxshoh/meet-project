<template>
  <div class="relative rounded-xl overflow-hidden bg-dark-800 group h-full min-h-[120px]">
    <!-- Video Element -->
    <video
      ref="videoEl"
      autoplay
      playsinline
      :muted="isLocal"
      class="w-full h-full object-cover"
      :class="{ 'mirror': isLocal && !isPresenting }"
    ></video>

    <!-- Video Off Placeholder -->
    <div v-if="!videoEnabled" class="absolute inset-0 flex items-center justify-center bg-dark-800">
      <div class="w-16 h-16 md:w-20 md:h-20 rounded-full gradient-accent flex items-center justify-center text-white text-xl md:text-2xl font-bold shadow-lg">
        {{ nameInitial }}
      </div>
    </div>

    <!-- Name Bar -->
    <div class="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-dark-900/80 to-transparent">
      <div class="flex items-center gap-1.5">
        <!-- Mic Status -->
        <div v-if="!audioEnabled" class="w-5 h-5 rounded-full bg-danger/80 flex items-center justify-center flex-shrink-0">
          <svg class="w-3 h-3 text-white" viewBox="0 0 24 24" fill="currentColor">
            <path d="M3.53 2.47a.75.75 0 00-1.06 1.06l18 18a.75.75 0 101.06-1.06l-18-18zM12.75 1.5a.75.75 0 00-1.5 0v7.568l7.437 7.437A6.728 6.728 0 0019.5 12V9.75a.75.75 0 00-1.5 0V12a5.23 5.23 0 01-.588 2.412L12.75 9.75V1.5zm-4.5 3.068V4.5a3.75 3.75 0 017.5 0v.818l-2.625-2.625A3.747 3.747 0 008.25 4.568zM4.5 12a.75.75 0 011.5 0 5.25 5.25 0 006.592 5.092l1.177 1.177A6.71 6.71 0 0112 18.75 6.75 6.75 0 014.5 12z" />
          </svg>
        </div>
        <span class="text-white text-xs font-medium truncate">{{ name }}</span>
        <!-- Host Badge -->
        <span v-if="isHost" class="text-[10px] px-1.5 py-0.5 rounded bg-accent/30 text-accent-light font-medium flex-shrink-0">Host</span>
        <!-- Presenting Badge -->
        <span v-if="isPresenting" class="text-[10px] px-1.5 py-0.5 rounded bg-success/30 text-success font-medium flex-shrink-0 flex items-center gap-0.5">
          <svg class="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 17.25v1.007a3 3 0 01-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0115 18.257V17.25m6-12V15a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 15V5.25m18 0A2.25 2.25 0 0018.75 3H5.25A2.25 2.25 0 003 5.25m18 0V12" /></svg>
          Presenting
        </span>
      </div>
    </div>

    <!-- Connection indicator -->
    <div class="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
      <div class="w-2 h-2 rounded-full bg-success animate-pulse"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'

const props = defineProps({
  stream: Object,
  name: { type: String, default: '' },
  audioEnabled: { type: Boolean, default: true },
  videoEnabled: { type: Boolean, default: true },
  isLocal: { type: Boolean, default: false },
  isHost: { type: Boolean, default: false },
  isPresenting: { type: Boolean, default: false },
})

const videoEl = ref(null)

const nameInitial = computed(() => {
  return props.name ? props.name.charAt(0).toUpperCase() : '?'
})

// Watch for stream changes and attach to video element
watch(() => props.stream, (newStream) => {
  if (videoEl.value && newStream) {
    videoEl.value.srcObject = newStream
  }
}, { immediate: true })

onMounted(() => {
  if (videoEl.value && props.stream) {
    videoEl.value.srcObject = props.stream
  }
})
</script>

<style scoped>
.mirror {
  transform: scaleX(-1);
}
</style>

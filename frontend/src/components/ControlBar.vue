<template>
  <div class="glass-light px-2 py-2 md:py-2.5 flex items-center justify-center gap-1.5 md:gap-2.5 z-30 flex-wrap">
    <!-- Microphone -->
    <div class="group relative">
      <button
        @click="$emit('toggle-audio')"
        :class="audioEnabled ? 'btn-control-active' : 'btn-control-muted'"
        class="btn-control"
      >
        <svg v-if="audioEnabled" class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M8.25 4.5a3.75 3.75 0 117.5 0v8.25a3.75 3.75 0 11-7.5 0V4.5z" />
          <path d="M6 10.5a.75.75 0 01.75.75v1.5a5.25 5.25 0 1010.5 0v-1.5a.75.75 0 011.5 0v1.5a6.751 6.751 0 01-6 6.709v2.291h3a.75.75 0 010 1.5h-7.5a.75.75 0 010-1.5h3v-2.291a6.751 6.751 0 01-6-6.709v-1.5A.75.75 0 016 10.5z" />
        </svg>
        <svg v-else class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M3.53 2.47a.75.75 0 00-1.06 1.06l18 18a.75.75 0 101.06-1.06l-18-18zM12.75 1.5a.75.75 0 00-1.5 0v7.568l7.437 7.437A6.728 6.728 0 0019.5 12V9.75a.75.75 0 00-1.5 0V12a5.23 5.23 0 01-.588 2.412L12.75 9.75V1.5z" />
          <path d="M8.25 4.568v-.068a3.75 3.75 0 014.683-3.633l-6.12 6.12A3.731 3.731 0 018.25 4.568zM4.5 12a.75.75 0 011.5 0 5.25 5.25 0 006.592 5.092l1.177 1.177A6.71 6.71 0 0112 18.75 6.75 6.75 0 014.5 12z" />
          <path d="M11.25 21.75h-3a.75.75 0 010-1.5h3v-2.291a6.71 6.71 0 01-.818-.068l1.473 1.473A5.238 5.238 0 0012.75 18v3h3a.75.75 0 010 1.5h-4.5z" />
        </svg>
      </button>
      <span class="tooltip">{{ audioEnabled ? 'Mute' : 'Unmute' }}</span>
    </div>

    <!-- Camera -->
    <div class="group relative">
      <button
        @click="$emit('toggle-video')"
        :class="videoEnabled ? 'btn-control-active' : 'btn-control-muted'"
        class="btn-control"
      >
        <svg v-if="videoEnabled" class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M4.5 4.5a3 3 0 00-3 3v9a3 3 0 003 3h9a3 3 0 003-3v-9a3 3 0 00-3-3h-9zM19.94 18.75l-2.69-2.69V7.94l2.69-2.69c.944-.945 2.56-.276 2.56 1.06v11.38c0 1.336-1.616 2.005-2.56 1.06z" />
        </svg>
        <svg v-else class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M3.53 2.47a.75.75 0 00-1.06 1.06l18 18a.75.75 0 101.06-1.06l-18-18zM22.5 17.69c0 1.336-1.616 2.005-2.56 1.06l-2.69-2.69V7.94l5.25-5.25v15zM15.75 7.5v5.068L7.682 4.5H13.5a2.25 2.25 0 012.25 2.25v.75zM1.5 16.5V7.682l9.068 9.068H4.5A3 3 0 011.5 16.5z" />
        </svg>
      </button>
      <span class="tooltip">{{ videoEnabled ? 'Turn off camera' : 'Turn on camera' }}</span>
    </div>

    <!-- Camera Switch (only if multiple cameras and not screen sharing) -->
    <div v-if="hasMultipleCameras && !isSharingScreen" class="group relative">
      <button @click="$emit('switch-camera')" class="btn-control btn-control-active">
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182M21.015 4.356v4.992" />
        </svg>
      </button>
      <span class="tooltip">Switch camera</span>
    </div>

    <!-- Screen Share -->
    <div class="group relative">
      <button
        @click="$emit('toggle-screen-share')"
        :class="isSharingScreen ? 'btn-control-accent' : 'btn-control-active'"
        class="btn-control"
      >
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M9 17.25v1.007a3 3 0 01-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0115 18.257V17.25m6-12V15a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 15V5.25m18 0A2.25 2.25 0 0018.75 3H5.25A2.25 2.25 0 003 5.25m18 0V12a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 12V5.25" />
        </svg>
        <!-- Active indicator dot -->
        <span v-if="isSharingScreen" class="absolute top-1 right-1 w-2 h-2 rounded-full bg-success animate-pulse"></span>
      </button>
      <span class="tooltip">{{ isSharingScreen ? 'Stop sharing' : 'Share screen' }}</span>
    </div>

    <!-- Record -->
    <div class="group relative">
      <button
        @click="$emit('toggle-recording')"
        :class="isRecording ? 'btn-control-muted' : 'btn-control-active'"
        class="btn-control"
      >
        <!-- Recording Active: filled red circle -->
        <svg v-if="isRecording" class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
          <circle cx="12" cy="12" r="8" class="text-danger animate-pulse-soft" />
        </svg>
        <!-- Idle: outlined circle -->
        <svg v-else class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="4" fill="currentColor" />
        </svg>
      </button>
      <span class="tooltip">{{ isRecording ? `Stop (${recordingTime})` : 'Record' }}</span>
    </div>

    <!-- Recording Timer Pill (shown when recording) -->
    <div v-if="isRecording"
         class="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-danger/20 border border-danger/30">
      <span class="w-2 h-2 rounded-full bg-danger animate-pulse"></span>
      <span class="text-danger text-xs font-mono font-medium">{{ recordingTime }}</span>
    </div>

    <!-- Chat -->
    <div class="group relative">
      <button
        @click="$emit('toggle-chat')"
        :class="showChat ? 'btn-control-accent' : 'btn-control-active'"
        class="btn-control"
      >
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
          <path fill-rule="evenodd" d="M4.804 21.644A6.707 6.707 0 006 21.75a6.721 6.721 0 003.583-1.029c.774.182 1.584.279 2.417.279 5.322 0 9.75-3.97 9.75-9 0-5.03-4.428-9-9.75-9s-9.75 3.97-9.75 9c0 2.09.768 4.04 2.082 5.558a8.997 8.997 0 01-1.085 2.307.75.75 0 00.557 1.129c.643.11 1.31.167 1.988.167z" clip-rule="evenodd" />
        </svg>
      </button>
      <span class="tooltip">Chat</span>
    </div>

    <!-- Whiteboard -->
    <div class="group relative">
      <button
        @click="$emit('toggle-whiteboard')"
        :class="showWhiteboard ? 'btn-control-accent' : 'btn-control-active'"
        class="btn-control"
      >
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
        </svg>
      </button>
      <span class="tooltip">Whiteboard</span>
    </div>

    <!-- Participants (Mobile) -->
    <div class="md:hidden group relative">
      <button @click="$emit('toggle-participants')" class="btn-control btn-control-active">
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M8.25 6.75a3.75 3.75 0 117.5 0 3.75 3.75 0 01-7.5 0zM15.75 9.75a3 3 0 116 0 3 3 0 01-6 0zM2.25 9.75a3 3 0 116 0 3 3 0 01-6 0zM6.31 15.117A6.745 6.745 0 0112 12a6.745 6.745 0 016.709 7.498.75.75 0 01-.372.568A12.696 12.696 0 0112 21.75c-2.305 0-4.47-.612-6.337-1.684a.75.75 0 01-.372-.568 6.787 6.787 0 011.019-4.381z" />
          <path d="M5.082 14.254a8.287 8.287 0 00-1.308 5.135 9.687 9.687 0 01-1.764-.44l-.115-.04a.563.563 0 01-.373-.487l-.01-.121a3.75 3.75 0 013.57-4.047zM20.226 19.389a8.287 8.287 0 00-1.308-5.135 3.75 3.75 0 013.57 4.047l-.01.121a.563.563 0 01-.373.486l-.115.04c-.567.2-1.156.349-1.764.441z" />
        </svg>
      </button>
      <span class="tooltip">Participants</span>
    </div>

    <!-- Hang Up -->
    <div class="group relative">
      <button @click="$emit('hang-up')" class="btn-control btn-control-danger">
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
          <path fill-rule="evenodd" d="M1.5 4.5a3 3 0 013-3h1.372c.86 0 1.61.586 1.819 1.42l1.105 4.423a1.875 1.875 0 01-.694 1.955l-1.293.97c-.135.101-.164.249-.126.352a11.285 11.285 0 006.697 6.697c.103.038.25.009.352-.126l.97-1.293a1.875 1.875 0 011.955-.694l4.423 1.105c.834.209 1.42.959 1.42 1.82V19.5a3 3 0 01-3 3h-2.25C8.552 22.5 1.5 15.448 1.5 6.75V4.5z" clip-rule="evenodd" />
        </svg>
      </button>
      <span class="tooltip">Leave</span>
    </div>
  </div>
</template>

<script setup>
defineProps({
  audioEnabled: Boolean,
  videoEnabled: Boolean,
  hasMultipleCameras: Boolean,
  isSharingScreen: Boolean,
  isRecording: Boolean,
  recordingTime: { type: String, default: '00:00' },
  showChat: Boolean,
  showWhiteboard: Boolean,
})

defineEmits([
  'toggle-audio',
  'toggle-video',
  'switch-camera',
  'toggle-screen-share',
  'toggle-recording',
  'toggle-chat',
  'toggle-whiteboard',
  'toggle-participants',
  'hang-up',
])
</script>

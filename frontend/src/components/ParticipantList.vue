<template>
  <div class="flex-1 overflow-y-auto p-3 space-y-1">
    <div
      v-for="participant in roomStore.participants"
      :key="participant.userId"
      class="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-dark-700/30 transition-colors"
    >
      <!-- Avatar -->
      <div class="w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0"
           :class="participant.isHost ? 'gradient-accent text-white' : 'bg-dark-600 text-dark-200'">
        {{ participant.name.charAt(0).toUpperCase() }}
      </div>

      <!-- Name & Status -->
      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-1.5">
          <span class="text-sm text-white truncate">{{ participant.name }}</span>
          <span v-if="participant.userId === roomStore.userId" class="text-[10px] text-dark-400">(You)</span>
          <span v-if="participant.isHost" class="text-[10px] px-1.5 py-0.5 rounded bg-accent/20 text-accent-light font-medium">Host</span>
        </div>
        <div class="flex items-center gap-2 mt-0.5">
          <div class="flex items-center gap-0.5">
            <svg :class="participant.audioEnabled ? 'text-success' : 'text-danger'" class="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8.25 4.5a3.75 3.75 0 117.5 0v8.25a3.75 3.75 0 11-7.5 0V4.5z" />
            </svg>
          </div>
          <div class="flex items-center gap-0.5">
            <svg :class="participant.videoEnabled ? 'text-success' : 'text-danger'" class="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
              <path d="M4.5 4.5a3 3 0 00-3 3v9a3 3 0 003 3h9a3 3 0 003-3v-9a3 3 0 00-3-3h-9z" />
            </svg>
          </div>
        </div>
      </div>

      <!-- Admin Controls -->
      <div v-if="roomStore.isHost && participant.userId !== roomStore.userId" class="flex gap-1 flex-shrink-0">
        <button
          @click="roomStore.muteUser(participant.userId)"
          class="w-8 h-8 rounded-lg hover:bg-dark-600 flex items-center justify-center transition-colors"
          title="Mute"
        >
          <svg class="w-4 h-4 text-dark-300 hover:text-warning" viewBox="0 0 24 24" fill="currentColor">
            <path d="M3.53 2.47a.75.75 0 00-1.06 1.06l18 18a.75.75 0 101.06-1.06l-18-18zM12.75 1.5a.75.75 0 00-1.5 0v7.568l7.437 7.437A6.728 6.728 0 0019.5 12V9.75a.75.75 0 00-1.5 0V12a5.23 5.23 0 01-.588 2.412L12.75 9.75V1.5z" />
          </svg>
        </button>
        <button
          @click="roomStore.kickUser(participant.userId)"
          class="w-8 h-8 rounded-lg hover:bg-dark-600 flex items-center justify-center transition-colors"
          title="Remove"
        >
          <svg class="w-4 h-4 text-dark-300 hover:text-danger" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M22 10.5h-6m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 0110.374 21c-2.331 0-4.512-.645-6.374-1.766z" />
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRoomStore } from '@/stores/room'
const roomStore = useRoomStore()
</script>

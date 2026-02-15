<template>
  <div class="absolute top-2 right-2 md:top-4 md:right-4 z-30 w-72 md:w-80 animate-fade-in">
    <div class="glass rounded-xl shadow-xl overflow-hidden">
      <div class="px-4 py-3 border-b border-dark-600/50 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <div class="w-2 h-2 rounded-full bg-warning animate-pulse"></div>
          <h3 class="text-sm font-semibold text-white">Waiting Room</h3>
          <span class="text-xs text-dark-400">({{ roomStore.waitingUsers.length }})</span>
        </div>
      </div>

      <div class="max-h-60 overflow-y-auto">
        <div
          v-for="user in roomStore.waitingUsers"
          :key="user.userId"
          class="px-4 py-3 flex items-center justify-between border-b border-dark-700/30 last:border-0"
        >
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-accent text-sm font-semibold flex-shrink-0">
              {{ user.name.charAt(0).toUpperCase() }}
            </div>
            <span class="text-sm text-white truncate">{{ user.name }}</span>
          </div>
          <div class="flex gap-1.5 flex-shrink-0 ml-2">
            <button
              @click="roomStore.admitUser(user.userId)"
              class="px-3 py-1.5 rounded-lg bg-success/20 text-success text-xs font-medium
                     hover:bg-success/30 transition-colors active:scale-95"
            >
              Admit
            </button>
            <button
              @click="roomStore.rejectUser(user.userId)"
              class="px-3 py-1.5 rounded-lg bg-danger/20 text-danger text-xs font-medium
                     hover:bg-danger/30 transition-colors active:scale-95"
            >
              Reject
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRoomStore } from '@/stores/room'
const roomStore = useRoomStore()
</script>

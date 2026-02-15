<template>
  <div class="flex flex-col flex-1 overflow-hidden">
    <!-- Messages -->
    <div ref="messagesContainer" class="flex-1 overflow-y-auto p-3 space-y-3">
      <div v-if="roomStore.chatMessages.length === 0" class="flex items-center justify-center h-full">
        <p class="text-dark-500 text-sm">No messages yet</p>
      </div>

      <div
        v-for="msg in roomStore.chatMessages"
        :key="msg.id"
        class="animate-fade-in"
      >
        <div
          :class="msg.userId === roomStore.userId
            ? 'ml-auto bg-accent/20 border-accent/20'
            : 'mr-auto bg-dark-700/50 border-dark-600/30'"
          class="max-w-[85%] rounded-2xl px-3.5 py-2.5 border"
        >
          <div class="flex items-center gap-2 mb-0.5">
            <span class="text-xs font-semibold"
                  :class="msg.userId === roomStore.userId ? 'text-accent-light' : 'text-dark-200'">
              {{ msg.userId === roomStore.userId ? 'You' : msg.name }}
            </span>
            <span class="text-[10px] text-dark-500">{{ formatTime(msg.timestamp) }}</span>
          </div>
          <p class="text-sm text-dark-100 break-words">{{ msg.message }}</p>
        </div>
      </div>
    </div>

    <!-- Input -->
    <div class="p-3 border-t border-dark-700/50">
      <div class="flex gap-2">
        <input
          v-model="newMessage"
          @keyup.enter="sendMessage"
          type="text"
          placeholder="Type a message..."
          class="flex-1 px-3.5 py-2.5 rounded-xl bg-dark-800/50 border border-dark-600/30
                 text-white text-sm placeholder-dark-400 focus:outline-none focus:ring-1
                 focus:ring-accent/50 transition-all"
        />
        <button
          @click="sendMessage"
          :disabled="!newMessage.trim()"
          class="w-10 h-10 rounded-xl gradient-accent flex items-center justify-center
                 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity active:scale-95"
        >
          <svg class="w-4 h-4 text-white" viewBox="0 0 24 24" fill="currentColor">
            <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue'
import { useRoomStore } from '@/stores/room'

const roomStore = useRoomStore()
const newMessage = ref('')
const messagesContainer = ref(null)

function sendMessage() {
  if (!newMessage.value.trim()) return
  roomStore.sendChat(newMessage.value.trim())
  newMessage.value = ''
}

function formatTime(timestamp) {
  if (!timestamp) return ''
  const date = new Date(timestamp)
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

// Auto-scroll to bottom on new messages
watch(() => roomStore.chatMessages.length, async () => {
  await nextTick()
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
})
</script>

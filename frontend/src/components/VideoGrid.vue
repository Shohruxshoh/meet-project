<template>
  <div class="h-full p-2 md:p-3 overflow-y-auto">
    <div class="grid gap-2 md:gap-3 h-full" :class="gridClass">
      <!-- Local Video -->
      <VideoTile
        :stream="localStream"
        :name="roomStore.userName + ' (You)'"
        :audioEnabled="audioEnabled"
        :videoEnabled="videoEnabled"
        :isLocal="true"
        :isHost="roomStore.isHost"
        :isPresenting="roomStore.screenSharingUserId === roomStore.userId"
      />

      <!-- Remote Videos -->
      <VideoTile
        v-for="(stream, peerId) in webrtcStore.remoteStreams"
        :key="peerId"
        :stream="stream"
        :name="getParticipantName(peerId)"
        :audioEnabled="getParticipantAudio(peerId)"
        :videoEnabled="getParticipantVideo(peerId)"
        :isLocal="false"
        :isHost="peerId === roomStore.hostId"
        :isPresenting="roomStore.screenSharingUserId === peerId"
      />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoomStore } from '@/stores/room'
import { useWebrtcStore } from '@/stores/webrtc'
import VideoTile from './VideoTile.vue'

const props = defineProps({
  localStream: Object,
  audioEnabled: Boolean,
  videoEnabled: Boolean,
})

const roomStore = useRoomStore()
const webrtcStore = useWebrtcStore()

const totalStreams = computed(() => {
  return 1 + Object.keys(webrtcStore.remoteStreams).length
})

const gridClass = computed(() => {
  const count = totalStreams.value
  if (count === 1) return 'grid-cols-1'
  if (count === 2) return 'grid-cols-1 md:grid-cols-2'
  if (count <= 4) return 'grid-cols-2'
  if (count <= 6) return 'grid-cols-2 md:grid-cols-3'
  return 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
})

function getParticipantName(peerId) {
  const p = roomStore.participants.find(p => p.userId === peerId)
  return p ? p.name : 'Connecting...'
}

function getParticipantAudio(peerId) {
  const p = roomStore.participants.find(p => p.userId === peerId)
  return p ? p.audioEnabled : true
}

function getParticipantVideo(peerId) {
  const p = roomStore.participants.find(p => p.userId === peerId)
  return p ? p.videoEnabled : true
}
</script>

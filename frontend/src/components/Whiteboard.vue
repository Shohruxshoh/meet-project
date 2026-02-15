<template>
  <div class="absolute inset-0 z-20 flex flex-col bg-dark-900/95 animate-fade-in">
    <!-- Toolbar -->
    <div class="flex items-center justify-between px-3 py-2 glass-light">
      <div class="flex items-center gap-2">
        <h3 class="text-sm font-semibold text-white">Whiteboard</h3>
      </div>

      <div class="flex items-center gap-2">
        <!-- Color Picker -->
        <div class="flex gap-1">
          <button
            v-for="c in colors"
            :key="c"
            @click="currentColor = c"
            :class="currentColor === c ? 'ring-2 ring-white ring-offset-1 ring-offset-dark-900' : ''"
            :style="{ backgroundColor: c }"
            class="w-6 h-6 rounded-full transition-all"
          ></button>
        </div>

        <!-- Brush Size -->
        <input
          v-model="brushSize"
          type="range"
          min="1"
          max="20"
          class="w-16 md:w-24 accent-accent"
        />

        <!-- Clear -->
        <button @click="clearCanvas" class="px-3 py-1.5 rounded-lg bg-dark-700 text-dark-200 text-xs font-medium hover:bg-dark-600">
          Clear
        </button>

        <!-- Close -->
        <button @click="$emit('close')" class="w-8 h-8 rounded-full hover:bg-dark-700 flex items-center justify-center">
          <svg class="w-5 h-5 text-dark-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>

    <!-- Canvas -->
    <div class="flex-1 relative overflow-hidden">
      <canvas
        ref="canvasEl"
        class="whiteboard-canvas w-full h-full bg-white"
        @mousedown="startDraw"
        @mousemove="draw"
        @mouseup="endDraw"
        @mouseleave="endDraw"
        @touchstart.prevent="startDrawTouch"
        @touchmove.prevent="drawTouch"
        @touchend.prevent="endDraw"
      ></canvas>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, defineExpose } from 'vue'
import { useRoomStore } from '@/stores/room'

const emit = defineEmits(['close'])
const roomStore = useRoomStore()

const canvasEl = ref(null)
const ctx = ref(null)
const isDrawing = ref(false)
const lastX = ref(0)
const lastY = ref(0)
const currentColor = ref('#000000')
const brushSize = ref(3)

const colors = ['#000000', '#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#8b5cf6', '#ec4899', '#ffffff']

// ── Canvas Setup ──────────────────────────────────
onMounted(() => {
  setupCanvas()
  window.addEventListener('resize', setupCanvas)
})

// Expose remote whiteboard handler so parent can call it
defineExpose({ handleRemoteWhiteboard })

onUnmounted(() => {
  window.removeEventListener('resize', setupCanvas)
})

function setupCanvas() {
  if (!canvasEl.value) return
  const canvas = canvasEl.value
  const rect = canvas.getBoundingClientRect()
  canvas.width = rect.width
  canvas.height = rect.height
  ctx.value = canvas.getContext('2d')
  ctx.value.lineCap = 'round'
  ctx.value.lineJoin = 'round'
}

// ── Mouse Drawing ─────────────────────────────────
function startDraw(e) {
  isDrawing.value = true
  const rect = canvasEl.value.getBoundingClientRect()
  lastX.value = e.clientX - rect.left
  lastY.value = e.clientY - rect.top
}

function draw(e) {
  if (!isDrawing.value) return
  const rect = canvasEl.value.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top
  drawLine(lastX.value, lastY.value, x, y, currentColor.value, brushSize.value)

  // Broadcast to other participants
  roomStore.sendWhiteboard('draw', {
    x1: lastX.value / canvasEl.value.width,
    y1: lastY.value / canvasEl.value.height,
    x2: x / canvasEl.value.width,
    y2: y / canvasEl.value.height,
    color: currentColor.value,
    size: brushSize.value,
  })

  lastX.value = x
  lastY.value = y
}

function endDraw() {
  isDrawing.value = false
}

// ── Touch Drawing ─────────────────────────────────
function startDrawTouch(e) {
  const touch = e.touches[0]
  const rect = canvasEl.value.getBoundingClientRect()
  isDrawing.value = true
  lastX.value = touch.clientX - rect.left
  lastY.value = touch.clientY - rect.top
}

function drawTouch(e) {
  if (!isDrawing.value) return
  const touch = e.touches[0]
  const rect = canvasEl.value.getBoundingClientRect()
  const x = touch.clientX - rect.left
  const y = touch.clientY - rect.top
  drawLine(lastX.value, lastY.value, x, y, currentColor.value, brushSize.value)

  roomStore.sendWhiteboard('draw', {
    x1: lastX.value / canvasEl.value.width,
    y1: lastY.value / canvasEl.value.height,
    x2: x / canvasEl.value.width,
    y2: y / canvasEl.value.height,
    color: currentColor.value,
    size: brushSize.value,
  })

  lastX.value = x
  lastY.value = y
}

// ── Drawing Core ──────────────────────────────────
function drawLine(x1, y1, x2, y2, color, size) {
  if (!ctx.value) return
  ctx.value.strokeStyle = color
  ctx.value.lineWidth = size
  ctx.value.beginPath()
  ctx.value.moveTo(x1, y1)
  ctx.value.lineTo(x2, y2)
  ctx.value.stroke()
}

function clearCanvas() {
  if (!ctx.value || !canvasEl.value) return
  ctx.value.clearRect(0, 0, canvasEl.value.width, canvasEl.value.height)
  roomStore.sendWhiteboard('clear', {})
}

// ── Remote Events ─────────────────────────────────
function handleRemoteWhiteboard(data) {
  if (data.action === 'draw' && data.data) {
    const d = data.data
    drawLine(
      d.x1 * canvasEl.value.width,
      d.y1 * canvasEl.value.height,
      d.x2 * canvasEl.value.width,
      d.y2 * canvasEl.value.height,
      d.color,
      d.size,
    )
  } else if (data.action === 'clear') {
    if (ctx.value && canvasEl.value) {
      ctx.value.clearRect(0, 0, canvasEl.value.width, canvasEl.value.height)
    }
  }
}
</script>

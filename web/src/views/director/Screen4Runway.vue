<template>
  <div ref="rootRef" class="screen4-runway" :class="{ 'is-complete': phaseComplete, 'is-broadcast': broadcastActive, 'is-motion-paused': motionPaused }">
    <div class="runway-ambient" aria-hidden="true"></div>
    <div ref="scanlineRef" class="runway-scanline" aria-hidden="true"></div>

    <div class="runway-topbar">
      <div class="runway-legend" aria-label="跑道状态图例">
        <span class="legend-kicker" aria-hidden="true">状态</span>
        <span class="legend-item is-done"><i></i>已完成</span>
        <span class="legend-item is-running"><i></i>进行中</span>
        <span class="legend-item is-pending"><i></i>待执行</span>
      </div>

      <div v-if="broadcastActive" class="runway-broadcast" role="status" :aria-label="`大屏广播：${broadcastText}`">
        <div class="broadcast-viewport">
          <div :key="broadcastText" ref="broadcastTrackRef" class="broadcast-track" :style="broadcastTrackStyle">
            <span class="broadcast-text">
              <span class="broadcast-copy">{{ broadcastText }}<span class="broadcast-glow" aria-hidden="true">{{ broadcastText }}</span></span>
            </span>
          </div>
        </div>
      </div>

      <div class="deck-cell deck-summary runway-summary" :aria-label="`整体进度，${completedSteps}/${totalSteps} 步骤`">
        <span class="summary-kicker">
          <i></i>
          <span>整体进度</span>
        </span>
        <span class="summary-progress">
          <strong>{{ completedSteps }}</strong>
          <span>/ {{ totalSteps }} 步骤</span>
        </span>
      </div>
    </div>

    <svg
      class="runway-svg"
      :viewBox="`0 0 1040 ${layout.viewBoxHeight}`"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="当前阶段环节能量跑道"
    >
      <defs>
        <linearGradient id="s4-lane-base" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#163e61" stop-opacity=".52" />
          <stop offset=".5" stop-color="#2c78a5" stop-opacity=".9" />
          <stop offset="1" stop-color="#163e61" stop-opacity=".52" />
        </linearGradient>
        <linearGradient id="s4-lane-complete" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#0aaa69" />
          <stop offset=".5" stop-color="#24dc8d" />
          <stop offset="1" stop-color="#12bd76" />
        </linearGradient>
        <linearGradient id="s4-lane-active" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#ffb539" stop-opacity=".25" />
          <stop offset=".48" stop-color="#ffd273" />
          <stop offset="1" stop-color="#ff9f1a" stop-opacity=".2" />
        </linearGradient>
        <linearGradient id="s4-lane-progress" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#ffc55f" />
          <stop offset=".62" stop-color="#ffd273" />
          <stop offset="1" stop-color="#ffe9ad" />
        </linearGradient>
        <radialGradient id="s4-node-lit-core" cx=".5" cy=".42" r=".62">
          <stop offset="0" stop-color="#e8fff5" />
          <stop offset=".42" stop-color="#54f0b2" />
          <stop offset="1" stop-color="#0fa06c" />
        </radialGradient>
        <radialGradient id="s4-milestone-core">
          <stop offset="0" stop-color="#f8ffff" />
          <stop offset=".35" stop-color="#61f5ff" />
          <stop offset="1" stop-color="#1277bd" />
        </radialGradient>
        <linearGradient id="s4-hub-arc" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#7ceaff" />
          <stop offset=".52" stop-color="#3fd0f7" />
          <stop offset="1" stop-color="#a4f6ff" />
        </linearGradient>
        <linearGradient id="s4-hub-arc-complete" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#2af0aa" />
          <stop offset=".55" stop-color="#5df7bd" />
          <stop offset="1" stop-color="#8dffcf" />
        </linearGradient>
        <radialGradient id="s4-hub-plate" cx=".5" cy=".36" r=".68">
          <stop offset="0" stop-color="#0e3d63" />
          <stop offset=".58" stop-color="#062b47" />
          <stop offset="1" stop-color="#031724" />
        </radialGradient>
        <filter id="s4-soft-glow" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="s4-strong-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="9" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <pattern id="s4-runway-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#57d7ff" stroke-opacity=".08" stroke-width="1" />
        </pattern>
      </defs>

      <rect class="runway-grid" x="18" y="18" width="1004" :height="layout.viewBoxHeight - 36" rx="22" />
      <path class="runway-shadow" :d="layout.trackPath" />
      <path class="runway-rail-glow is-outer" :d="layout.trackPath" />
      <path class="runway-rail-glow is-mid" :d="layout.trackPath" />
      <path class="runway-rail-glow is-inner" :d="layout.trackPath" />
      <path class="runway-rail" :d="layout.trackPath" />
      <path class="runway-dashes" :d="layout.trackPath" />
      <path v-if="completedPath" class="runway-complete-glow is-outer" :d="completedPath" />
      <path v-if="completedPath" class="runway-complete-glow is-inner" :d="completedPath" />
      <path v-if="completedPath" ref="completePathRef" class="runway-complete-path" :d="completedPath" />
      <path v-if="completedPath" ref="completeCoreRef" class="runway-complete-core" :d="completedPath" />
      <path v-if="completedPath" class="runway-complete-flow" :d="completedPath" />
      <path v-if="activePath" class="runway-active-path" :d="activePath" />
      <g
        v-if="activeHop && activeHop.strokeLength > 0.5"
        :key="`${activeIndex}-glow`"
        class="runway-active-progress-glow"
        :style="{ strokeDasharray: `${activeHop.strokeLength} 99999` }"
      >
        <path class="is-outer" :d="activePath" />
        <path class="is-inner" :d="activePath" />
      </g>
      <path
        v-if="activeHop && activeHop.strokeLength > 0.5"
        :key="activeIndex"
        class="runway-active-progress"
        :d="activePath"
        :style="{ strokeDasharray: `${activeHop.strokeLength} 99999` }"
      />
      <path
        v-if="activeHop && activeHop.strokeLength > 0.5"
        :key="`${activeIndex}-core`"
        class="runway-active-progress-core"
        :d="activePath"
        :style="{ strokeDasharray: `${activeHop.strokeLength} 99999` }"
      />
      <g
        v-if="activeHop && activeHop.strokeLength > 0.5"
        class="runway-progress-head-anchor"
        :style="{ transform: `translate(${activeHop.cursor.x}px, ${activeHop.cursor.y}px)` }"
        aria-hidden="true"
      >
        <g class="runway-progress-head">
          <circle class="progress-head-halo" r="11" />
          <circle class="progress-head-core" r="4.5" />
        </g>
      </g>

      <g
        v-for="indicator in turnIndicators"
        :key="`turn-${indicator.row}`"
        class="turn-indicator"
        :class="{ 'is-energized': indicator.energized }"
        :transform="`translate(${indicator.x} ${indicator.y})`"
        aria-hidden="true"
      >
        <circle class="turn-pulse" r="18" />
        <circle class="turn-pulse is-late" r="18" />
        <g class="turn-comet">
          <path class="turn-comet-tail" d="M -27 0 A 27 27 0 1 1 27 0 A 27 27 0 1 1 -27 0" />
          <path class="turn-comet-halo" d="M -27 0 A 27 27 0 1 1 27 0 A 27 27 0 1 1 -27 0" />
          <path class="turn-comet-leader" d="M -27 0 A 27 27 0 1 1 27 0 A 27 27 0 1 1 -27 0" />
        </g>
        <circle class="turn-guide" r="24" />
        <circle class="turn-disc" r="18" />
        <circle class="turn-core-glow" r="13" />
        <g class="turn-chevron is-a">
          <path class="turn-indicator-halo" d="M -7 -9 L 0 -2 L 7 -9" />
          <path class="turn-indicator-arrow" d="M -7 -9 L 0 -2 L 7 -9" />
        </g>
        <g class="turn-chevron is-b">
          <path class="turn-indicator-halo" d="M -7 1 L 0 8 L 7 1" />
          <path class="turn-indicator-arrow" d="M -7 1 L 0 8 L 7 1" />
        </g>
      </g>

      <g
        v-for="item in nodeItems"
        :key="item.key"
        :class="item.className"
        :transform="`translate(${item.point.x} ${item.point.y})`"
      >
        <title>{{ item.node.name }}</title>
        <circle class="node-orbit node-orbit-outer" r="38" />
        <circle class="node-orbit node-orbit-inner" r="29" />
        <circle class="node-halo-glow is-outer" r="25" />
        <circle class="node-halo-glow is-inner" r="25" />
        <circle class="node-halo" r="25" />
        <circle class="node-core" r="17" />
        <path v-if="item.isCompleted" class="node-check" d="M -7 0 L -2 6 L 9 -7" />
        <path v-else-if="item.node.status === 'issue'" class="node-issue-mark" d="M 0 -8 L 0 3 M 0 9 L 0 10" />
        <g v-else-if="item.node.status === 'running'" class="node-energy" aria-hidden="true">
          <rect v-for="bar in 3" :key="bar" :x="-10 + (bar - 1) * 8" :y="3 - bar * 4" width="5" :height="bar * 5" rx="2" />
        </g>
        <g class="runway-node-label" :transform="`translate(0 ${item.labelLines.length > 1 ? -66 : -51})`">
          <text class="runway-node-name" y="0">
            <tspan
              v-for="(line, lineIndex) in item.labelLines"
              :key="line"
              x="0"
              :dy="lineIndex === 0 ? 0 : 19"
            >{{ line }}</tspan>
          </text>
          <path
            class="runway-node-label-rule"
            :d="item.labelLines.length > 1 ? 'M -24 27 L 24 27' : 'M -24 10 L 24 10'"
          />
        </g>
        <g class="runway-node-count" transform="translate(0 54)">
          <rect x="-39" y="-14" width="78" height="28" rx="14" />
          <text y="6">{{ item.node.completed }}<tspan class="count-divider">/</tspan>{{ item.node.total }}</text>
        </g>
      </g>

      <g
        class="runway-milestone"
        :class="phaseComplete ? 'is-completed' : 'is-pending'"
        :transform="`translate(${milestonePoint.x} ${milestonePoint.y})`"
        role="progressbar"
        aria-valuemin="0"
        aria-valuemax="100"
        :aria-valuenow="phaseProgressPercent"
        :aria-label="`当前阶段进度 ${phaseProgressPercent}%`"
      >
        <g class="milestone-dial" :class="{ 'is-absorbing': dialAbsorbing }">
          <circle class="milestone-scan" r="64" />
          <g class="milestone-ticks" aria-hidden="true">
            <line
              v-for="tick in milestoneTicks"
              :key="`milestone-tick-${tick.angle}`"
              :class="{ 'is-major': tick.major }"
              :transform="`rotate(${tick.angle})`"
              x1="0"
              :y1="tick.major ? -52 : -54.5"
              x2="0"
              :y2="tick.major ? -61 : -58"
            />
          </g>
          <circle class="milestone-track" r="46" />
          <circle
            class="milestone-progress-glow is-outer"
            r="46"
            :style="{ strokeDasharray: `${milestoneArcLength} ${MILESTONE_CIRCUMFERENCE}` }"
          />
          <circle
            class="milestone-progress-glow is-inner"
            r="46"
            :style="{ strokeDasharray: `${milestoneArcLength} ${MILESTONE_CIRCUMFERENCE}` }"
          />
          <circle
            class="milestone-progress"
            r="46"
            :style="{ strokeDasharray: `${milestoneArcLength} ${MILESTONE_CIRCUMFERENCE}` }"
          />
          <circle class="milestone-plate" r="36" />
          <circle class="milestone-plate-edge" r="30" />
          <circle
            class="milestone-spark"
            cy="-46"
            r="4"
            :style="{ transform: `rotate(${phaseProgressPercent * 3.6}deg)` }"
          />
          <text class="milestone-value" y="12"><tspan>{{ phaseProgressPercent }}</tspan><tspan class="milestone-value-unit" dy="6">%</tspan></text>
        </g>
        <path class="milestone-title-rule" d="M -88 77 L -62 77 M 62 77 L 88 77" />
        <text class="milestone-title" y="82">里程碑</text>
        <text v-if="phaseComplete" class="milestone-status" y="104">阶段达成</text>
      </g>

      <g
        v-if="activeHop && activeHop.strokeLength > 0.5"
        class="runway-baton-anchor"
        :style="{ transform: `translate(${activeHop.cursor.x}px, ${activeHop.cursor.y}px) rotate(${activeHop.angle}deg)` }"
        aria-hidden="true"
      >
        <g class="runway-baton">
          <path class="baton-beam" d="M -42 0 L -14 0" />
          <circle class="baton-tail" cx="-40" cy="0" r="3.5" />
          <path class="baton-body" d="M -30 -7 L -9 -7 L 0 0 L -9 7 L -30 7 Z" />
          <circle class="baton-spark" cx="0" cy="0" r="4.5" />
        </g>
      </g>
    </svg>

    <div class="runway-deck" aria-label="跑道信息栏">
      <div class="deck-cell deck-ticker" aria-label="当前环节任务列表">
        <div class="ticker-head">
          <span class="ticker-node">
            <i></i>
            <span>任务详情</span>
          </span>
          <span class="ticker-count" :aria-label="runningSteps.length ? `当前环节已完成 ${tickerDoneCount} 项，共 ${runningSteps.length} 项` : '暂无当前运行环节'" title="当前环节已完成 / 总任务数">
            <em>已完成</em>
            <strong>{{ runningSteps.length ? tickerDoneCount : '—' }}</strong>
            <span class="ticker-count-divider">/</span>
            <span class="ticker-count-total">{{ runningSteps.length || '—' }}</span>
          </span>
        </div>
        <div v-if="visibleSteps.length" ref="tickerViewportRef" class="ticker-viewport">
          <div class="ticker-track">
            <div class="ticker-sequence">
              <span
                v-for="(step, index) in displayedSteps"
                :key="step.id"
                class="ticker-chip"
                :class="`is-${step.status}`"
                :data-step-id="step.id"
                :title="step.name"
              >
                <i class="chip-dot" aria-hidden="true"></i>
                <span class="chip-body">
                  <span class="chip-head">
                    <span class="chip-name">{{ truncateScreen4RunwayText(step.name, 25) }}</span>
                    <span class="chip-index" aria-hidden="true">{{ formatTickerChipIndex(index) }}</span>
                  </span>
                  <span class="chip-meta">
                    <span class="chip-operator" :class="{ 'is-unassigned': !step.operator?.trim() }" :title="`操作人：${tickerOperatorText(step)}`">
                      <span class="chip-operator-name">{{ tickerOperatorText(step) }}</span>
                    </span>
                    <span class="chip-tag">{{ tickerStatusText(step.status) }}</span>
                  </span>
                </span>
              </span>
              <span
                v-if="tickerHiddenCount"
                class="ticker-more"
                :title="tickerHiddenTitle"
                :aria-label="`另有 ${tickerHiddenCount} 项待处理任务`"
              >
                <i aria-hidden="true">•••</i>
                <span>另有</span>
                <strong>{{ tickerHiddenCount }}</strong>
                <span>项</span>
              </span>
            </div>
          </div>
        </div>
        <div v-else-if="allTasksCompleted" class="ticker-complete" aria-hidden="true">
          <i></i>
          <span>当前环节所有任务已完成</span>
        </div>
        <div v-else class="ticker-standby" aria-hidden="true"></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import {
  buildScreen4RunwayLayout,
  getScreen4PhaseStepProgress,
  getScreen4RunwayCompletedPathEnd,
  getScreen4RunwayHopProgress,
  getScreen4RunwayPath,
  getScreen4TickerVisibleLimit,
  isScreen4RunwayNodeCompleted,
  splitScreen4RunwayName,
  truncateScreen4RunwayText,
  type Screen4RunwayNode,
  type Screen4RunwayPoint,
} from './screen4Runway'

interface Screen4RunwayStep {
  id: string
  name: string
  status: string
  operator?: string
}

const props = defineProps<{
  phaseStatus: string
  nodes: Screen4RunwayNode[]
  completedSteps: number
  totalSteps: number
  runningSteps?: Screen4RunwayStep[]
  // 任务卡飞抵终点百分环旁的停靠展示时长（毫秒）；结束后俯冲入环并推进完成数
  flyerParkMs?: number
  // 大屏广播：控制台实时开关与编辑播报内容
  broadcast?: { enabled?: boolean; content?: string }
}>()

const rootRef = ref<HTMLElement | null>(null)
const tickerViewportRef = ref<HTMLElement | null>(null)
const tickerVisibleLimit = ref(1)
let tickerResizeObserver: ResizeObserver | null = null
const motionPaused = ref(typeof document !== 'undefined' && document.hidden)
function syncMotionVisibility() { motionPaused.value = document.hidden }
onMounted(() => {
  syncMotionVisibility()
  document.addEventListener('visibilitychange', syncMotionVisibility)
  tickerResizeObserver = new ResizeObserver(updateTickerVisibleLimit)
  nextTick(syncTickerViewportObserver)
})

const layout = computed(() => buildScreen4RunwayLayout(props.nodes.length))
const sourcePhaseProgress = computed(() => getScreen4PhaseStepProgress(props.nodes))
const displayedPhaseCompleted = ref(sourcePhaseProgress.value.completed)
let pendingCompletionAnimations = 0
const phaseProgressPercent = computed(() => {
  const total = sourcePhaseProgress.value.total
  return total ? Math.round((Math.min(displayedPhaseCompleted.value, total) / total) * 100) : 0
})

watch(sourcePhaseProgress, (next, previous) => {
  if (next.total !== previous.total || next.completed < previous.completed) {
    pendingCompletionAnimations = 0
    displayedPhaseCompleted.value = next.completed
    return
  }
  if (pendingCompletionAnimations === 0) displayedPhaseCompleted.value = next.completed
})

watch(() => props.nodes.map(node => node.id).join('|'), () => {
  pendingCompletionAnimations = 0
  displayedPhaseCompleted.value = sourcePhaseProgress.value.completed
})
const phaseComplete = computed(() => {
  const normalizedStatus = props.phaseStatus.toLowerCase()
  return normalizedStatus === 'completed'
    || normalizedStatus === 'done'
    || (props.nodes.length > 0 && props.nodes.every(isScreen4RunwayNodeCompleted))
})

const completedPathEnd = computed(() => getScreen4RunwayCompletedPathEnd(props.nodes))
const completedPath = computed(() => {
  const end = completedPathEnd.value
  return end !== null && end > 0
    ? getScreen4RunwayPath(layout.value.points, 0, end)
    : ''
})

// 完成段描入：同一推进序列新增一段时只描入增量（旧段保持原位），首现/换阶段整段从起点描入。
const completePathRef = ref<SVGPathElement | null>(null)
const completeCoreRef = ref<SVGPathElement | null>(null)
let prevCompletedEnd: number | null = null
let prevCompletedLength = 0

watch(completedPath, () => {
  // 灯芯与导轨共用同一条路径，描入动画必须逐帧同步。
  const elements = [completePathRef.value, completeCoreRef.value]
    .concat(Array.from(rootRef.value?.querySelectorAll<SVGPathElement>('.runway-complete-glow') ?? []))
    .filter((el): el is SVGPathElement => Boolean(el))
  if (!elements.length) {
    prevCompletedEnd = null
    prevCompletedLength = 0
    return
  }
  const end = completedPathEnd.value
  const total = elements[0].getTotalLength()
  const isExtension = prevCompletedEnd !== null && end === prevCompletedEnd + 1 && total > prevCompletedLength
  const startOffset = isExtension ? total - prevCompletedLength : total
  prevCompletedEnd = end
  prevCompletedLength = total
  if (total <= 0) return
  elements.forEach((el) => {
    el.style.transition = 'none'
    el.style.strokeDasharray = `${total} ${total}`
    el.style.strokeDashoffset = `${startOffset}`
  })
  // 强制回流后再恢复过渡，令描入段平滑推进到位。
  elements.forEach((el) => {
    el.getBoundingClientRect()
    el.style.transition = ''
    el.style.strokeDashoffset = '0'
  })
}, { flush: 'post' })

const activeIndex = computed(() => props.nodes.findIndex(node => (
  !isScreen4RunwayNodeCompleted(node)
  && (node.status === 'running' || node.completed > 0)
)))
const activePath = computed(() => {
  if (activeIndex.value < 0 || activeIndex.value >= layout.value.points.length - 1) return ''
  return getScreen4RunwayPath(layout.value.points, activeIndex.value, activeIndex.value + 1)
})

const activeNode = computed(() => (activeIndex.value >= 0 ? props.nodes[activeIndex.value] ?? null : null))
const activeRatio = computed(() => {
  const node = activeNode.value
  if (!node || node.total <= 0) return 0
  return Math.min(1, Math.max(0, node.completed / node.total))
})
const activeHop = computed(() => {
  if (activeIndex.value < 0 || activeIndex.value >= layout.value.points.length - 1) return null
  // 环节间跑道按当前运行环节的步骤完成比例推进。
  return getScreen4RunwayHopProgress(layout.value.points, activeIndex.value, activeIndex.value + 1, activeRatio.value)
})

// 终点仪表盘：进度环半径与周长，弧长按阶段步骤比例推进。
const MILESTONE_RING_RADIUS = 46
const MILESTONE_CIRCUMFERENCE = 2 * Math.PI * MILESTONE_RING_RADIUS
// 每 6° 一格刻度，每 30° 一个主刻度。
const milestoneTicks = Array.from({ length: 60 }, (_, index) => ({
  angle: index * 6,
  major: index % 5 === 0,
}))

const milestonePoint = computed<Screen4RunwayPoint>(() => (
  layout.value.points[props.nodes.length] ?? layout.value.points[layout.value.points.length - 1]
))
const milestoneArcLength = computed(() => (
  MILESTONE_CIRCUMFERENCE * Math.min(1, Math.max(0, phaseProgressPercent.value / 100))
))

const nodeItems = computed(() => props.nodes.map((node, index) => ({
  key: node.id,
  node,
  point: layout.value.points[index],
  labelLines: splitScreen4RunwayName(node.name),
  isCompleted: isScreen4RunwayNodeCompleted(node),
  className: [
    'runway-node',
    isScreen4RunwayNodeCompleted(node) ? 'is-completed' : '',
    index === activeIndex.value ? 'is-running' : '',
    node.status === 'issue' ? 'is-issue' : '',
    node.status === 'pending' && index !== activeIndex.value ? 'is-pending' : '',
  ],
})))

const turnIndicators = computed(() => layout.value.points.flatMap((point, index, points) => {
  const nextPoint = points[index + 1]
  if (!nextPoint || nextPoint.row === point.row) return []

  // 完成段已越过该折返点（路径覆盖到 index+1）时，折返点随之导通。
  const end = completedPathEnd.value
  return [{
    row: point.row,
    x: point.direction === 'right' ? 998 : 42,
    y: (point.y + nextPoint.y) / 2,
    energized: end !== null && end >= index + 1,
  }]
}))

// ===== 底部任务传送带 =====

const runningSteps = computed<Screen4RunwayStep[]>(() => props.runningSteps ?? [])
const tickerDoneCount = computed(() => runningSteps.value.filter(step => isAbsorbedStatus(step.status)).length)

const tickerStatusPriority: Record<string, number> = {
  running: 0,
  issue: 1,
  pending: 2,
}

// 静态任务队列：执行中优先，异常其次，待执行任务保持原业务顺序紧随其后。
const visibleSteps = computed(() => runningSteps.value
  .filter(step => !isAbsorbedStatus(step.status))
  .sort((left, right) => (
    (tickerStatusPriority[left.status] ?? 3) - (tickerStatusPriority[right.status] ?? 3)
  )))
const displayedSteps = computed(() => visibleSteps.value.slice(0, tickerVisibleLimit.value))
const tickerHiddenCount = computed(() => Math.max(0, visibleSteps.value.length - displayedSteps.value.length))
const tickerHiddenTitle = computed(() => visibleSteps.value
  .slice(tickerVisibleLimit.value)
  .map(step => step.name)
  .join('、'))

function updateTickerVisibleLimit() {
  tickerVisibleLimit.value = getScreen4TickerVisibleLimit(
    tickerViewportRef.value?.clientWidth ?? 0,
    visibleSteps.value,
  )
}

function syncTickerViewportObserver() {
  tickerResizeObserver?.disconnect()
  updateTickerVisibleLimit()
  if (tickerViewportRef.value) tickerResizeObserver?.observe(tickerViewportRef.value)
}

// 卡片宽度取决于任务名与操作人：内容变化（含数量增减）都要重新测算装填。
const tickerSizeKey = computed(() => visibleSteps.value
  .map(step => `${step.name}·${step.operator ?? ''}`)
  .join('|'))

watch(tickerSizeKey, () => nextTick(syncTickerViewportObserver), { flush: 'post' })

// 当前环节任务收束判定：
// 1. 运行环节的任务全部完成（收束瞬间）；
// 2. 无运行环节但已有环节收束（环节推进间隙 / 阶段末尾）——
//    环节状态切换后 runningSteps 会立即指向下一环节或清空，仅靠条件 1 宣告会一闪而过甚至不出现。
const allTasksCompleted = computed(() => {
  if (visibleSteps.value.length > 0) return false
  if (runningSteps.value.length > 0) return true
  return props.nodes.some(isScreen4RunwayNodeCompleted)
})

// ===== 大屏广播：控制台实时开关与编辑，不绑定演练阶段 =====

const broadcastText = computed(() => (props.broadcast?.content ?? '').trim())
const broadcastActive = computed(() => Boolean(props.broadcast?.enabled && broadcastText.value))

// 滚动速度恒定（约 70px/s）：文本整条自视口右缘外飘入，穿过视口后从左缘整条飘出再循环；
// 周期按"视口宽 + 文本宽"的全程换算。
const broadcastTrackRef = ref<HTMLElement | null>(null)
const broadcastDuration = ref(30)
const broadcastSteps = ref(0)
// 整像素步进：steps(N) 让每步恰好 1 个设备像素，位图只做整数平移不重采样，滚动中文字不发虚
// （与扫描线同一套无 GPU 约定）；未测得步数前沿用 CSS 的 linear 兜底。
const broadcastTrackStyle = computed(() => {
  const style: Record<string, string> = { animationDuration: `${broadcastDuration.value}s` }
  if (broadcastSteps.value > 0) style.animationTimingFunction = `steps(${broadcastSteps.value}, end)`
  return style
})

const BROADCAST_SPEED = 70
let broadcastFrameMs: number | null = null

// 步进节奏必须对齐刷新周期：若一步耗时与一帧不成整数比，每帧前进的像素数会在 1/2 之间周期性切换，
// 肉眼即"卡顿"。这里在 [帧间隔/4, 帧间隔×4] 内取最接近目标速度的步长，使每帧恰好前进整数个设备像素。
function alignedBroadcastTiming(travel: number, dpr: number, frameMs: number) {
  const steps = Math.max(1, Math.round(travel * dpr))
  const target = 1000 / (BROADCAST_SPEED * dpr)
  const candidates = [1, 2, 3, 4].map(k => frameMs / k).concat([2, 3, 4].map(m => frameMs * m))
  const stepMs = candidates.reduce((best, ms) =>
    Math.abs(Math.log(ms / target)) < Math.abs(Math.log(best / target)) ? ms : best
  )
  return { steps, durationMs: steps * stepMs }
}

// rAF 连续采样帧间隔（后台标签页不触发 rAF，400ms 后按 60Hz 兜底）。
// 窗口内无丢帧（最大间隔 ≤ 最小间隔 ×1.2）时取均值，最贴近真实刷新周期、步进不随时间漂移；
// 混入长帧时取中位数，既抵御离群值又不被丢帧拉高。
function measureBroadcastFrame(): Promise<number> {
  if (broadcastFrameMs) return Promise.resolve(broadcastFrameMs)
  return new Promise(resolve => {
    const gaps: number[] = []
    let last = 0
    const finish = () => {
      const sorted = [...gaps].sort((a, b) => a - b)
      const steady = sorted[sorted.length - 1] <= sorted[0] * 1.2
      const estimate = steady
        ? gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length
        : sorted[Math.floor(sorted.length / 2)]
      broadcastFrameMs = gaps.length >= 8 && estimate >= 6 && estimate <= 20 ? estimate : 1000 / 60
      resolve(broadcastFrameMs)
    }
    const timer = window.setTimeout(finish, 400)
    const tick = (now: number) => {
      if (last) gaps.push(now - last)
      last = now
      if (gaps.length >= 16) {
        window.clearTimeout(timer)
        finish()
        return
      }
      requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  })
}

watch([broadcastActive, broadcastText], async ([active]) => {
  if (!active) return
  const text = broadcastText.value
  const frameMs = await measureBroadcastFrame()
  if (broadcastText.value !== text) return
  await nextTick()
  const track = broadcastTrackRef.value
  const viewportWidth = track?.parentElement?.clientWidth ?? 0
  if (viewportWidth > 0) {
    const dpr = window.devicePixelRatio || 1
    const travel = viewportWidth + (track?.offsetWidth ?? 0)
    const { steps, durationMs } = alignedBroadcastTiming(travel, dpr, frameMs)
    broadcastDuration.value = durationMs / 1000
    // 起点对齐整设备像素，终点 = 起点 - steps/dpr：每步位移严格等于 1/dpr CSS px，全程无亚像素漂移。
    const from = Math.round(viewportWidth * dpr) / dpr
    broadcastSteps.value = steps
    track?.style.setProperty('--bc-from', `${from}px`)
    track?.style.setProperty('--bc-to', `${from - steps / dpr}px`)
  }
}, { immediate: true })

const tickerStatusLabels: Record<string, string> = {
  done: '已完成',
  skipped: '已跳过',
  running: '执行中',
  issue: '异常',
  pending: '待执行',
}

function tickerStatusText(status: string) {
  return tickerStatusLabels[status] ?? '待执行'
}

function isAbsorbedStatus(status: string) {
  return status === 'done' || status === 'skipped'
}

// 操作人行：只显示完整姓名；未配置操作人时明确标记为未指派。
function tickerOperatorText(step: Screen4RunwayStep) {
  return step.operator?.trim() || '未指派'
}

// 任务序号：两位数字的 HUD 铭牌编号，宽卡时锚定右上角平衡构图。
function formatTickerChipIndex(index: number) {
  return String(index + 1).padStart(2, '0')
}

// ===== 任务完成 → 飘入终点百分数环 =====

const dialAbsorbing = ref(false)
let dialAbsorbTimer: ReturnType<typeof setTimeout> | null = null

function prefersReducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

function playTaskCompletions(steps: Screen4RunwayStep[]) {
  const root = rootRef.value
  const dial = root?.querySelector('.milestone-dial')
  if (!root || !dial || motionPaused.value || prefersReducedMotion()) return
  const rootRect = root.getBoundingClientRect()
  const dialRect = dial.getBoundingClientRect()
  // 父组件在状态写入的同步时刻调用，卡片尚未从任务栏移除，可准确记录起飞位置。
  const launches = steps.flatMap(step => {
    const card = root.querySelector<HTMLElement>(`[data-step-id="${CSS.escape(step.id)}"]`)
    return card ? [{ step, card, from: card.getBoundingClientRect() }] : []
  })
  pendingCompletionAnimations += launches.length
  launches.forEach((launch, index) => {
    window.setTimeout(() => {
      if (motionPaused.value || rootRef.value !== root) return releasePendingMilestoneProgress()
      spawnAbsorbFlyer(root, launch.step, launch.card, launch.from, rootRect, dialRect)
    }, index * 190)
  })
}

function spawnAbsorbFlyer(
  root: HTMLElement,
  step: Screen4RunwayStep,
  card: HTMLElement,
  from: DOMRect,
  rootRect: DOMRect,
  dialRect: DOMRect,
) {
  // 停靠时长可经 flyerParkMs 配置：飞抵百分环旁先停留展示（呼吸 + 已完成横幅），再俯冲入环
  const parkMs = props.flyerParkMs ?? 2000
  const flyer = document.createElement('div')
  flyer.className = 'runway-flyer'

  const signal = document.createElement('span')
  signal.className = 'runway-flyer-signal'
  signal.textContent = '✓'
  const copy = document.createElement('span')
  copy.className = 'runway-flyer-copy'
  const title = document.createElement('strong')
  title.textContent = truncateScreen4RunwayText(step.name, 25)
  title.title = step.name
  const meta = document.createElement('small')
  meta.textContent = tickerOperatorText(step)
  copy.append(title, meta)
  const tag = document.createElement('span')
  tag.className = 'runway-flyer-tag'
  tag.textContent = '已完成'
  flyer.append(signal, copy, tag)
  root.appendChild(flyer)

  const startX = from.left + from.width / 2 - rootRect.left
  const startY = from.top + from.height / 2 - rootRect.top
  const hubX = dialRect.left + dialRect.width / 2 - rootRect.left
  const hubY = dialRect.top + dialRect.height / 2 - rootRect.top
  const showOnRight = hubX + 230 < rootRect.width
  const showX = hubX + (showOnRight ? 126 : -126)
  const showY = hubY
  const controlX = (startX + showX) / 2
  const controlY = Math.min(startY, showY) - 72
  const startTransform = `translate(${startX}px, ${startY}px) translate(-50%, -50%) scale(.96) rotate(-3deg)`
  flyer.style.transform = startTransform
  flyer.style.width = `${Math.min(228, Math.max(176, from.width))}px`

  card.animate([
    { opacity: 1, transform: 'translateY(0) scale(1)' },
    { opacity: 0, transform: 'translateY(5px) scale(.94)' },
  ], { duration: 280, easing: 'ease-in', fill: 'forwards' })

  const flightFrames: Keyframe[] = []
  for (let index = 0; index <= 20; index += 1) {
    const progress = index / 20
    const rest = 1 - progress
    const x = rest * rest * startX + 2 * rest * progress * controlX + progress * progress * showX
    const y = rest * rest * startY + 2 * rest * progress * controlY + progress * progress * showY
    flightFrames.push({
      transform: `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${.96 - progress * .14}) rotate(${-3 * rest}deg)`,
      offset: progress,
    })
  }
  const flight = flyer.animate(flightFrames, {
    duration: 760,
    easing: 'cubic-bezier(.12, .62, .24, 1)',
    fill: 'forwards',
  })
  // 复用已计算的轨迹，避免飞行期间反复读取布局；固定五颗尾光控制开销。
  const trails = Array.from({ length: 5 }, (_, index) => {
    const dot = document.createElement('i')
    dot.className = 'runway-fly-trail'
    dot.style.width = dot.style.height = `${5 - index * .5}px`
    root.appendChild(dot)
    const animation = dot.animate(flightFrames.map(frame => ({
      ...frame, opacity: .65 * (1 - Number(frame.offset)),
    })), { duration: 760, delay: (index + 1) * 35, easing: 'cubic-bezier(.12, .62, .24, 1)', fill: 'both' })
    animation.onfinish = () => dot.remove()
    return { dot, animation }
  })

  flight.onfinish = () => {
    flyer.classList.add('is-highlight')
    const done = spawnRunwayDoneBanner(root, step.name, showX, showY + 43)
    const parked = `translate(${showX}px, ${showY}px) translate(-50%, -50%) scale(.82)`
    flyer.animate([
      { transform: parked },
      { transform: `translate(${showX}px, ${showY}px) translate(-50%, -50%) scale(.87)`, offset: .5 },
      { transform: parked },
    ], { duration: parkMs, easing: 'ease-in-out', fill: 'forwards' })

    window.setTimeout(() => {
      done.animate([
        { opacity: 1, transform: 'translate(-50%, 0)' },
        { opacity: 0, transform: 'translate(-50%, -8px)' },
      ], { duration: 260, easing: 'ease-in', fill: 'forwards' }).onfinish = () => done.remove()
      flyer.animate([
        { transform: parked, opacity: 1 },
        { transform: `translate(${hubX}px, ${hubY}px) translate(-50%, -50%) scale(.12)`, opacity: .05 },
      ], { duration: 440, easing: 'cubic-bezier(.55, 0, .85, .4)', fill: 'forwards' }).onfinish = () => {
        flyer.remove()
        triggerRunwayAbsorption(root, hubX, hubY)
        commitMilestoneProgress()
        pulseMilestoneDial()
      }
    }, parkMs)
  }
  flight.oncancel = () => {
    trails.forEach(({ dot, animation }) => { animation.cancel(); dot.remove() })
    flyer.remove()
    releasePendingMilestoneProgress()
  }
}

function commitMilestoneProgress() {
  const target = sourcePhaseProgress.value.completed
  displayedPhaseCompleted.value = Math.min(target, displayedPhaseCompleted.value + 1)
  releasePendingMilestoneProgress()
}

function releasePendingMilestoneProgress() {
  pendingCompletionAnimations = Math.max(0, pendingCompletionAnimations - 1)
  if (pendingCompletionAnimations === 0) {
    displayedPhaseCompleted.value = sourcePhaseProgress.value.completed
  }
}

function spawnRunwayDoneBanner(root: HTMLElement, taskName: string, x: number, y: number) {
  const done = document.createElement('div')
  done.className = 'runway-fly-done'
  const icon = document.createElement('i')
  icon.textContent = '✓'
  const text = document.createElement('span')
  text.textContent = `「${truncateScreen4RunwayText(taskName, 25)}」已完成`
  text.title = taskName
  done.append(icon, text)
  done.style.left = `${x}px`
  done.style.top = `${y}px`
  root.appendChild(done)
  done.animate([
    { opacity: 0, transform: 'translate(-50%, -10px) scale(.9)' },
    { opacity: 1, transform: 'translate(-50%, 0) scale(1)' },
  ], { duration: 340, easing: 'cubic-bezier(.2, 1.4, .4, 1)', fill: 'forwards' })
  return done
}

function triggerRunwayAbsorption(root: HTMLElement, x: number, y: number) {
  for (const [index, size] of [250, 170].entries()) {
    const ring = document.createElement('i')
    ring.className = 'runway-hub-shockwave'
    ring.style.left = `${x}px`
    ring.style.top = `${y}px`
    ring.style.width = ring.style.height = `${size}px`
    root.appendChild(ring)
    ring.animate([
      { transform: `translate(-50%, -50%) scale(${34 / size})`, opacity: .9 },
      { transform: 'translate(-50%, -50%) scale(1)', opacity: 0 },
    ], { duration: 620 + index * 160, easing: 'cubic-bezier(.2, .8, .3, 1)' }).onfinish = () => ring.remove()
  }

  for (let index = 0; index < 14; index += 1) {
    const angle = index / 14 * Math.PI * 2 + Math.random() * .2
    const distance = 34 + Math.random() * 48
    const particle = document.createElement('i')
    particle.className = 'runway-burst-particle'
    particle.style.left = `${x}px`
    particle.style.top = `${y}px`
    root.appendChild(particle)
    particle.animate([
      { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(angle) * distance}px), calc(-50% + ${Math.sin(angle) * distance}px)) scale(.12)`, opacity: 0 },
    ], { duration: 520 + Math.random() * 220, easing: 'ease-out' }).onfinish = () => particle.remove()
  }
}

// ===== 扫描线：合成器动画 + 设备像素整数步进（无 GPU 机器防卡顿/微振） =====
// 旧方案由 rAF 逐帧写 transform：主线程被 SVG 虚线/播报等动画占用时帧回调迟到，光带随之忽快忽慢。
// 现改为 CSS transform 动画——由合成线程独立推进，主线程卡顿不影响扫描节奏。
// 时间函数取 steps(N)：每步恰好 1 个设备像素，位图仅做整数平移不重采样，同时消除百分比位移的亚像素微振。
// 步进节奏还须对齐刷新周期：周期固定 10s 时步长与帧间隔不成整数比，每帧位移会在 k/k-1 个设备像素间
// 周期性切换（60Hz 1x 机器约每 5 帧停顿一拍，125%/150% 缩放则 1,1,1,2 跳动），肉眼即"卡顿"。
// 故周期按实测帧间隔微调为 steps × frameMs / k（k = 每帧步数，取 1~4 中最接近 10s 基准速度者），
// 保证每帧恰好前进 k 个设备像素。速度因此只能取 k×刷新率/dpr 的离散值，周期会偏离 10s 基准
// （行程 ~770px、60Hz 时约 12.8s）——匀速优先于精确周期，这是刻意取舍。
const scanlineRef = ref<HTMLElement | null>(null)
let scanlineResizeObserver: ResizeObserver | null = null
const SCAN_PERIOD_MS = 10000

function alignedScanStepMs(steps: number, frameMs: number) {
  const ideal = (steps * frameMs) / SCAN_PERIOD_MS
  const k = [1, 2, 3, 4].reduce((best, n) =>
    Math.abs(Math.log(n / ideal)) < Math.abs(Math.log(best / ideal)) ? n : best)
  return frameMs / k
}

// 量取面板/光带高度并写入 CSS 变量：--scan-from/--scan-to 为起止位移（上缘外 → 下缘外），--scan-steps 为步数，
// 使 (to - from) × dpr / steps 恰为 1——动画每步下移 1 个设备像素；--scan-duration 为对齐帧间隔后的周期。
async function syncScanlineMetrics() {
  const panel = rootRef.value
  const beam = scanlineRef.value
  if (!panel || !beam) return
  const dpr = window.devicePixelRatio || 1
  const panelHeight = panel.getBoundingClientRect().height
  const beamHeight = beam.getBoundingClientRect().height
  const steps = Math.max(1, Math.round((panelHeight + beamHeight) * dpr))
  panel.style.setProperty('--scan-from', `${-beamHeight}px`)
  panel.style.setProperty('--scan-to', `${steps / dpr - beamHeight}px`)
  panel.style.setProperty('--scan-steps', String(steps))
  const frameMs = await measureBroadcastFrame()
  panel.style.setProperty('--scan-duration', `${(steps * alignedScanStepMs(steps, frameMs)) / 1000}s`)
}

onMounted(() => {
  if (prefersReducedMotion()) return
  syncScanlineMetrics()
  // 跨不同 DPR 的屏幕拖动窗口时元素尺寸可能不变，补监听 resize 以重新对齐设备像素。
  window.addEventListener('resize', syncScanlineMetrics)
  if (typeof ResizeObserver !== 'undefined' && rootRef.value) {
    scanlineResizeObserver = new ResizeObserver(syncScanlineMetrics)
    scanlineResizeObserver.observe(rootRef.value)
  }
})

onUnmounted(() => {
  window.removeEventListener('resize', syncScanlineMetrics)
  scanlineResizeObserver?.disconnect()
  scanlineResizeObserver = null
})

defineExpose({ playTaskCompletions })

// 环体吸收脉冲：缩放 + 辉光闪烁，与进度弧推进同步。
function pulseMilestoneDial() {
  dialAbsorbing.value = false
  if (dialAbsorbTimer) clearTimeout(dialAbsorbTimer)
  requestAnimationFrame(() => {
    dialAbsorbing.value = true
  })
  dialAbsorbTimer = setTimeout(() => {
    dialAbsorbing.value = false
  }, 700)
}

onUnmounted(() => {
  document.removeEventListener('visibilitychange', syncMotionVisibility)
  tickerResizeObserver?.disconnect()
  if (dialAbsorbTimer) clearTimeout(dialAbsorbTimer)
})
</script>

<style scoped lang="scss">
.screen4-runway {
  position: relative;
  font-family: inherit;
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
  // 扫描线起止位移、步数与周期的测量前兜底值（挂载后由 syncScanlineMetrics 覆盖）：上缘外 → 下缘外。
  --scan-from: -100%;
  --scan-to: 1100%;
  --scan-steps: 1;
  --scan-duration: 10s;
  isolation: isolate;
  contain: paint style;
  border-radius: 18px;
  border: 1px solid rgba(65, 188, 238, 0.22);
  background:
    radial-gradient(ellipse at 50% 46%, rgba(15, 85, 141, 0.06), transparent 68%),
    linear-gradient(180deg, rgba(3, 20, 40, 0.06), rgba(2, 15, 32, 0.18));
  box-shadow: inset 0 0 42px rgba(0, 6, 18, 0.16);
}

.runway-ambient {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(ellipse at 50% 60%, rgba(27, 94, 150, 0.05), transparent 72%);
}

// 雷达扫描带：自上而下循环掠过跑道面板，置于 SVG 之下，光自轨道与节点下方透出。
// 无 GPU（软件渲染）流畅性约定：
// 1. 位移交给 CSS transform 动画，由合成线程独立推进——主线程被 SVG 虚线/播报等动画占用时也不丢拍；
// 2. 时间函数 steps(var(--scan-steps))：每步恰好 1 个设备像素，位图仅整数平移不重采样，杜绝亚像素微振；
//    周期 var(--scan-duration) 由脚本按实测帧间隔对齐，使每帧恰好前进整数个设备像素，杜绝步长/帧周期错拍；
// 3. 前沿辉光用渐变烘焙进静态位图，禁用 box-shadow 模糊（软件渲染下模糊会逐帧重算）；
// 4. 进出场交给面板 overflow 裁切做几何揭示（光束"入画"），不引入第二运动属性；
// 5. 光带仅占面板高 10%——合成层位图面积与每次搬运量的硬上限。
// 基础 transform 停靠上缘外：动画延迟期内（fill-mode both 取 from 帧）保持不可见，起点即"入画"。
.runway-scanline {
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
  height: 10%;
  pointer-events: none;
  transform: translateY(var(--scan-from));
  will-change: transform;
  animation: runway-scanline-sweep var(--scan-duration) steps(var(--scan-steps), end) 1.1s infinite both;
  // 180deg：渐变 0% 在上、100% 在下——亮前沿贴底缘（行进方向），拖尾向上渐暗；
  // 左右端用静态遮罩羽化（一次光栅化），光带如悬浮掠过跑道而非整宽硬边。
  background: linear-gradient(180deg,
    rgba(73, 217, 249, 0) 0%,
    rgba(73, 217, 249, 0.035) 38%,
    rgba(73, 217, 249, 0.1) 72%,
    rgba(122, 239, 255, 0.26) 100%);
  -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 14%, #000 86%, transparent 100%);
  mask-image: linear-gradient(90deg, transparent 0%, #000 14%, #000 86%, transparent 100%);

  // 前沿辉光带：渐变模拟柔光（无模糊运算），随母层一次性光栅化。
  &::before {
    content: '';
    position: absolute;
    right: 0;
    bottom: 0;
    left: 0;
    height: 22px;
    background: linear-gradient(180deg,
      rgba(73, 217, 249, 0) 0%,
      rgba(73, 217, 249, 0.12) 55%,
      rgba(140, 240, 255, 0.4) 100%);
  }

  // 扫描前沿热线：拖尾渐暗、前沿锐亮，左右端羽化避免硬切。
  &::after {
    content: '';
    position: absolute;
    right: 0;
    bottom: 0;
    left: 0;
    height: 2px;
    border-radius: 2px;
    background: linear-gradient(90deg,
      rgba(158, 239, 255, 0) 0%,
      #9defff 16%,
      #7deaff 50%,
      #9defff 84%,
      rgba(158, 239, 255, 0) 100%);
  }
}

@keyframes runway-scanline-sweep {
  from { transform: translateY(var(--scan-from)); }
  to { transform: translateY(var(--scan-to)); }
}

// 阶段达成：扫描带切换为完成链路的绿色能量语义，与里程碑同色系。
.screen4-runway.is-complete .runway-scanline {
  background: linear-gradient(180deg,
    rgba(66, 240, 164, 0) 0%,
    rgba(66, 240, 164, 0.035) 38%,
    rgba(66, 240, 164, 0.1) 72%,
    rgba(160, 255, 214, 0.26) 100%);

  &::before {
    background: linear-gradient(180deg,
      rgba(66, 240, 164, 0) 0%,
      rgba(66, 240, 164, 0.12) 55%,
      rgba(160, 255, 214, 0.4) 100%);
  }

  &::after {
    background: linear-gradient(90deg,
      rgba(180, 255, 217, 0) 0%,
      #b4ffd9 16%,
      #7df5ba 50%,
      #b4ffd9 84%,
      rgba(180, 255, 217, 0) 100%);
  }
}

// 状态图例：左上角 HUD 状态铭牌，与底部信息栏同一套玻璃质感。
// 顶部三铭牌同线同高：状态图例居左、广播播报居中、整体进度居右。
.runway-topbar {
  position: absolute;
  z-index: 4;
  top: 12px;
  right: 12px;
  left: 12px;
  display: grid;
  // 1fr auto 1fr：左右两翼等宽，播报铭牌严格居中，且与两侧铭牌互不遮挡。
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 12px;
}

.runway-legend {
  position: relative;
  justify-self: start;
  box-sizing: border-box;
  height: 38px;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 0 20px 0 17px;
  border: 1px solid rgba(65, 188, 238, 0.26);
  border-radius: 10px;
  // 无 GPU 流畅性约定：不用 backdrop-filter——毛玻璃下方只要有运动内容（扫描线/呼吸/跑马灯），
  // 软件渲染就得逐帧重算背景模糊；改为高不透明度渐变底，保留玻璃铭牌的层次与可读性。
  background: linear-gradient(105deg, rgba(4, 26, 45, 0.94), rgba(6, 34, 52, 0.78));
  box-shadow:
    inset 0 1px 0 rgba(140, 224, 255, 0.12),
    inset 0 0 18px rgba(38, 196, 242, 0.05),
    0 10px 26px rgba(0, 7, 18, 0.38);
  animation: legend-arrive .55s cubic-bezier(.2, .8, .25, 1) both;

  // 左缘能量栏：青→绿渐变锚定"状态"语义。
  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 10px;
    bottom: 10px;
    width: 3px;
    border-radius: 999px;
    background: linear-gradient(180deg, #37ecb0, #3fd0f7);
    box-shadow: 0 0 10px rgba(56, 231, 167, 0.55);
  }
}

// 图例字号与跑道环节节点名称（18px）同规格，铭牌信息与跑道主体信息同级可读。
.legend-kicker {
  padding-right: 13px;
  border-right: 1px solid rgba(65, 188, 238, 0.18);
  color: #9dd9e8;
  font-size: 18px;
  font-weight: 700;
  letter-spacing: .2em;
}

.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #8fb6cc;
  font-size: 18px;
  font-weight: 700;
  letter-spacing: .5px;
  white-space: nowrap;

  i {
    width: 11px;
    height: 11px;
    border-radius: 50%;
    box-shadow: 0 0 10px currentColor;
  }

  &.is-done i { color: #38e7a7; background: currentColor; }

  &.is-running i {
    color: #ffb43d;
    background: currentColor;
    animation: ticker-blink 1.4s ease-in-out infinite;
  }

  &.is-pending i { color: #4e98c8; background: currentColor; }
}

.runway-deck {
  position: absolute;
  z-index: 4;
  right: 12px;
  bottom: 10px;
  left: 12px;
  display: flex;
  align-items: stretch;
  gap: 10px;
  // 两行任务卡片需要更高的舞台：传送带整体加高，跑道图形相应上移让位。
  height: 68px;
}

.deck-cell {
  display: flex;
  align-items: center;
  min-width: 0;
  padding: 0 12px;
  border: 1px solid rgba(67, 212, 255, 0.26);
  border-radius: 8px;
  background: linear-gradient(110deg, rgba(4, 37, 61, 0.96), rgba(3, 26, 47, 0.82));
  box-shadow: inset 3px 0 0 rgba(48, 221, 178, 0.7), inset 0 0 18px rgba(38, 196, 242, 0.05), 0 10px 30px rgba(0, 7, 18, 0.3);
}

.deck-summary {
  flex: 0 0 auto;
  gap: 8px;
}

// 整体进度居右：与图例/广播同线同高，右缘能量条与图例左栏镜像呼应。
.runway-summary {
  position: relative;
  grid-column: 3;
  justify-self: end;
  box-sizing: border-box;
  width: fit-content;
  height: 38px;
  justify-content: flex-start;
  border-color: rgba(65, 188, 238, 0.26);
  border-radius: 10px;
  background: linear-gradient(255deg, rgba(4, 26, 45, 0.85), rgba(6, 34, 52, 0.58));
  box-shadow:
    inset 0 1px 0 rgba(140, 224, 255, .12),
    inset 0 0 18px rgba(38, 196, 242, .05),
    0 10px 26px rgba(0, 7, 18, .38);
  animation: legend-arrive .55s cubic-bezier(.2, .8, .25, 1) both;

  // 右缘能量栏：与图例左栏镜像，绿→青渐变回扣"进度"语义。
  &::before {
    content: '';
    position: absolute;
    right: 0;
    top: 10px;
    bottom: 10px;
    width: 3px;
    border-radius: 999px;
    background: linear-gradient(180deg, #3fd0f7, #37ecb0);
    box-shadow: 0 0 10px rgba(56, 231, 167, 0.55);
  }
}

// “整体进度”主标与跑道节点名称（18px）同级；数字同规格、单位层级降一档保持节奏。
.summary-kicker {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 5px;
  min-width: 0;
  overflow: visible;
  color: #9dd9e8;
  font-size: 18px;
  font-weight: 700;
  letter-spacing: .08em;
  white-space: nowrap;

  i {
    flex: 0 0 auto;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #37ecb0;
    box-shadow: 0 0 10px #37ecb0;
  }
}

.summary-progress {
  display: flex;
  align-items: baseline;
  gap: 4px;
  white-space: nowrap;
  font-family: inherit;
  font-variant-numeric: tabular-nums;

  strong {
    color: #58f0b6;
    font-size: 18px;
    font-weight: 800;
    line-height: 1;
    text-shadow: 0 0 10px rgba(56, 231, 167, .42);
  }

  span {
    color: #d9f3ff;
    font-size: 18px;
    font-weight: 700;
    line-height: 1;
  }
}

.deck-ticker {
  position: relative;
  flex: 1 1 auto;
  gap: 12px;
  padding-right: 0;
}

.ticker-head {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 9px;
  padding-right: 12px;
  border-right: 1px solid rgba(67, 212, 255, 0.18);
}

// 任务栏头部主标与跑道节点名称（18px）同规格，栏首信息与跑道主体信息同级可读。
.ticker-node {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 200px;
  overflow: hidden;
  color: #d7f4ff;
  font-size: 18px;
  font-weight: 700;
  white-space: nowrap;

  > span {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  i {
    flex: 0 0 auto;
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: currentColor;
    box-shadow: 0 0 8px currentColor;
    animation: ticker-blink 1.4s ease-in-out infinite;
  }
}

.ticker-count {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
  min-width: 28px;
  padding: 6px 10px;
  border: 1px solid rgba(79, 204, 218, .22);
  border-radius: 7px;
  background: linear-gradient(120deg, rgba(24, 113, 125, .18), rgba(5, 30, 49, .5));
  color: #75aac4;
  font-family: inherit;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;

  strong {
    color: #58f0b6;
    font-size: 18px;
    font-weight: 800;
    line-height: 1;
    text-shadow: 0 0 8px rgba(56, 231, 167, .24);
  }

  em {
    color: #b5dce5;
    font-family: inherit;
    font-size: 15px;
    font-style: normal;
    font-weight: 600;
    letter-spacing: .04em;
  }
}

.ticker-count-divider {
  color: #527d94;
  font-size: 14px;
}

.ticker-count-total {
  color: #bdd8e5;
  font-size: 16px;
  font-weight: 600;
}

.ticker-viewport {
  position: relative;
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
}

.ticker-track {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  min-width: 0;
  height: 100%;
  contain: paint;

  // 传送带车道：贯穿整行的虚线轨道，卡片落位处被卡片遮蔽、空隙与行尾透出。
  &::after {
    content: '';
    position: absolute;
    z-index: -1;
    top: 50%;
    left: 0;
    right: 0;
    height: 2px;
    margin-top: -1px;
  }

}

.ticker-sequence {
  display: flex;
  align-items: center;
  flex: 1 1 auto;
  min-width: 0;
  gap: 8px;
  overflow: hidden;
}

// 任务卡片：两行"任务铭牌"——上行任务名 + 序号，下行操作人 + 状态徽章。
// 宽度自适应任务名长度：≤25 字完整显示，超出 25 字截断省略；
// 卡片各自按内容自然定宽，行内余白由传送带车道延伸填充，后置溢出由徽章收纳。
.ticker-chip {
  position: relative;
  display: inline-flex;
  align-items: flex-start;
  flex: 0 1 auto;
  gap: 10px;
  min-width: 0;
  max-width: 560px;
  padding: 10px 14px 9px 15px;
  border: 1px solid rgba(88, 148, 186, 0.28);
  border-radius: 12px;
  color: #a8cbe0;
  background:
    linear-gradient(163deg, rgba(9, 38, 62, 0.92), rgba(4, 21, 38, 0.82)),
    repeating-linear-gradient(90deg, rgba(103, 232, 249, 0.04) 0 1px, transparent 1px 18px);
  box-shadow:
    inset 0 1px 0 rgba(140, 224, 255, 0.08),
    0 8px 22px rgba(0, 7, 18, 0.35);
  white-space: nowrap;
  overflow: hidden;
  transition: filter .2s ease;

  &:hover { filter: brightness(1.07); }

  // 左缘状态能量轨：与图例/进度栏的能量栏同一设计语言，卡片按状态换色。
  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 9px;
    bottom: 9px;
    width: 3px;
    border-radius: 999px;
    background: #4e98c8;
    box-shadow: 0 0 8px rgba(78, 152, 200, 0.5);
  }

  .chip-dot {
    flex: 0 0 auto;
    margin-top: 6px;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #4e98c8;
    box-shadow: 0 0 0 3px rgba(78, 152, 200, 0.14);
  }

  .chip-body {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }

  .chip-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
    min-width: 0;
    line-height: 19px;
  }

  .chip-name {
    flex: 0 1 auto;
    min-width: 0;
    max-width: none;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: #d7ecf7;
    font-size: 15px;
    font-weight: 700;
    line-height: 19px;
    letter-spacing: .02em;
    text-shadow: 0 1px 6px rgba(0, 10, 22, 0.35);
  }

  // 序号铭牌：竖线分隔的 HUD 编号，宽卡时锚定右侧平衡构图。
  .chip-index {
    display: flex;
    flex: 0 0 auto;
    align-items: center;
    align-self: stretch;
    padding-left: 10px;
    border-left: 1px solid rgba(88, 148, 186, 0.24);
    color: #5f8aa5;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: .16em;
    font-variant-numeric: tabular-nums;
    text-shadow: 0 0 8px rgba(95, 138, 165, 0.35);
  }

  .chip-meta {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    min-width: 0;
    line-height: 15px;
  }

  .chip-operator {
    display: inline-flex;
    align-items: center;
    min-width: 0;
    max-width: 220px;
    color: #a9d5e8;
    font-size: 12px;

    .chip-operator-name {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-weight: 600;
      letter-spacing: .04em;
      text-shadow: 0 0 8px rgba(76, 196, 232, 0.18);
    }

    &.is-unassigned {
      color: #607f93;

      .chip-operator-name { font-weight: 500; text-shadow: none; }
    }
  }

  // 状态徽章：胶囊随状态轻染，与左缘能量轨同语义。
  .chip-tag {
    flex: 0 0 auto;
    margin-left: auto;
    padding: 2px 9px;
    border: 1px solid rgba(111, 147, 168, 0.42);
    border-radius: 999px;
    color: #7fb2cf;
    background: rgba(111, 147, 168, 0.12);
    font-size: 11px;
    letter-spacing: .06em;
  }

  &.is-done {
    border-color: rgba(43, 224, 159, 0.32);

    &::before { background: #38e7a7; box-shadow: 0 0 8px rgba(56, 231, 167, 0.6); }

    .chip-dot { background: #38e7a7; box-shadow: 0 0 8px rgba(56, 231, 167, 0.6), 0 0 0 3px rgba(56, 231, 167, 0.14); }
    .chip-tag { color: #58c9a4; border-color: rgba(88, 201, 164, 0.42); background: rgba(56, 231, 167, 0.1); }
  }

  &.is-skipped {
    opacity: .68;

    &::before { background: #6d93ab; box-shadow: none; }
    .chip-dot { background: #6d93ab; box-shadow: none; }
  }

  &.is-issue {
    border-color: rgba(255, 98, 110, 0.45);

    &::before { background: #ff626e; box-shadow: 0 0 8px rgba(255, 98, 110, 0.55); }

    .chip-dot { background: #ff626e; box-shadow: 0 0 8px rgba(255, 98, 110, 0.6), 0 0 0 3px rgba(255, 98, 110, 0.16); }
    .chip-tag { color: #ff8b95; border-color: rgba(255, 139, 149, 0.45); background: rgba(255, 98, 110, 0.12); }
  }

  &.is-running {
    border-color: rgba(255, 180, 61, 0.55);
    background:
      linear-gradient(163deg, rgba(66, 45, 12, 0.55), rgba(26, 19, 8, 0.78)),
      repeating-linear-gradient(90deg, rgba(255, 210, 115, 0.05) 0 1px, transparent 1px 18px);
    box-shadow:
      inset 0 1px 0 rgba(255, 226, 173, 0.14),
      0 0 18px rgba(255, 171, 45, 0.16),
      0 8px 22px rgba(0, 7, 18, 0.35);

    &::before {
      background: linear-gradient(180deg, #ffd273, #ff9f1a);
      box-shadow: 0 0 10px rgba(255, 180, 61, 0.65);
    }

    .chip-name { color: #ffe3ad; }
    .chip-index { color: rgba(255, 202, 112, 0.55); border-left-color: rgba(255, 202, 112, 0.24); }

    .chip-operator:not(.is-unassigned) {
      color: #f3c978;

      .chip-operator-name { text-shadow: 0 0 9px rgba(255, 180, 61, 0.24); }
    }

    .chip-dot {
      background: #ffb43d;
      box-shadow: 0 0 9px rgba(255, 180, 61, 0.8), 0 0 0 3px rgba(255, 180, 61, 0.16);
      animation: ticker-blink 1.2s ease-in-out infinite;
    }

    .chip-tag {
      color: #ffca70;
      border-color: rgba(255, 202, 112, 0.5);
      background: rgba(255, 180, 61, 0.12);
      font-weight: 700;
    }
  }
}

// 省略徽章：装不下的后置任务收纳位，虚线描边 + 同族圆角表达"未尽列表"。
.ticker-more {
  display: inline-flex;
  align-items: center;
  flex: 0 0 auto;
  gap: 6px;
  height: 42px;
  padding: 0 14px 0 13px;
  border: 1px dashed rgba(89, 177, 219, 0.48);
  border-radius: 12px;
  color: #8fb9d0;
  background: linear-gradient(135deg, rgba(10, 48, 75, 0.78), rgba(4, 25, 43, 0.7));
  box-shadow: inset 0 1px 0 rgba(164, 231, 255, 0.08);
  font-size: 12px;
  white-space: nowrap;
  cursor: help;

  i {
    color: #58c9ed;
    font-size: 10px;
    font-style: normal;
    letter-spacing: 1px;
  }

  strong {
    color: #d8f6ff;
    font-size: 15px;
    font-weight: 800;
    font-variant-numeric: tabular-nums;
  }
}

// 静态刻度导轨：细实线承托短刻度，保持层次而不持续重绘。
.ticker-track::after,
.ticker-standby {
  background:
    repeating-linear-gradient(90deg, rgba(112, 178, 208, .28) 0 6px, transparent 6px 20px),
    linear-gradient(rgba(65, 130, 160, .12), rgba(65, 130, 160, .12));
}

// 空载时沿用同一条静态导轨。
.ticker-standby {
  flex: 1 1 auto;
  height: 2px;
  margin: 0 22px;
}

// 全部完成：在分隔线右侧以导通的对勾徽记宣告环节收束，与完成链路同色系。
.ticker-complete {
  display: flex;
  align-items: center;
  gap: 9px;
  padding-left: 6px;
  color: #9fe8cd;
  font-size: 18px;
  font-weight: 700;
  letter-spacing: 1px;
  white-space: nowrap;
  animation: legend-arrive .45s cubic-bezier(.2, .8, .25, 1) both;

  i {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: 0 0 auto;
    width: 17px;
    height: 17px;
    border: 1px solid rgba(66, 240, 164, .55);
    border-radius: 50%;
    background: rgba(13, 66, 51, .45);
    box-shadow: 0 0 10px rgba(56, 231, 167, .35);

    // 纯 CSS 对勾，与节点上的完成盖印同语义。
    &::after {
      content: '';
      width: 6px;
      height: 3.5px;
      border-left: 1.5px solid #42f0a4;
      border-bottom: 1.5px solid #42f0a4;
      transform: rotate(-45deg) translateY(-.5px);
    }
  }
}

// ===== 大屏广播：居中悬浮的右→左飘字播报（无底框） =====
// 与状态图例、整体进度同线同高；不绘制铭牌底框，文字自带琥珀辉光，
// 经视口遮罩自右缘淡入、匀速向左飘过、从左缘淡出，循环往复。
.runway-broadcast {
  position: relative;
  grid-column: 2;
  box-sizing: border-box;
  width: clamp(320px, 34vw, 560px);
  min-width: 0;
  height: 44px;
  display: flex;
  align-items: center;
  // 播报字体只用系统自带常用字体（不加载网络字体，内网/无 GPU 机器零等待、零回退闪烁），
  // 按平台逐级兜底：Windows 微软雅黑 → macOS 苹方/冬青黑 → Linux 思源黑体/Noto/文泉驿 → 系统 UI 字体。
  // 这些字体都有真正的粗体字面，font-weight: 700 不会触发浏览器"伪粗体"描边（伪粗体在低端机上发糊）。
  font-family:
    'Microsoft YaHei', 'PingFang SC', 'Hiragino Sans GB',
    'Noto Sans CJK SC', 'Source Han Sans SC', 'WenQuanYi Micro Hei', system-ui, sans-serif;
  // macOS 下关闭次像素抗锯齿：深色底上的浅色粗体笔画更匀净、不发胖；Windows/Linux 忽略此属性。
  -webkit-font-smoothing: antialiased;
  animation: legend-arrive .6s cubic-bezier(.2, .8, .25, 1) both;
}

// 播报视口遮罩：只在两缘 36px（约 1.5 字宽）内羽化——文字进出时柔和淡入淡出，
// 中段完全不受遮罩影响、保持 100% 不透明。三段停靠模拟缓入缓出：贴边 12px 近乎全透明、
// 24px 处越过半透、36px 处到达实色；不用百分比，避免视口 320–560px 宽时过渡区被拉得过长。
$broadcast-mask: linear-gradient(90deg,
  transparent 0,
  rgba(0, 0, 0, .3) 12px,
  rgba(0, 0, 0, .78) 24px,
  #000 36px,
  #000 calc(100% - 36px),
  rgba(0, 0, 0, .78) calc(100% - 24px),
  rgba(0, 0, 0, .3) calc(100% - 12px),
  transparent 100%);

.broadcast-viewport {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  container-type: inline-size;
  -webkit-mask-image: $broadcast-mask;
  mask-image: $broadcast-mask;
}

// 单份文本：起点整条停在视口右缘外，匀速向左穿过视口，整条飘出左缘后无缝衔接下一轮；
// 两端淡入淡出交给视口遮罩。运行时改为 steps(N) 整像素步进（见脚本），位图只做整数平移不重采样，
// 文字滚动中始终锐利；CSS 的 linear 仅为测量前的兜底。
.broadcast-track {
  display: inline-flex;
  align-items: center;
  flex: 0 0 auto;
  white-space: nowrap;
  will-change: transform;
  animation: broadcast-scroll 30s linear infinite;
}

// 重要播报配色："白热字芯 + 熔金贴边"——字芯纯白取深蓝底上的最大对比（顶栏最亮元素），
// 2px 饱和琥珀贴边光把白字从背景里"顶"出来，远看仍有暖色轮廓；中段清晰优先：文本层辉光半径 ≤ 2px，
// 中文笔画密、字距仅约 3px，宽半径会把字腔与字间晕开、在文字后方糊成一块光板，氛围光交给 glow 呼吸层。
// 辉光全部由 text-shadow 承担（不用 filter / 渐变裁剪），避免合成层重采样导致滚动时文字发虚。
// 呼吸辉光拆层：底层文字只携带静态贴边辉光（一次光栅化，字形任何帧都锐利）；
// 上层同字形 glow 层仅做 opacity 呼吸（合成器动画），替代逐帧重绘 + 重算多重 text-shadow 模糊——
// 无 GPU 机器上滚动播报不再拖累主线程。
.broadcast-text {
  display: inline-flex;
  align-items: center;
  gap: 14px;
  flex: 0 0 auto;
  color: #fff;
  // 26px：高于图例/整体进度（18px）两级，播报是顶栏主角，大屏远距离也可读。
  font-size: 26px;
  font-weight: 700;
  letter-spacing: .1em;
  line-height: 1;
  // 1px 白色提亮 + 2px 饱和琥珀贴边光：白热字芯带熔金轮廓，够醒目又不糊字。
  text-shadow:
    0 0 1px rgba(255, 255, 255, .95),
    0 0 2px rgba(255, 184, 56, .8);

  // 消息起始的菱形标记随文本滚动，点明"一条完整播报"的边界；与跑道推进光同色系，呼应"进行中"。
  &::before {
    content: '◆';
    flex: 0 0 auto;
    color: #ffb036;
    font-size: 12px;
    line-height: 1;
    text-shadow: 0 0 6px rgba(255, 176, 54, .9);
    transform: translateY(-.5px);
  }
}

.broadcast-copy {
  position: relative;
  display: inline-block;
}

.broadcast-glow {
  position: absolute;
  inset: 0;
  color: transparent;
  opacity: .2;
  pointer-events: none;
  // 呼吸层只做暖色氛围光：峰值也不会在文字后方糊成光板，中段读起来始终清晰。
  text-shadow:
    0 0 5px rgba(255, 214, 120, .8),
    0 0 12px rgba(255, 150, 24, .3);
  will-change: opacity;
  animation: broadcast-glow-breathe 2.6s ease-in-out infinite;
}

// 兜底值：100cqw = 视口宽（右缘外），-100% = 文本宽（左缘外）；运行时由脚本写入整像素步进的精确起止值。
@keyframes broadcast-scroll {
  from { transform: translateX(var(--bc-from, 100cqw)); }
  to { transform: translateX(var(--bc-to, -100%)); }
}

// 播报辉光呼吸：只动 glow 层的 opacity（合成器推进），字形本体不动不重绘；峰值 ≤ .5 保持克制。
@keyframes broadcast-glow-breathe {
  0%,
  100% { opacity: .2; }
  50% { opacity: .5; }
}

.runway-svg {
  position: absolute;
  inset: 2px 4px 82px;
  width: calc(100% - 8px);
  height: calc(100% - 84px);
  // 图形重心偏下（里程碑标题/计数延伸至底部车道下方），整体上移使其在信息栏上方视觉居中；
  // 底部传送带加高后同步抬高跑道，保留呼吸间距。
  transform: translateY(clamp(-54px, -5.5vh, -34px)) scale(1.08);
  transform-origin: center;
  overflow: visible;
  contain: paint;
  font-family: inherit;
}

.runway-grid {
  fill: url('#s4-runway-grid');
  stroke: rgba(68, 195, 239, 0.08);
  opacity: 0.14;
}

.runway-shadow,
.runway-rail,
.runway-rail-glow,
.runway-dashes,
.runway-complete-glow,
.runway-complete-path,
.runway-complete-core,
.runway-complete-flow,
.runway-active-path,
.runway-active-progress,
.runway-active-progress-core,
.runway-active-progress-glow {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.runway-shadow {
  stroke: rgba(0, 4, 12, 0.72);
  stroke-width: 27;
}

// 轨道辉光烘焙为三层宽描边（无模糊运算）：轨道虚线逐帧重栅格化经过的格子不再重算 feGaussianBlur。
.runway-rail-glow {
  stroke: url('#s4-lane-base');

  &.is-inner { stroke-width: 30; stroke-opacity: .17; }
  &.is-mid { stroke-width: 40; stroke-opacity: .08; }
  &.is-outer { stroke-width: 50; stroke-opacity: .035; }
}

.runway-rail {
  stroke: url('#s4-lane-base');
  stroke-width: 15;
}

.runway-dashes {
  stroke: rgba(146, 221, 247, 0.42);
  stroke-width: 2;
  stroke-dasharray: 2 13;
  animation: runway-drift 4.8s linear infinite;
}

// 完成链路辉光烘焙为双层宽描边（无模糊运算），与主路径共用 FLIP 描入节奏。
.runway-complete-glow {
  stroke: #1dec93;
  transition: stroke-dashoffset .75s cubic-bezier(.3, .75, .3, 1);

  &.is-inner { stroke-width: 29; stroke-opacity: .32; }
  &.is-outer { stroke-width: 43; stroke-opacity: .14; }
}

.runway-complete-path {
  stroke: url('#s4-lane-complete');
  // 完整覆盖 15px 蓝轨，完成区间读作一条连续绿色链路。
  stroke-width: 15;
  // 新增段由脚本 FLIP 描入（旧段保持原位），无需整体淡入。
  transition: stroke-dashoffset .75s cubic-bezier(.3, .75, .3, 1);
}

.runway-complete-core {
  // 饱和绿灯芯保持导通感，避免近白高光把完成轨冲成青白色。
  stroke: #42f0a4;
  stroke-width: 3;
  opacity: .96;
  transition: stroke-dashoffset .75s cubic-bezier(.3, .75, .3, 1);
}

.runway-complete-flow {
  // 沿导通链巡游的能量光珠：0.1 长度 + 圆头端帽 = 圆点，周期 52.1 与 keyframe 严格一致保证无缝循环。
  stroke: #42f0a4;
  stroke-width: 5.5;
  stroke-dasharray: 0.1 52;
  filter: none;
  animation: completed-energy-flow 1.5s linear infinite;
}

.runway-active-path {
  stroke: url('#s4-lane-active');
  // 前方路径用细虚线，与实心推进条拉开粗细层级（实线=已推进，细虚=去路）。
  stroke-width: 4;
  stroke-dasharray: 4 15;
  opacity: .24;
  filter: none;
  animation: active-energy 1.8s linear infinite;
}

// 推进条辉光烘焙为双层宽描边（无模糊运算）：dasharray 由分组统一下发并继承，与灯芯同步伸展。
.runway-active-progress-glow {
  stroke: #ffb036;
  transition: stroke-dasharray .55s cubic-bezier(.3, .75, .3, 1);

  .is-inner { stroke-width: 27; stroke-opacity: .36; }
  .is-outer { stroke-width: 41; stroke-opacity: .16; }
}

.runway-active-progress {
  stroke: url('#s4-lane-progress');
  stroke-width: 13;
  // 每完成一步，能量条平滑推进到新的比例位置。
  transition: stroke-dasharray .55s cubic-bezier(.3, .75, .3, 1);
}

.runway-active-progress-core {
  // 与外层填充共用同一比例裁剪，形成清晰连续的橙金灯芯。
  stroke: #ffe29a;
  stroke-width: 3;
  transition: stroke-dasharray .55s cubic-bezier(.3, .75, .3, 1);
}

.runway-progress-head-anchor {
  transition: transform .55s cubic-bezier(.3, .75, .3, 1);
}

.runway-progress-head {
  transform-box: fill-box;
  transform-origin: center;
  will-change: transform, opacity;
  animation: progress-head-pulse 1.6s ease-in-out infinite;
}

.progress-head-halo {
  fill: rgba(255, 187, 71, .14);
  stroke: rgba(255, 214, 130, .5);
  stroke-width: 1;
}

.progress-head-core {
  fill: #ffe9ad;
  filter: none;
}

.turn-indicator {
  // 折返弯头：跑道换行处的下行枢纽。未导通时青色"待命带电"，导通后转为绿色能量仪式。
  .turn-disc {
    fill: rgba(5, 35, 56, 0.92);
    stroke: rgba(77, 198, 237, 0.5);
  }

  // 外圈虚线导环缓旋：r=24 与网格边缘齐平。
  .turn-guide {
    fill: none;
    stroke: rgba(88, 196, 236, 0.32);
    stroke-width: 1;
    stroke-dasharray: 3 7;
    animation: turn-guide-spin 14s linear infinite;
  }

  // 箭羽组整体动画：辉光层与箭羽同组下落，组透明度一次生效——
  // 宽描边辉光替代 feGaussianBlur，无 GPU 机器上无需逐帧重算滤镜。
  .turn-chevron {
    transform-box: fill-box;
    transform-origin: center;
    animation: turn-arrow-breathe 2.6s ease-in-out infinite;
  }

  .turn-chevron.is-b {
    animation-delay: -1.3s;
  }

  // 未导通时箭羽缓慢错相呼吸，提示下行通路尚在前方。
  .turn-indicator-halo {
    fill: none;
    stroke: rgba(114, 223, 255, 0.22);
    stroke-width: 6;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .turn-indicator-arrow {
    fill: none;
    stroke: #72dfff;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  // 彗星巡游环、涌出环、辉光核心仅在导通后登场。
  .turn-comet,
  .turn-core-glow,
  .turn-pulse {
    display: none;
  }

  .turn-pulse {
    fill: none;
    stroke-width: 1.5;
    transform-box: fill-box;
    transform-origin: center;
  }

  .turn-comet path {
    fill: none;
    stroke-linecap: round;
  }
}

// 完成链越过折返点：半透明绿罩让导轨与光珠透出，读作链路穿针而过；
// 箭羽逐级下压、双涌出环错相放电、彗星沿外环巡游、核心绿灯呼吸——弯头成为链路最亮的下行仪式。
.turn-indicator.is-energized {
  .turn-disc {
    fill: rgba(7, 34, 26, 0.55);
    stroke: rgba(61, 240, 174, 0.72);
  }

  .turn-guide {
    stroke: rgba(61, 240, 174, 0.42);
    animation-duration: 7s;
  }

  // 弯头核心点亮：与完成节点共用同一枚绿灯语言。
  .turn-core-glow {
    display: block;
    fill: url('#s4-node-lit-core');
    opacity: .5;
    animation: turn-core-breathe 1.6s ease-in-out infinite;
  }

  // 箭羽逐级下压：辉光层与箭羽同组下落，加粗提亮，读作能量逐级灌向下一行。
  .turn-chevron {
    animation: turn-chevron-drop 1.6s cubic-bezier(.55, 0, .35, 1) infinite;
  }

  .turn-chevron.is-b {
    animation-delay: -1.15s;
  }

  .turn-indicator-halo {
    stroke: rgba(169, 255, 214, 0.28);
  }

  .turn-indicator-arrow {
    stroke: #a9ffd6;
    stroke-width: 2.6;
  }

  // 双涌出环错半周期放电：弯头向下一行持续涌流。
  .turn-pulse {
    display: block;
    stroke: rgba(66, 240, 164, 0.8);
    animation: turn-surge 1.6s cubic-bezier(.3, 0, .4, 1) infinite;
  }

  .turn-pulse.is-late {
    animation-delay: -0.8s;
  }

  // 环绕彗星：辉光环 + 亮弧领航 + 短弧拖尾，沿 r=27 外环巡游；
  // 辉光用宽描边层而非滤镜，保证无 GPU 机器流畅。
  .turn-comet {
    display: block;
  }

  .turn-comet-halo {
    stroke: rgba(93, 247, 189, 0.3);
    stroke-width: 7;
    stroke-dasharray: 46 123.65;
    animation: turn-comet-orbit 2.4s linear infinite;
  }

  .turn-comet-leader {
    stroke: #7dfcc0;
    stroke-width: 3;
    stroke-dasharray: 46 123.65;
    animation: turn-comet-orbit 2.4s linear infinite;
  }

  .turn-comet-tail {
    stroke: rgba(125, 252, 192, 0.5);
    stroke-width: 2;
    stroke-dasharray: 20 149.65;
    animation: turn-comet-orbit 2.4s linear infinite;
    animation-delay: .14s;
  }
}

.runway-node {
  --node-color: #4e98c8;
  --node-soft: rgba(48, 134, 188, 0.22);
  color: var(--node-color);
  animation: node-arrive .55s cubic-bezier(.2, .8, .25, 1) both;
}

.runway-node.is-completed {
  --node-color: #38e7a7;
  --node-soft: rgba(43, 224, 159, 0.25);
}

// 完成节点核心点亮：与绿色导轨连成一条完整能量链，节点读作链上导通的灯。
.runway-node.is-completed .node-core {
  fill: url('#s4-node-lit-core');
  stroke: #a4ffd9;
  stroke-width: 1.5;
}

// 亮核心上的对勾压深色，读作盖印确认。
.runway-node.is-completed .node-check {
  stroke: #04301f;
}

.runway-node.is-completed .node-orbit-inner {
  stroke-width: 2;
  opacity: .9;
}

// 外层虚线轨道环缓慢旋转，表达“持续带电”。
.runway-node.is-completed .node-orbit-outer {
  animation: node-orbit-spin 12s steps(96) infinite;
}

.runway-node.is-running {
  --node-color: #ffb43d;
  --node-soft: rgba(255, 171, 45, 0.32);
}

.runway-node.is-running .node-orbit-outer {
  animation: node-pulse 1.8s ease-in-out infinite;
}

.runway-node.is-issue {
  --node-color: #ff626e;
  --node-soft: rgba(255, 77, 91, 0.27);
}

.runway-node.is-pending {
  opacity: .8;
}

.node-orbit,
.node-halo,
.node-core {
  vector-effect: non-scaling-stroke;
}

.node-orbit {
  fill: none;
  stroke: currentColor;
}

.node-orbit-outer {
  stroke-width: 1;
  stroke-dasharray: 2 6;
  opacity: .5;
}

.node-orbit-inner {
  stroke-width: 1.5;
  opacity: .78;
}

// 节点辉光烘焙为双层宽描边（无模糊运算）：轨道虚线逐帧重栅格化经过节点所在格子时不再重算 feGaussianBlur。
.node-halo-glow {
  fill: none;
  stroke: currentColor;

  &.is-inner { stroke-width: 21; stroke-opacity: .2; }
  &.is-outer { stroke-width: 31; stroke-opacity: .09; }
}

.node-halo {
  fill: var(--node-soft);
  stroke: currentColor;
  stroke-width: 5;
}

.node-core {
  fill: #071f35;
  stroke: currentColor;
  stroke-width: 2;
}

.node-check,
.node-issue-mark {
  fill: none;
  stroke: currentColor;
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
  filter: url('#s4-soft-glow');
}

.node-energy {
  fill: currentColor;
  filter: url('#s4-soft-glow');

  rect {
    transform-box: fill-box;
    transform-origin: center bottom;
    animation: energy-bar .9s ease-in-out infinite alternate;
  }

  rect:nth-child(2) { animation-delay: -.25s; }
  rect:nth-child(3) { animation-delay: -.5s; }
}

.runway-node-label-rule {
  fill: none;
  stroke: currentColor;
  stroke-width: 1;
  stroke-linecap: round;
  opacity: .28;
}

.runway-node-name {
  fill: #d8f3ff;
  font-size: 18px;
  font-weight: 700;
  letter-spacing: .8px;
  text-anchor: middle;
  text-shadow: 0 2px 8px rgba(0, 7, 15, .75);
}

.runway-node-count {
  rect {
    fill: rgba(3, 27, 46, .92);
    stroke: currentColor;
    stroke-opacity: .38;
  }

  text {
    fill: currentColor;
    font-family: inherit;
    font-variant-numeric: tabular-nums;
    font-size: 17px;
    font-weight: 700;
    letter-spacing: 1px;
    text-anchor: middle;
  }

  .count-divider {
    opacity: .42;
  }
}

.runway-milestone {
  color: #49dff5;
}

.milestone-scan {
  fill: none;
  stroke: rgba(73, 217, 249, .5);
  stroke-width: 1;
  stroke-dasharray: 2 9;
  transform-box: fill-box;
  transform-origin: center;
  will-change: transform;
  animation: milestone-scan-spin 16s linear infinite;
}

.milestone-ticks line {
  stroke: rgba(103, 213, 245, .3);
  stroke-width: 1;
  stroke-linecap: round;

  &.is-major {
    stroke: rgba(147, 235, 255, .58);
    stroke-width: 1.5;
  }
}

.milestone-track {
  fill: none;
  stroke: rgba(62, 152, 199, .26);
  stroke-width: 7;
}

.milestone-progress {
  fill: none;
  stroke: url('#s4-hub-arc');
  stroke-width: 7;
  stroke-linecap: round;
  transform: rotate(-90deg);
  animation: path-arrive .8s ease both;
  // 每完成一步，终点进度环平滑伸展。
  transition: stroke-dasharray .6s cubic-bezier(.3, .75, .3, 1);
}

// 进度弧辉光烘焙为双层宽描边（无模糊运算）：里程碑格随扫描环逐帧重栅格化时不再重算 feGaussianBlur。
.milestone-progress-glow {
  fill: none;
  stroke: #3fd0f7;
  stroke-linecap: round;
  transform: rotate(-90deg);
  animation: path-arrive .8s ease both;
  transition: stroke-dasharray .6s cubic-bezier(.3, .75, .3, 1);

  &.is-inner { stroke-width: 17; stroke-opacity: .3; }
  &.is-outer { stroke-width: 27; stroke-opacity: .13; }
}

.milestone-plate {
  fill: url('#s4-hub-plate');
  stroke: rgba(73, 221, 255, .48);
  stroke-width: 1;
}

.milestone-plate-edge {
  fill: none;
  stroke: rgba(214, 249, 255, .1);
  stroke-width: 1;
}

.milestone-spark {
  fill: url('#s4-milestone-core');
  filter: url('#s4-strong-glow');
  // 光点沿进度环随比例移动。
  transition: transform .6s cubic-bezier(.3, .75, .3, 1);
}

.milestone-value {
  fill: #58e8ff;
  font-family: inherit;
  font-variant-numeric: tabular-nums;
  font-size: 34px;
  font-weight: 700;
  text-anchor: middle;
  filter: url('#s4-soft-glow');
}

.milestone-value-unit {
  font-size: 13px;
}

.milestone-title-rule {
  fill: none;
  stroke: currentColor;
  stroke-opacity: .32;
  stroke-width: 1;
  stroke-linecap: round;
}

.milestone-title,
.milestone-status {
  text-anchor: middle;
}

.milestone-title {
  fill: #e3f8ff;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 3px;
}

.milestone-status {
  fill: currentColor;
  font-size: 12px;
  letter-spacing: 1px;
}

.runway-milestone.is-completed {
  color: #39e8aa;

  .milestone-scan {
    stroke: rgba(72, 235, 186, .42);
  }

  .milestone-ticks line {
    stroke: rgba(88, 235, 195, .3);

    &.is-major {
      stroke: rgba(150, 248, 214, .6);
    }
  }

  .milestone-progress {
    stroke: url('#s4-hub-arc-complete');
  }

  .milestone-plate {
    stroke: rgba(69, 237, 178, .55);
  }

  .milestone-value {
    fill: #65f2bd;
  }
}

.runway-baton-anchor {
  transform-box: view-box;
  transform-origin: 0 0;
  transition: transform .55s cubic-bezier(.3, .75, .3, 1);
}

.runway-baton {
  color: #ffc55f;
  filter: none;
  animation: baton-hover 1.5s ease-in-out infinite;
}

// 环体内层组：吸收脉冲以局部原点（环节圆心）缩放。
.milestone-dial.is-absorbing {
  animation: milestone-absorb .66s cubic-bezier(.2, .85, .3, 1);
}

.baton-beam {
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-dasharray: 4 6;
  animation: active-energy .8s linear infinite;
}

.baton-tail,
.baton-spark { fill: #fff0bc; }
.baton-body { fill: currentColor; }

@keyframes runway-drift {
  to { stroke-dashoffset: -30; }
}

@keyframes active-energy {
  to { stroke-dashoffset: -42; }
}

@keyframes completed-energy-flow {
  // -52.1 = 光珠 dash 周期(0.1+52)，保证循环无缝。
  to { stroke-dashoffset: -52.1; }
}

@keyframes progress-head-pulse {
  0%, 100% { opacity: .58; transform: scale(.86); }
  50% { opacity: 1; transform: scale(1.12); }
}

@keyframes path-arrive {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes node-arrive {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes node-pulse {
  0%, 100% { opacity: .45; transform: scale(.96); }
  50% { opacity: 1; transform: scale(1.12); }
}

// -64 = 轨道环虚线周期(2+6) 的 8 倍，保证旋转无缝。
@keyframes node-orbit-spin {
  to { stroke-dashoffset: -64; }
}

@keyframes energy-bar {
  from { transform: scaleY(.48); opacity: .58; }
  to { transform: scaleY(1); opacity: 1; }
}

@keyframes baton-hover {
  0%, 100% { opacity: .62; }
  50% { opacity: 1; }
}

@keyframes milestone-scan-spin {
  to { transform: rotate(360deg); }
}

@keyframes ticker-blink {
  0%, 100% { opacity: 1; }
  50% { opacity: .35; }
}

@keyframes legend-arrive {
  from { opacity: 0; transform: translateY(-8px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes milestone-absorb {
  0% { transform: scale(1); }
  38% {
    transform: scale(1.14);
  }
  100% { transform: scale(1); }
}

// -40 = 折返导环虚线周期(3+7)×4，保证旋转无缝。
@keyframes turn-guide-spin {
  to { stroke-dashoffset: -40; }
}

@keyframes turn-arrow-breathe {
  0%, 100% { opacity: .4; }
  50% { opacity: 1; }
}

// 箭羽逐级下压：上羽先落、下羽错相跟进，读作能量逐级灌向下一行。
@keyframes turn-chevron-drop {
  0% { opacity: 0; transform: translateY(-6px) scale(.92); }
  36% { opacity: 1; transform: translateY(-1px) scale(1); }
  72% { opacity: .85; transform: translateY(3px) scale(1); }
  100% { opacity: 0; transform: translateY(7px) scale(1); }
}

// 折返弯头向下一行放电的涌出环。
@keyframes turn-surge {
  0% { transform: scale(.7); opacity: .68; }
  100% { transform: scale(1.95); opacity: 0; }
}

// 弯头核心绿灯呼吸。
@keyframes turn-core-breathe {
  0%, 100% { opacity: .45; }
  50% { opacity: .9; }
}

// 169.65 = 彗星外环周长 2π×27，保证巡游无缝。
@keyframes turn-comet-orbit {
  to { stroke-dashoffset: -169.65; }
}

@media (max-width: 1280px) {
  .runway-deck {
    gap: 8px;
    height: 64px;
  }

  // 窄屏下图例收窄而非隐藏：字号与桌面端保持一致，仅收紧留白（高度不变以维持双锚点同线）。
  .runway-legend {
    gap: 10px;
    padding: 0 14px 0 13px;
  }

  .legend-kicker {
    padding-right: 9px;
  }

  .runway-svg {
    inset: 0 2px 78px;
    width: calc(100% - 4px);
    height: calc(100% - 78px);
  }

  .runway-dashes { animation-duration: 4.8s; }
  .runway-complete-flow { animation-duration: 2.4s; }
  .runway-active-path { animation-duration: 2.6s; }
  .runway-node.is-completed .node-orbit-outer { animation-duration: 18s; }
  .turn-guide { animation-duration: 22s; }
  .turn-comet-leader,
  .turn-comet-halo,
  .turn-comet-tail { animation-duration: 3.6s; }
}

.screen4-runway.is-motion-paused *,
.screen4-runway.is-motion-paused *::before,
.screen4-runway.is-motion-paused *::after {
  animation-play-state: paused !important;
}

@media (prefers-reduced-motion: reduce) {
  // 基础样式不再隐藏扫描带，无动画时直接整体隐藏。
  .runway-scanline {
    display: none !important;
  }

  // 静态涌出环与圆盘重叠会读作脏边框，直接隐藏。
  .turn-pulse {
    display: none !important;
  }

  // 冻结的彗星弧会读作悬停的装饰边，直接隐藏。
  .turn-comet {
    display: none !important;
  }

  .runway-complete-path,
  .runway-complete-core,
  .runway-baton-anchor {
    transition: none !important;
  }

  .runway-legend,
  .legend-item.is-running i,
  .runway-dashes,
  .runway-complete-flow,
  .runway-active-path,
  .runway-progress-head,
  .runway-node,
  .node-orbit-outer,
  .node-energy rect,
  .milestone-scan,
  .milestone-dial.is-absorbing,
  .ticker-node i,
  .ticker-chip.is-running .chip-dot,
  .ticker-complete,
  .runway-baton,
  .baton-beam,
  .turn-guide,
  .turn-chevron,
  .turn-core-glow,
  .runway-broadcast,
  .broadcast-track,
  .broadcast-text,
  .broadcast-glow {
    animation: none !important;
  }

  // 弱动效下静态居中展示，避开两侧羽化区，避免文字被遮罩削淡。
  .broadcast-track {
    transform: translateX(calc(50cqw - 50%));
  }
}

</style>

<style lang="scss">
// 飘入元素由脚本动态创建（不携带 scoped 标记），使用全局样式。
.runway-flyer {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 40;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 9px;
  min-height: 54px;
  padding: 8px 10px;
  border: 1px solid rgba(73, 221, 255, .68);
  border-radius: 10px;
  color: #dffbff;
  background:
    linear-gradient(110deg, rgba(13, 66, 73, .96), rgba(5, 27, 43, .97)),
    repeating-linear-gradient(90deg, rgba(103, 232, 249, .05) 0 1px, transparent 1px 18px);
  box-shadow:
    0 0 0 1px rgba(73, 221, 255, .12),
    0 0 22px rgba(48, 215, 242, .44),
    0 12px 30px rgba(0, 7, 18, .52),
    inset 3px 0 #2ee8e0,
    inset 0 0 18px rgba(32, 190, 203, .14);
  font-family: inherit;
  pointer-events: none;
  will-change: transform, opacity;
  overflow: hidden;

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(105deg, transparent 28%, rgba(198, 252, 255, .22) 48%, transparent 68%);
    transform: translateX(-120%);
    animation: runway-flyer-scan 1.1s ease-in-out infinite;
  }

  &.is-highlight {
    border-color: rgba(66, 240, 164, .85);
    box-shadow:
      0 0 0 1px rgba(66, 240, 164, .24),
      0 0 28px rgba(47, 240, 160, .58),
      0 0 56px rgba(47, 240, 160, .25),
      inset 3px 0 #42f0a4,
      inset 0 0 20px rgba(47, 240, 160, .18);
  }
}

.runway-flyer-signal {
  position: relative;
  z-index: 1;
  flex: 0 0 auto;
  display: grid;
  place-items: center;
  width: 23px;
  height: 23px;
  border: 1px solid rgba(125, 255, 211, .7);
  border-radius: 50%;
  color: #063326;
  background: radial-gradient(circle at 35% 30%, #dffff3, #42f0a4 56%, #13a875);
  box-shadow: 0 0 12px rgba(66, 240, 164, .7);
  font-size: 13px;
  font-weight: 900;
}

.runway-flyer-copy {
  position: relative;
  z-index: 1;
  flex: 1 1 auto;
  min-width: 0;

  strong,
  small {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  strong {
    color: #edfffa;
    font-size: 14px;
    line-height: 1.25;
    text-shadow: 0 0 8px rgba(66, 240, 164, .34);
  }

  small {
    margin-top: 3px;
    color: #85bdd0;
    font-size: 10px;
  }
}

.runway-flyer-tag {
  position: relative;
  z-index: 1;
  flex: 0 0 auto;
  padding: 2px 7px;
  border: 1px solid rgba(66, 240, 164, .5);
  border-radius: 999px;
  color: #aaffda;
  background: rgba(34, 197, 94, .13);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: .08em;
}

.runway-fly-done {
  position: absolute;
  z-index: 41;
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 6px 11px 6px 7px;
  border: 1px solid rgba(66, 240, 164, .56);
  border-radius: 999px;
  color: #caffea;
  background: linear-gradient(135deg, rgba(9, 55, 43, .96), rgba(4, 24, 37, .96));
  box-shadow: 0 0 18px rgba(47, 240, 160, .36);
  font-family: inherit;
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
  pointer-events: none;

  i {
    display: grid;
    place-items: center;
    width: 17px;
    height: 17px;
    border-radius: 50%;
    color: #073324;
    background: #42f0a4;
    box-shadow: 0 0 9px rgba(66, 240, 164, .7);
    font-size: 10px;
    font-style: normal;
  }
}

.runway-fly-trail,
.runway-burst-particle,
.runway-hub-shockwave {
  position: absolute;
  z-index: 39;
  pointer-events: none;
}

.runway-fly-trail {
  left: 0;
  top: 0;
  border-radius: 50%;
  background: radial-gradient(circle, #efffff 0 18%, #58e8ff 42%, transparent 74%);
  box-shadow: 0 0 7px rgba(73, 221, 255, .78);
  transform: translate(-50%, -50%);
}

.runway-hub-shockwave {
  box-sizing: border-box;
  border-width: 2px;
  border-style: solid;
  border-color: rgba(73, 221, 255, .72);
  border-radius: 50%;
  box-shadow: 0 0 20px rgba(73, 221, 255, .5), inset 0 0 18px rgba(47, 240, 160, .3);
  transform: translate(-50%, -50%);
}

.runway-burst-particle {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: radial-gradient(circle, #fff4c9, #ffc55f 42%, #42f0a4 76%);
  box-shadow: 0 0 9px rgba(255, 197, 95, .74), 0 0 15px rgba(66, 240, 164, .36);
  transform: translate(-50%, -50%);
}

@keyframes runway-flyer-scan {
  to { transform: translateX(120%); }
}

@media (prefers-reduced-motion: reduce) {
  .runway-flyer,
  .runway-fly-done,
  .runway-fly-trail,
  .runway-hub-shockwave,
  .runway-burst-particle {
    display: none !important;
  }
}
</style>

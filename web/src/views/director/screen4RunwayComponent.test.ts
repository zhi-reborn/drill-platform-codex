import { describe, expect, it } from 'vitest'
import { compileTemplate, parse } from '@vue/compiler-sfc'
import source from './Screen4Runway.vue?raw'

const { descriptor } = parse(source)
const template = descriptor.template!.content
const styles = descriptor.styles.map(style => style.content).join('\n')

function extractCssBlock(source: string, atRule: string) {
  const start = source.indexOf(atRule)
  if (start === -1) return ''
  const openBrace = source.indexOf('{', start)
  if (openBrace === -1) return ''

  let depth = 0
  for (let index = openBrace; index < source.length; index++) {
    if (source[index] === '{') depth++
    if (source[index] === '}') depth--
    if (depth === 0) return source.slice(start, index + 1)
  }

  return ''
}

describe('screen4 runway component', () => {
  it('compiles an accessible serpentine energy runway', () => {
    expect(compileTemplate({
      source: template,
      filename: 'Screen4Runway.vue',
      id: 'screen4-runway',
    }).errors).toEqual([])
    expect(template).toContain('aria-label="当前阶段环节能量跑道"')
    expect(template).toContain('class="runway-svg"')
    expect(template).toContain(':d="layout.trackPath"')
    expect(template).toContain('class="runway-node-count"')
    expect(template).toContain('里程碑')
  })

  it('owns its implementation and renders task names only inside the ticker', () => {
    expect(source).not.toContain('PhaseRing')
    expect(source).not.toContain('ScreenView2')
    expect(template).not.toContain('node-steps')
    expect(template).toContain('class="ticker-chip"')
    expect(template).toContain('{{ truncateScreen4RunwayText(step.name, 25) }}')
  })

  it('advances inter-node progress with the running node step ratio', () => {
    expect(template).toContain('class="runway-active-progress"')
    expect(template).toContain('class="runway-active-progress-core"')
    expect(template).toContain('class="runway-progress-head"')
    expect(template).toContain('strokeDasharray: `${activeHop.strokeLength} 99999`')
    expect(template).toContain('translate(${activeHop.cursor.x}px, ${activeHop.cursor.y}px)')
    expect(source).toContain('getScreen4RunwayHopProgress')
    expect(source).toContain('const activeRatio = computed(() =>')
    expect(styles).toContain('.runway-active-progress')
    expect(styles).toMatch(/\.runway-active-progress-core\s*\{[^}]*stroke: #ffe29a;[^}]*stroke-width: 3;/s)
    expect(styles).toMatch(/\.runway-active-path\s*\{[^}]*opacity: \.24;/s)
    expect(styles).toContain('transition: stroke-dasharray')
    expect(styles).toContain('@keyframes progress-head-pulse')
  })

  it('moves the running arrow with the progress frontier', () => {
    expect(template).toContain('class="runway-baton-anchor"')
    expect(template).toContain('translate(${activeHop.cursor.x}px, ${activeHop.cursor.y}px)')
    expect(template).toContain('rotate(${activeHop.angle}deg)')
    expect(template).not.toContain("activePoint.direction === 'right' ? 0 : 180")
    expect(template).not.toContain('translate(${activePoint.x} ${activePoint.y})')
    expect(template).toContain('d="M -30 -7 L -9 -7 L 0 0 L -9 7 L -30 7 Z"')
    expect(styles).toMatch(/\.runway-baton-anchor\s*\{[^}]*transition: transform \.55s/s)
  })

  it('animates completed task cards through a staged milestone absorption', () => {
    expect(source).toContain('defineExpose({ playTaskCompletions })')
    expect(source).toContain("flyer.className = 'runway-flyer'")
    expect(source).toContain("done.className = 'runway-fly-done'")
    expect(source).toContain("dot.className = 'runway-fly-trail'")
    expect(source).toContain("ring.className = 'runway-hub-shockwave'")
    expect(source).toContain("particle.className = 'runway-burst-particle'")
    expect(source).toContain('spawnRunwayDoneBanner')
    expect(source).toContain('triggerRunwayAbsorption')
    expect(source).toContain('title.textContent = truncateScreen4RunwayText(step.name, 25)')
    expect(source).toContain('text.textContent = `「${truncateScreen4RunwayText(taskName, 25)}」已完成`')
    expect(styles).toContain('.runway-fly-done')
    expect(styles).toContain('.runway-hub-shockwave')
    expect(styles).toContain('.runway-burst-particle')
  })

  it('connects completed nodes with a continuous green energy rail', () => {
    expect(template).toContain('class="runway-complete-flow"')
    expect(source).toContain('getScreen4RunwayCompletedPathEnd')
    expect(source).toContain('isScreen4RunwayNodeCompleted')
    expect(styles).toContain('.runway-complete-flow')
    expect(styles).toMatch(/\.runway-complete-path\s*\{[^}]*stroke-width: 15;/s)
    // 辉光烘焙为双层宽描边（替代逐帧重算的 drop-shadow），并随主路径一起 FLIP 描入。
    expect(styles).toMatch(/\.runway-complete-glow\s*\{[^}]*stroke: #1dec93;[^}]*transition: stroke-dashoffset \.75s/s)
    expect(template).toContain('class="runway-complete-glow is-outer"')
    expect(source).toContain("querySelectorAll<SVGPathElement>('.runway-complete-glow')")
    expect(styles).toMatch(/\.runway-complete-core\s*\{[^}]*stroke: #42f0a4;/s)
    expect(styles).toMatch(/\.runway-complete-flow\s*\{[^}]*stroke: #42f0a4;/s)
    expect(styles).toContain('@keyframes completed-energy-flow')
  })

  it('renders the completed chain as an energized cable with lit node cores', () => {
    // 导轨正中的灯芯与导轨共用路径、同步描入。
    expect(template).toContain('ref="completeCoreRef"')
    expect(template).toContain('class="runway-complete-core"')
    expect(styles).toContain('.runway-complete-core')
    // 完成节点核心点亮，读作链上导通的灯。
    expect(template).toContain('id="s4-node-lit-core"')
    expect(styles).toContain(".runway-node.is-completed .node-core")
    expect(styles).toContain("url('#s4-node-lit-core')")
    expect(styles).toContain('@keyframes node-orbit-spin')
  })

  it('energizes row turns once the completed chain has passed through them', () => {
    expect(template).toContain("'is-energized': indicator.energized")
    expect(source).toContain('energized: end !== null && end >= index + 1')
    expect(styles).toContain('.turn-indicator.is-energized')
    expect(styles).toContain('@keyframes turn-chevron-drop')
    expect(styles).toContain('@keyframes turn-surge')
    expect(styles).toContain('@keyframes turn-guide-spin')
    expect(styles).toContain('@keyframes turn-comet-orbit')
    expect(styles).toContain('@keyframes turn-core-breathe')
    expect(template).toContain('class="turn-comet-leader"')
    expect(template).toContain('class="turn-core-glow"')
    // 无 GPU 性能约定：动画元素不得携带 feGaussianBlur 滤镜，辉光一律用宽描边层实现。
    expect(template).toContain('class="turn-indicator-halo"')
    expect(template).toContain('class="turn-comet-halo"')
    expect(extractCssBlock(styles, '.turn-indicator {')).not.toContain('filter')
  })

  it('provides distinct status colors and reduced motion', () => {
    expect(styles).toContain('.runway-node.is-completed')
    expect(styles).toContain('.runway-node.is-running')
    expect(styles).toContain('.runway-node.is-issue')
    expect(styles).toContain('@media (prefers-reduced-motion: reduce)')
  })

  it('pauses decorative motion while the document is hidden', () => {
    expect(template).toContain("'is-motion-paused': motionPaused")
    expect(source).toContain("document.addEventListener('visibilitychange', syncMotionVisibility)")
    expect(source).toContain("document.removeEventListener('visibilitychange', syncMotionVisibility)")
    expect(source).toContain('if (!root || !dial || motionPaused.value || prefersReducedMotion()) return')
    expect(styles).toMatch(/\.screen4-runway\.is-motion-paused[\s\S]*\*::after[\s\S]*animation-play-state: paused !important;/)
  })

  it('keeps motion visible with bounded low-cost paint layers', () => {
    expect(styles).toMatch(/\.screen4-runway\s*\{[^}]*contain: paint style;/s)
    expect(styles).toMatch(/\.runway-svg\s*\{[^}]*contain: paint;/s)
    expect(styles).toMatch(/\.ticker-track\s*\{[^}]*contain: paint;/s)
    expect(styles).not.toMatch(/\.runway-deck\s*\{[^}]*contain: paint;/s)
    expect(styles).toMatch(/\.runway-complete-flow\s*\{[^}]*filter: none;/s)
    expect(styles).toMatch(/\.runway-active-path\s*\{[^}]*filter: none;/s)
    expect(styles).toMatch(/\.progress-head-core\s*\{[^}]*filter: none;/s)
    expect(styles).toMatch(/\.runway-baton\s*\{[^}]*filter: none;/s)
    expect(styles).toMatch(/\.runway-progress-head\s*\{[^}]*will-change: transform, opacity;/s)
    expect(styles).toMatch(/\.milestone-scan\s*\{[^}]*will-change: transform;/s)
    expect(extractCssBlock(styles, '@media (max-width: 1280px)')).not.toContain('animation: none !important')
    // 扫描线软件渲染（无 GPU）约定：CSS transform 动画交由合成线程推进（主线程卡顿不丢拍）、
    // steps(N) 整设备像素步进防亚像素微振、渐变辉光替代 box-shadow 模糊、独立合成层、10% 层面积硬上限。
    expect(template).toContain('class="runway-scanline"')
    expect(template).toContain('ref="scanlineRef"')
    expect(styles).toMatch(/\.runway-scanline\s*\{[^}]*will-change: transform;/s)
    // 光带高度是合成层位图面积的硬上限（内网无 GPU 机器流畅性关键指标），放宽需重新评估性能。
    expect(styles).toMatch(/\.runway-scanline\s*\{[^}]*height: 10%;/s)
    // 运动只动 transform，时间函数 steps(var(--scan-steps)) 保证每步恰为 1 个设备像素（位图不重采样）。
    expect(styles).toMatch(/\.runway-scanline\s*\{[^}]*animation: runway-scanline-sweep 10s steps\(var\(--scan-steps\), end\) 1\.1s infinite both;/s)
    expect(styles).toMatch(/@keyframes runway-scanline-sweep\s*\{\s*from\s*\{\s*transform: translateY\(var\(--scan-from\)\);\s*\}\s*to\s*\{\s*transform: translateY\(var\(--scan-to\)\);\s*\}\s*\}/s)
    // 起止位移与步数由 syncScanlineMetrics 写入：(to - from) × dpr / steps 恰为 1；不再依赖 rAF 逐帧驱动。
    expect(source).toContain('Math.round((panelHeight + beamHeight) * dpr)')
    expect(source).toContain("'--scan-steps'")
    expect(source).toContain("'--scan-to'")
    expect(source).not.toContain('requestAnimationFrame(driveScanline)')
    expect(extractCssBlock(styles, '.runway-scanline')).not.toContain('box-shadow')
    expect(extractCssBlock(styles, '@media (prefers-reduced-motion: reduce)')).toMatch(/\.runway-scanline\s*\{[^}]*display: none !important;/s)
    // 扫描方向自上而下：起点停靠上缘外、终点下缘外，亮前沿/辉光带镜像到底缘，拖尾向上渐暗；
    // 左右端用静态遮罩羽化，光带如悬浮掠过而非整宽硬边。
    expect(source).toContain("panel.style.setProperty('--scan-from', `${-beamHeight}px`)")
    expect(source).toContain("panel.style.setProperty('--scan-to', `${steps / dpr - beamHeight}px`)")
    expect(styles).toMatch(/\.screen4-runway\s*\{[^}]*--scan-from: -100%;[^}]*--scan-to: 1100%;/s)
    expect(styles).toMatch(/\.runway-scanline\s*\{[^}]*background: linear-gradient\(180deg,/s)
    expect(styles).toMatch(/\.runway-scanline\s*\{[^}]*mask-image: linear-gradient\(90deg, transparent 0%, #000 14%, #000 86%, transparent 100%\);/s)
    const scanline = extractCssBlock(styles, '.runway-scanline')
    const scanGlow = extractCssBlock(scanline, '&::before')
    const scanEdge = extractCssBlock(scanline, '&::after')
    expect(scanGlow).toMatch(/bottom: 0;[^}]*height: 22px;[^}]*linear-gradient\(180deg,/)
    expect(scanEdge).toMatch(/bottom: 0;[^}]*height: 2px;[^}]*linear-gradient\(90deg,/)
    expect(scanGlow).not.toContain('top: 0;')
    expect(scanEdge).not.toContain('top: 0;')
    expect(styles).toMatch(/\.screen4-runway\.is-complete \.runway-scanline\s*\{[^}]*linear-gradient\(180deg,/s)
  })

  it('floats the broadcast as a frameless right-to-left marquee with edge fades', () => {
    const plate = extractCssBlock(styles, '.runway-broadcast {')
    expect(plate).not.toContain('border:')
    expect(plate).not.toContain('background')
    expect(plate).not.toContain('box-shadow')
    expect(plate).not.toContain('&::before')
    // 只用系统自带常用字体、按平台逐级兜底（Windows 雅黑 → macOS 苹方 → Linux 思源/Noto/文泉驿 → system-ui），
    // 且不引入任何网络字体：内网/无 GPU 机器零加载成本；所列字体均有真实粗体字面，避免伪粗体发糊。
    expect(plate).toMatch(/font-family:\s*'Microsoft YaHei', 'PingFang SC', 'Hiragino Sans GB',\s*'Noto Sans CJK SC', 'Source Han Sans SC', 'WenQuanYi Micro Hei', system-ui, sans-serif;/)
    expect(styles).not.toMatch(/@font-face|fonts\.googleapis|url\([^)]*\.(woff2?|ttf|otf)/i)
    // 仅两缘 36px（约 1.5 字宽）羽化，中段 100% 不透明——文字到达视口中部时完全不受遮罩影响、保持锐利；
    // 三段停靠（12px/24px/36px）模拟缓入缓出，且不用百分比：视口 320–560px 宽时百分比会把过渡区拉得过长。
    expect(styles).toMatch(/\$broadcast-mask: linear-gradient\(90deg,\s*transparent 0,\s*rgba\(0, 0, 0, \.3\) 12px,\s*rgba\(0, 0, 0, \.78\) 24px,\s*#000 36px,\s*#000 calc\(100% - 36px\),/s)
    expect(styles).toMatch(/\.broadcast-viewport\s*\{[^}]*-webkit-mask-image: \$broadcast-mask;[^}]*mask-image: \$broadcast-mask;/s)
    expect(extractCssBlock(styles, '.broadcast-viewport')).not.toContain('%')
    // 自右缘外整条飘入（兜底 100cqw = 视口宽），整条飘出左缘（兜底 -100% = 文本宽）后无缝衔接下一轮；
    // 运行时由脚本写入精确到整设备像素的 --bc-from/--bc-to。
    expect(styles).toMatch(/@keyframes broadcast-scroll\s*\{\s*from\s*\{\s*transform: translateX\(var\(--bc-from, 100cqw\)\);\s*\}\s*to\s*\{\s*transform: translateX\(var\(--bc-to, -100%\)\);\s*\}\s*\}/s)
    expect(styles).not.toContain('translateX(36px)')
    // 周期按"视口宽 + 文本宽"的全程换算，保证飘入飘出速度恒定。
    expect(source).toContain('const travel = viewportWidth + (track?.offsetWidth ?? 0)')
    // 步进节奏对齐刷新周期（rAF 实测帧间隔，取最接近 70px/s 的整分数/整数倍），每帧恰好前进整数像素，
    // 避免 1px/2px 交替造成的周期性卡顿；时长 = 步数 × 步长。
    expect(source).toContain('const BROADCAST_SPEED = 70')
    expect(source).toContain('const candidates = [1, 2, 3, 4].map(k => frameMs / k).concat([2, 3, 4].map(m => frameMs * m))')
    expect(source).toContain('return { steps, durationMs: steps * stepMs }')
    expect(source).toContain('broadcastDuration.value = durationMs / 1000')
    expect(source).toContain('requestAnimationFrame(tick)')
    // 文本变更时重建轨道，新消息从右缘重新飘入而不是在半途跳位。
    expect(template).toContain(':key="broadcastText" ref="broadcastTrackRef"')
    // 整像素步进：steps(N) 让每步恰好 1 个设备像素，位图只做整数平移不重采样，滚动中文字不发虚；
    // 起点对齐整设备像素，终点 = 起点 - steps/dpr，保证步长严格等于 1/dpr CSS px。
    expect(source).toContain('const steps = Math.max(1, Math.round(travel * dpr))')
    expect(source).toContain('const from = Math.round(viewportWidth * dpr) / dpr')
    expect(source).toContain("style.setProperty('--bc-to', `${from - steps / dpr}px`)")
    expect(source).toContain('style.animationTimingFunction = `steps(${broadcastSteps.value}, end)`')
    expect(styles).toMatch(/\.broadcast-track\s*\{[^}]*will-change: transform;/)
    // 字号高于图例/整体进度（18px）两级，播报是顶栏主角；字芯纯白取最大对比，辉光半径仍 ≤ 8px 保持锐利。
    const broadcastText = extractCssBlock(styles, '.broadcast-text')
    expect(broadcastText).toMatch(/font-size: 26px;/)
    expect(broadcastText).toMatch(/color: #fff;/)
    // 弱动效下静态居中展示，避开两侧羽化区。
    expect(extractCssBlock(styles, '@media (prefers-reduced-motion: reduce)')).toMatch(/\.broadcast-track\s*\{[^}]*transform: translateX\(calc\(50cqw - 50%\)\);/s)
  })

  it('bakes static SVG glows into layered strokes so per-frame tiles skip blur filters', () => {
    // 轨道虚线/光珠/推进条逐帧重栅格化经过的格子里，静态元素的 feGaussianBlur / drop-shadow 也会被逐帧重算；
    // 改为宽描边烘焙后这些格子只剩描边成本。
    expect(styles).toMatch(/\.runway-rail-glow\s*\{[^}]*stroke: url\('#s4-lane-base'\)/s)
    expect(styles).toMatch(/\.runway-active-progress-glow\s*\{[^}]*stroke: #ffb036;/s)
    expect(styles).toMatch(/\.node-halo-glow\s*\{[^}]*stroke: currentColor;/s)
    expect(styles).toMatch(/\.milestone-progress-glow\s*\{[^}]*stroke: #3fd0f7;/s)
    for (const selector of ['.runway-rail', '.runway-complete-path', '.runway-active-progress', '.node-halo', '.milestone-progress']) {
      expect(extractCssBlock(styles, selector), selector).not.toMatch(/filter:/)
    }
    expect(styles).not.toMatch(/(?:rail|complete|active-progress|halo|milestone-progress)-glow[^{]*\{[^}]*filter:/s)
    expect(template).toContain('class="node-halo-glow is-outer"')
    expect(template).toContain('class="milestone-progress-glow is-outer"')
    expect(template).toContain('class="runway-active-progress-glow"')
    // 播报辉光呼吸改为 glow 层 opacity 动画（合成器推进），text-shadow 不再逐帧重算。
    expect(template).toContain('class="broadcast-glow"')
    expect(styles).toMatch(/\.broadcast-glow\s*\{[^}]*will-change: opacity;[^}]*animation: broadcast-glow-breathe 2\.6s ease-in-out infinite;/s)
    expect(styles).toMatch(/@keyframes broadcast-glow-breathe\s*\{[^}]*opacity/s)
    expect(styles).not.toMatch(/@keyframes broadcast-glow-breathe\s*\{[^}]*text-shadow/s)
    expect(extractCssBlock(styles, '.broadcast-text')).not.toContain('animation:')
    // 辉光贴边不成板：中文笔画密、字距仅约 2px，宽半径 text-shadow 会把字腔与字间填满，在文字后方糊成矩形光底。
    // 中段清晰优先：文本层半径收紧到 ≤ 2px，glow 呼吸层 ≤ 12px 且峰值透明度 ≤ .5，两层都不允许出现 background。
    const blurRadii = (block: string) => [...block.matchAll(/0 0 (\d+)px/g)].map(m => Number(m[1]))
    // 文本主体（不含起始菱形标记的小点辉光）半径 ≤ 2px，glow 呼吸层 ≤ 12px 且峰值透明度 ≤ .5。
    const textBlock = extractCssBlock(styles, '.broadcast-text')
    expect(Math.max(...blurRadii(textBlock.slice(0, textBlock.indexOf('&::before'))))).toBeLessThanOrEqual(2)
    expect(Math.max(...blurRadii(extractCssBlock(styles, '.broadcast-glow')))).toBeLessThanOrEqual(12)
    const glowOpacities = [...extractCssBlock(styles, '@keyframes broadcast-glow-breathe').matchAll(/opacity: (\.?\d+(?:\.\d+)?)/g)].map(m => Number(m[1]))
    expect(Math.max(...glowOpacities)).toBeLessThanOrEqual(.5)
    expect(extractCssBlock(styles, '.broadcast-text')).not.toContain('background')
    expect(extractCssBlock(styles, '.broadcast-glow')).not.toContain('background')
  })

  it('shows row turns as a downward continuation', () => {
    expect(template).toContain('class="turn-chevron is-a"')
    expect(template).toContain('d="M -7 -9 L 0 -2 L 7 -9"')
    expect(template).toContain('class="turn-chevron is-b"')
    expect(template).toContain('d="M -7 1 L 0 8 L 7 1"')
    expect(template).not.toContain("indicator.direction === 'right'")
  })

  it('places each phase name above its node and progress directly below', () => {
    expect(template).toContain('class="runway-node-label"')
    expect(template).toContain("item.labelLines.length > 1 ? -66 : -51")
    expect(template).toContain("item.labelLines.length > 1 ? 'M -24 27 L 24 27' : 'M -24 10 L 24 10'")
    expect(template).toContain('class="runway-node-count" transform="translate(0 54)"')
    expect(template).not.toContain('class="runway-node-name" y="49"')
    expect(template).not.toContain("item.labelLines.length > 1 ? 91 : 72")
    expect(styles).toMatch(/\.runway-node-name\s*\{[^}]*font-size: 18px;/s)
    expect(template).toContain('<title>{{ item.node.name }}</title>')
  })

  it('floats the overall summary at the upper right and leaves the ticker in the bottom deck', () => {
    const summaryIndex = template.indexOf('class="deck-cell deck-summary runway-summary"')
    const svgIndex = template.indexOf('class="runway-svg"')
    const deckIndex = template.indexOf('class="runway-deck"')

    expect(template).toContain('class="runway-deck"')
    expect(summaryIndex).toBeGreaterThan(-1)
    expect(summaryIndex).toBeLessThan(svgIndex)
    expect(deckIndex).toBeGreaterThan(svgIndex)
    expect(template.slice(deckIndex)).not.toContain('deck-summary')
    expect(styles).toContain('.runway-deck')
    expect(styles).toMatch(/\.runway-summary\s*\{[^}]*position: absolute;[^}]*top: 12px;[^}]*right: 12px;/s)
    expect(styles).toMatch(/\.runway-summary\s*\{[^}]*width: fit-content;[^}]*max-width: calc\(100% - 430px\);[^}]*height: 38px;[^}]*justify-content: flex-start;/s)
    // 摘要主标与数字与跑道节点名称（18px）同规格。
    expect(styles).toMatch(/\.summary-kicker\s*\{[^}]*font-size: 18px;/s)
    expect(styles).toMatch(/\.summary-kicker\s*\{[^}]*flex: 0 0 auto;/s)
    expect(styles).toMatch(/\.summary-progress[\s\S]*?strong\s*\{[^}]*font-size: 18px;/)
    expect(styles).toMatch(/\.summary-progress[\s\S]*?strong\s*\{[^}]*color: #58f0b6;[^}]*text-shadow: 0 0 10px rgba\(56, 231, 167, \.42\);/)
    expect(styles).toMatch(/\.summary-progress[\s\S]*?span\s*\{[^}]*font-size: 18px;/)
    expect(styles).toMatch(/\.runway-svg\s*\{[^}]*inset: 2px 4px 82px;/s)
    expect(styles).toMatch(/\.runway-svg\s*\{[^}]*transform: translateY\(clamp\(-54px, -5\.5vh, -34px\)\) scale\(1\.08\);/s)
    expect(template).not.toContain('runway-node-index')
    expect(template).not.toContain('String(item.index + 1)')
  })

  it('uses the inherited intranet-safe font stack for all runway text', () => {
    expect(styles).not.toMatch(/DIN Alternate|Arial Narrow|Courier New/)
    expect(styles).toMatch(/\.screen4-runway\s*\{[^}]*font-family: inherit;/s)
    expect(styles).toMatch(/\.summary-progress\s*\{[^}]*font-variant-numeric: tabular-nums;/s)
  })

  it('presents the overall progress without a redundant meter', () => {
    expect(template).toContain('<span>整体进度</span>')
    expect(template).toContain('{{ completedSteps }}')
    expect(template).toContain('/ {{ totalSteps }} 步骤')
    expect(template).toContain('`整体进度，${completedSteps}/${totalSteps} 步骤`')
    expect(template).not.toContain('class="summary-meter"')
    expect(template).not.toContain('progressPercent')
    expect(template).not.toContain('class="summary-percent"')
    expect(source).toContain('completedSteps: number')
    expect(source).toContain('totalSteps: number')
    expect(source).not.toContain('const progressPercent = computed(() =>')
    expect(styles).not.toContain('.summary-meter')
    expect(styles).not.toContain('.summary-percent')
  })

  it('anchors the phase percentage ring on the milestone at the runway end', () => {
    expect(template).toContain('class="runway-milestone"')
    expect(template).toContain('`当前阶段进度 ${phaseProgressPercent}%`')
    expect(template).toContain(':aria-valuenow="phaseProgressPercent"')
    expect(template).toContain('{{ phaseProgressPercent }}')
    expect(template).toContain('MILESTONE_CIRCUMFERENCE')
    expect(source).toContain('getScreen4PhaseStepProgress')
    expect(styles).toContain('.milestone-progress')
    expect(styles).toContain('.milestone-value')
    expect(styles).not.toContain('.runway-progress-hub')
  })

  it('floats the status legend as a HUD plate in the top-left corner', () => {
    expect(template).toContain('class="runway-legend"')
    expect(template).toContain('class="legend-kicker"')
    expect(template).toContain('class="legend-item is-done"')
    expect(template).not.toContain('class="deck-cell deck-legend"')
    expect(styles).toMatch(/\.runway-legend\s*\{[^}]*top: 12px;[^}]*left: 12px;/s)
    // 图例与右上整体进度同高，保证两个 HUD 锚点严格处于同一水平线。
    expect(styles).toMatch(/\.runway-legend\s*\{[^}]*height: 38px;/s)
    // 图例文字与跑道节点名称（18px）同规格，圆点随之放大保持光学平衡。
    expect(styles).toMatch(/\.legend-item[\s\S]*?i\s*\{[\s\S]*?width: 11px;[\s\S]*?height: 11px;/)
    expect(styles).toMatch(/\.legend-item\s*\{[^}]*font-size: 18px;/)
    expect(styles).toContain('&.is-done i { color: #38e7a7; background: currentColor; }')
    expect(styles).toContain('@keyframes legend-arrive')
    expect(template).not.toContain('<span><i class="is-issue"></i>异常</span>')
  })

  it('keeps unfinished tasks static with running tasks first', () => {
    expect(template).toContain('class="deck-cell deck-ticker"')
    expect(template).toContain('aria-label="当前环节任务列表"')
    expect(template).toContain('class="ticker-chip"')
    expect(template).toContain('v-for="(step, index) in displayedSteps"')
    expect(template).toContain(':data-step-id="step.id"')
    expect(template).toContain(':title="step.name"')
    expect(template).toContain('{{ truncateScreen4RunwayText(step.name, 25) }}')
    // 两行任务铭牌：上行任务名，下行操作人 + 状态徽章。
    expect(template).toContain('class="chip-body"')
    expect(template).toContain('class="chip-head"')
    expect(template).toContain('{{ formatTickerChipIndex(index) }}')
    expect(template).toContain('class="chip-operator"')
    expect(template).toContain('{{ tickerOperatorText(step) }}')
    expect(template).toContain("'is-unassigned'")
    expect(template).not.toContain('class="chip-operator-avatar"')
    expect(template).not.toContain('tickerOperatorInitial(step)')
    expect(source).toContain("return step.operator?.trim() || '未指派'")
    expect(source).toContain('truncateScreen4RunwayText,')
    expect(template).not.toContain('class="chip-copy"')
    expect(template).toContain('class="ticker-sequence"')
    // 详情标题展示当前环节的完成比例，卡片仍只展示待处理任务。
    expect(template).toContain('class="ticker-standby"')
    expect(template).toContain('任务详情')
    expect(template).toContain("{{ runningSteps.length ? tickerDoneCount : '—' }}")
    expect(template).toContain("{{ runningSteps.length || '—' }}")
    expect(template).toContain('<em>已完成</em>')
    expect(template).toContain('class="ticker-complete"')
    expect(template).toContain('v-else-if="allTasksCompleted"')
    expect(template).toContain('当前环节所有任务已完成')
    expect(source).toContain('allTasksCompleted')
    // 无运行环节但已有环节收束时同样宣告完成，避免收束宣告一闪而过。
    expect(source).toContain('props.nodes.some(isScreen4RunwayNodeCompleted)')
    expect(template).not.toContain('暂无进行中环节任务')
    expect(template).not.toContain('本环节任务已全部完成')
    expect(template).not.toContain('activeNode?.name')
    expect(source).toContain('runningSteps')
    expect(source).toContain('!isAbsorbedStatus(step.status)')
    expect(source).toContain("running: 0")
    expect(source).toContain("pending: 2")
    expect(source).toContain('tickerStatusPriority[left.status]')
    expect(template).toContain('ref="tickerViewportRef"')
    expect(source).toContain('getScreen4TickerVisibleLimit(')
    expect(source).toContain('new ResizeObserver(updateTickerVisibleLimit)')
    expect(source).toContain('visibleSteps.value.slice(0, tickerVisibleLimit.value)')
    expect(template).toContain('class="ticker-more"')
    expect(template).toContain('{{ tickerHiddenCount }}')
    expect(styles).toContain('.ticker-more')
    expect(source).toContain('const tickerDoneCount = computed')
    expect(template).not.toContain('tickerScrolling')
    expect(template).not.toContain('ticker-repeat-')
    expect(source).not.toContain('measureTicker')
    expect(styles).not.toContain('.ticker-track.is-scrolling')
    expect(styles).not.toContain('@keyframes ticker-scroll')
    expect(styles).toMatch(/\.ticker-track\s*\{[^}]*width: 100%;/s)
    expect(styles).toMatch(/\.ticker-sequence\s*\{[^}]*flex: 1 1 auto;/s)
    expect(styles).toMatch(/\.ticker-chip\s*\{[^}]*display: inline-flex;[^}]*border-radius: 12px;/s)
    // 卡片宽度自适应任务名长度（≤25 字完整、超出截断省略），行内余白由传送带车道延伸。
    expect(styles).toMatch(/\.ticker-chip\s*\{[^}]*flex: 0 1 auto;[^}]*max-width: 560px;/s)
    // 传送带车道：静态刻度导轨（无 GPU 优化——不逐帧重绘），车道与空载导轨共用同一条静态背景。
    expect(styles).toMatch(/\.ticker-track::after,\s*\.ticker-standby\s*\{/)
    expect(styles).toMatch(/\.chip-index\s*\{[^}]*border-left: 1px solid/s)
    expect(styles).toMatch(/\.chip-name\s*\{[^}]*white-space: nowrap;/s)
    expect(styles).toContain('.ticker-standby')
    expect(styles).toMatch(/\.ticker-count\s*\{[^}]*display: inline-flex;/s)
    // 头部主标与计数与跑道节点名称（18px）同规格。
    expect(styles).toMatch(/\.ticker-node\s*\{[^}]*font-size: 18px;/s)
    expect(styles).toMatch(/\.ticker-count[\s\S]*?strong\s*\{[^}]*font-size: 18px;/)
    expect(styles).toMatch(/\.ticker-complete\s*\{[^}]*font-size: 18px;/s)
    // 旧的漂移动画已随静态导轨优化移除，防止回归。
    expect(styles).not.toContain('@keyframes standby-drift')
    expect(styles).not.toContain('@keyframes standby-bead')
    // 完成宣告：分隔线右侧的绿色对勾徽记，与完成链路同色系。
    expect(styles).toContain('.ticker-complete')
    expect(styles).not.toContain('.ticker-head.is-complete')
    expect(styles).not.toContain('.ticker-empty')
  })

  it('flies finished tasks into the milestone dial with an absorb pulse', () => {
    expect(template).toContain('class="milestone-dial"')
    expect(source).toContain('playTaskCompletions')
    expect(source).toContain('triggerRunwayAbsorption')
    expect(source).toContain('flyer.animate')
    expect(source).toContain('pulseMilestoneDial')
    expect(styles).toContain('.milestone-dial.is-absorbing')
    expect(styles).toContain('@keyframes milestone-absorb')
  })

  it('advances the milestone progress only after a finished card is absorbed', () => {
    expect(source).toContain('const sourcePhaseProgress = computed')
    expect(source).toContain('const displayedPhaseCompleted = ref(sourcePhaseProgress.value.completed)')
    expect(source).toContain('pendingCompletionAnimations += launches.length')
    expect(source).toContain('if (pendingCompletionAnimations === 0) displayedPhaseCompleted.value = next.completed')

    const absorptionIndex = source.indexOf('triggerRunwayAbsorption(root, hubX, hubY)')
    const progressIndex = source.indexOf('commitMilestoneProgress()', absorptionIndex)
    const pulseIndex = source.indexOf('pulseMilestoneDial()', absorptionIndex)
    expect(absorptionIndex).toBeGreaterThan(-1)
    expect(progressIndex).toBeGreaterThan(absorptionIndex)
    expect(pulseIndex).toBeGreaterThan(progressIndex)
  })

  it('guards queued absorb flyers against hidden or stale roots', () => {
    expect(source).toContain('if (motionPaused.value || rootRef.value !== root) return')
  })

  it('spins the milestone scan ring and hides the pending helper text', () => {
    expect(template).toContain('<text v-if="phaseComplete" class="milestone-status" y="104">阶段达成</text>')
    expect(template).not.toContain("phaseComplete ? '阶段达成' : '等待到达'")
    expect(styles).toContain('animation: milestone-scan-spin')
    expect(styles).toContain('@keyframes milestone-scan-spin')
  })

  it('draws the milestone as a progress dial with its title below the rings', () => {
    expect(template).toContain('<circle class="milestone-scan" r="64" />')
    expect(template).toContain('<circle class="milestone-track" r="46" />')
    expect(template).toContain('class="milestone-progress"')
    expect(template).toContain('strokeDasharray: `${milestoneArcLength} ${MILESTONE_CIRCUMFERENCE}`')
    expect(template).toContain('<circle class="milestone-plate" r="36" />')
    expect(template).toContain('class="milestone-spark"')
    expect(template).toContain('<text class="milestone-title" y="82">里程碑</text>')
    expect(styles).toContain('transition: stroke-dasharray')
  })

  it('emphasizes the completed and total counts below each node', () => {
    expect(template).toContain('<rect x="-39" y="-14" width="78" height="28" rx="14" />')
    expect(styles).toContain('font-size: 17px')
  })

  it('keeps SVG positioning transforms out of group animations', () => {
    expect(styles).toMatch(/@keyframes node-arrive\s*\{\s*from \{ opacity: 0; \}\s*to \{ opacity: 1; \}\s*\}/)
    expect(styles).toMatch(/@keyframes baton-hover\s*\{\s*0%, 100% \{ opacity: \.62; \}\s*50% \{ opacity: 1; \}\s*\}/)
  })
})

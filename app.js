const grid = document.getElementById('grid')
const stage = document.getElementById('stage')
const stageCanvas = document.getElementById('stageCanvas')
const exitHint = document.getElementById('exitHint')

const thumbStates = new Map()
const thumbCtxs = new Map()

function buildGrid() {
  SAVERS.forEach(saver => {
    const card = document.createElement('div')
    card.className = 'card'
    const canvas = document.createElement('canvas')
    canvas.width = 440
    canvas.height = 260
    card.appendChild(canvas)
    const label = document.createElement('div')
    label.className = 'label'
    label.innerHTML = `${saver.name}<span>${saver.tag}</span>`
    card.appendChild(label)
    card.addEventListener('click', () => runFullscreen(saver))
    grid.appendChild(card)

    const ctx = canvas.getContext('2d')
    thumbCtxs.set(saver.id, { ctx, canvas })
    thumbStates.set(saver.id, saver.init(ctx, canvas.width, canvas.height))
  })
}

let lastTime = performance.now()
function tickThumbs(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000)
  lastTime = now
  if (stage.style.display !== 'flex') {
    SAVERS.forEach(saver => {
      const { ctx, canvas } = thumbCtxs.get(saver.id)
      saver.frame(ctx, canvas.width, canvas.height, thumbStates.get(saver.id), dt)
    })
  }
  requestAnimationFrame(tickThumbs)
}
requestAnimationFrame(tickThumbs)

let activeSaver = null
let activeState = null
let stageLast = 0
let rafId = null

function runFullscreen(saver) {
  activeSaver = saver
  stage.style.display = 'flex'
  resizeStage()
  activeState = saver.init(stageCanvas.getContext('2d'), stageCanvas.width, stageCanvas.height)
  stageLast = performance.now()
  exitHint.style.opacity = '1'
  setTimeout(() => { exitHint.style.opacity = '0' }, 2500)
  loop()
}

function resizeStage() {
  stageCanvas.width = window.innerWidth
  stageCanvas.height = window.innerHeight
}

function loop() {
  const now = performance.now()
  const dt = Math.min(0.05, (now - stageLast) / 1000)
  stageLast = now
  const ctx = stageCanvas.getContext('2d')
  activeSaver.frame(ctx, stageCanvas.width, stageCanvas.height, activeState, dt)
  rafId = requestAnimationFrame(loop)
}

function exitFullscreen() {
  stage.style.display = 'none'
  activeSaver = null
  if (rafId) cancelAnimationFrame(rafId)
}

stage.addEventListener('click', exitFullscreen)
window.addEventListener('keydown', e => { if (e.key === 'Escape') exitFullscreen() })
window.addEventListener('resize', () => { if (stage.style.display === 'flex') resizeStage() })

buildGrid()

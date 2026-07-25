// Each saver: { id, name, tag, init(ctx,w,h) -> state, frame(ctx,w,h,state,dt) }
const SAVERS = []

function rand(a, b) { return a + Math.random() * (b - a) }

// ---------- Starfield ----------
SAVERS.push({
  id: 'starfield', name: 'Starfield', tag: 'Warp speed',
  init(ctx, w, h) {
    const stars = []
    for (let i = 0; i < 400; i++) {
      stars.push({ x: rand(-w, w), y: rand(-h, h), z: rand(1, w) })
    }
    return { stars }
  },
  frame(ctx, w, h, s) {
    ctx.fillStyle = 'rgba(0,0,0,0.35)'
    ctx.fillRect(0, 0, w, h)
    const cx = w / 2, cy = h / 2
    for (const st of s.stars) {
      st.z -= 6
      if (st.z <= 0) { st.x = rand(-w, w); st.y = rand(-h, h); st.z = w }
      const k = 128 / st.z
      const x = st.x * k + cx, y = st.y * k + cy
      if (x < 0 || x > w || y < 0 || y > h) { st.x = rand(-w, w); st.y = rand(-h, h); st.z = w; continue }
      const size = (1 - st.z / w) * 3
      ctx.fillStyle = '#fff'
      ctx.fillRect(x, y, size, size)
    }
  },
})

// ---------- DVD bounce logo ----------
SAVERS.push({
  id: 'dvd', name: 'DVD Logo', tag: 'Corner hit?',
  init(ctx, w, h) {
    return { x: w / 2, y: h / 2, vx: 220, vy: 160, hue: Math.random() * 360, hits: 0 }
  },
  frame(ctx, w, h, s, dt) {
    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, w, h)
    s.x += s.vx * dt
    s.y += s.vy * dt
    const bw = 140, bh = 60
    let bounced = false
    if (s.x <= 0 || s.x + bw >= w) { s.vx *= -1; bounced = true }
    if (s.y <= 0 || s.y + bh >= h) { s.vy *= -1; bounced = true }
    if (bounced) { s.hue = Math.random() * 360; s.hits++ }
    s.x = Math.max(0, Math.min(w - bw, s.x))
    s.y = Math.max(0, Math.min(h - bh, s.y))
    ctx.fillStyle = `hsl(${s.hue}, 80%, 60%)`
    ctx.font = 'bold 40px sans-serif'
    ctx.textBaseline = 'middle'
    ctx.fillText('DVD', s.x + 10, s.y + bh / 2)
    ctx.fillStyle = '#666'
    ctx.font = '12px monospace'
    ctx.fillText(`corner hits: ${s.hits}`, 16, h - 20)
  },
})

// ---------- Matrix rain ----------
SAVERS.push({
  id: 'matrix', name: 'Matrix Rain', tag: 'Wake up, Neo',
  init(ctx, w, h) {
    const fontSize = 16
    const cols = Math.floor(w / fontSize)
    return { fontSize, cols, drops: new Array(cols).fill(0).map(() => rand(0, 40)) }
  },
  frame(ctx, w, h, s) {
    ctx.fillStyle = 'rgba(0,0,0,0.08)'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#0f0'
    ctx.font = `${s.fontSize}px monospace`
    const chars = 'ｦｱｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾂﾃﾅﾆﾇﾈﾊﾋﾎﾏﾐﾑﾒﾓﾔﾕﾗﾘﾜ01'
    for (let i = 0; i < s.cols; i++) {
      const ch = chars[Math.floor(Math.random() * chars.length)]
      const x = i * s.fontSize
      const y = s.drops[i] * s.fontSize
      ctx.fillText(ch, x, y)
      if (y > h && Math.random() > 0.975) s.drops[i] = 0
      s.drops[i]++
    }
  },
})

// ---------- Pipes ----------
SAVERS.push({
  id: 'pipes', name: 'Pipes', tag: 'Filling the void',
  init(ctx, w, h) {
    return { pipes: [], cell: 18, timer: 0 }
  },
  frame(ctx, w, h, s, dt) {
    if (s.pipes.length === 0 && s.timer <= 0) {
      const startX = Math.floor(Math.random() * (w / s.cell))
      const startY = Math.floor(Math.random() * (h / s.cell))
      s.pipes.push({
        x: startX * s.cell, y: startY * s.cell,
        dir: Math.floor(Math.random() * 4),
        hue: Math.random() * 360, life: 0,
      })
    }
    s.timer -= dt
    ctx.fillStyle = 'rgba(0,0,0,0.02)'
    ctx.fillRect(0, 0, w, h)

    for (const p of s.pipes) {
      p.life += dt
      if (p.life < 0.03) continue
      p.life = 0
      if (Math.random() < 0.06) p.dir = (p.dir + (Math.random() < 0.5 ? 1 : 3)) % 4
      const dx = [1, 0, -1, 0][p.dir], dy = [0, 1, 0, -1][p.dir]
      ctx.fillStyle = `hsl(${p.hue}, 70%, 55%)`
      ctx.fillRect(p.x, p.y, s.cell - 2, s.cell - 2)
      p.x += dx * s.cell
      p.y += dy * s.cell
      if (p.x < 0 || p.x > w || p.y < 0 || p.y > h) {
        p.x = Math.floor(Math.random() * (w / s.cell)) * s.cell
        p.y = Math.floor(Math.random() * (h / s.cell)) * s.cell
        p.hue = Math.random() * 360
      }
    }
    if (s.pipes.length < 6 && Math.random() < 0.01) {
      s.pipes.push({
        x: Math.floor(Math.random() * (w / s.cell)) * s.cell,
        y: Math.floor(Math.random() * (h / s.cell)) * s.cell,
        dir: Math.floor(Math.random() * 4), hue: Math.random() * 360, life: 0,
      })
    }
  },
})

// ---------- Fireworks ----------
SAVERS.push({
  id: 'fireworks', name: 'Fireworks', tag: 'Celebration mode',
  init(ctx, w, h) {
    return { particles: [], timer: 0 }
  },
  frame(ctx, w, h, s, dt) {
    ctx.fillStyle = 'rgba(0,0,0,0.2)'
    ctx.fillRect(0, 0, w, h)
    s.timer -= dt
    if (s.timer <= 0) {
      s.timer = rand(0.4, 1.1)
      const cx = rand(w * 0.2, w * 0.8), cy = rand(h * 0.2, h * 0.6)
      const hue = Math.random() * 360
      const count = 60
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2
        const speed = rand(60, 200)
        s.particles.push({ x: cx, y: cy, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, life: 1, hue })
      }
    }
    s.particles = s.particles.filter(p => p.life > 0)
    for (const p of s.particles) {
      p.vy += 90 * dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.life -= dt * 0.6
      ctx.fillStyle = `hsla(${p.hue}, 90%, 65%, ${Math.max(0, p.life)})`
      ctx.fillRect(p.x, p.y, 3, 3)
    }
  },
})

// ---------- Boids (flocking) ----------
SAVERS.push({
  id: 'boids', name: 'Flocking', tag: 'Emergent behavior',
  init(ctx, w, h) {
    const boids = []
    for (let i = 0; i < 120; i++) {
      boids.push({ x: rand(0, w), y: rand(0, h), vx: rand(-50, 50), vy: rand(-50, 50) })
    }
    return { boids }
  },
  frame(ctx, w, h, s, dt) {
    ctx.fillStyle = 'rgba(10,10,16,0.25)'
    ctx.fillRect(0, 0, w, h)
    const boids = s.boids
    for (const b of boids) {
      let ax = 0, ay = 0, cx = 0, cy = 0, sx = 0, sy = 0, n = 0
      for (const o of boids) {
        if (o === b) continue
        const dx = o.x - b.x, dy = o.y - b.y
        const d2 = dx * dx + dy * dy
        if (d2 < 60 * 60) {
          cx += o.x; cy += o.y; n++
          ax += o.vx; ay += o.vy
          if (d2 < 20 * 20) { sx -= dx; sy -= dy }
        }
      }
      if (n > 0) {
        cx = cx / n - b.x; cy = cy / n - b.y
        b.vx += (cx * 0.0005 + ax / n * 0.02 + sx * 0.02) * dt * 60
        b.vy += (cy * 0.0005 + ay / n * 0.02 + sy * 0.02) * dt * 60
      }
      const speed = Math.hypot(b.vx, b.vy) || 1
      const maxSpeed = 90
      if (speed > maxSpeed) { b.vx = b.vx / speed * maxSpeed; b.vy = b.vy / speed * maxSpeed }
      b.x += b.vx * dt; b.y += b.vy * dt
      if (b.x < 0) b.x += w; if (b.x > w) b.x -= w
      if (b.y < 0) b.y += h; if (b.y > h) b.y -= h
      const ang = Math.atan2(b.vy, b.vx)
      ctx.save()
      ctx.translate(b.x, b.y)
      ctx.rotate(ang)
      ctx.fillStyle = '#7aa2ff'
      ctx.beginPath()
      ctx.moveTo(6, 0); ctx.lineTo(-5, 4); ctx.lineTo(-5, -4)
      ctx.closePath(); ctx.fill()
      ctx.restore()
    }
  },
})

// ---------- Mystify (bouncing polylines) ----------
SAVERS.push({
  id: 'mystify', name: 'Mystify', tag: 'Bouncing lines',
  init(ctx, w, h) {
    function shape() {
      const pts = []
      for (let i = 0; i < 4; i++) pts.push({ x: rand(0, w), y: rand(0, h), vx: rand(-140, 140), vy: rand(-140, 140) })
      return { pts, hue: Math.random() * 360, trail: [] }
    }
    return { shapes: [shape(), shape()] }
  },
  frame(ctx, w, h, s, dt) {
    ctx.fillStyle = 'rgba(0,0,0,0.12)'
    ctx.fillRect(0, 0, w, h)
    for (const sh of s.shapes) {
      for (const p of sh.pts) {
        p.x += p.vx * dt; p.y += p.vy * dt
        if (p.x < 0 || p.x > w) p.vx *= -1
        if (p.y < 0 || p.y > h) p.vy *= -1
      }
      sh.hue = (sh.hue + dt * 20) % 360
      sh.trail.push(sh.pts.map(p => ({ x: p.x, y: p.y })))
      if (sh.trail.length > 6) sh.trail.shift()
      sh.trail.forEach((frame, i) => {
        ctx.strokeStyle = `hsla(${sh.hue}, 85%, 65%, ${(i + 1) / sh.trail.length * 0.8})`
        ctx.lineWidth = 1.5
        ctx.beginPath()
        frame.forEach((p, j) => j === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y))
        ctx.closePath()
        ctx.stroke()
      })
    }
  },
})

// ---------- Plasma ----------
SAVERS.push({
  id: 'plasma', name: 'Plasma', tag: 'Old-school demo effect',
  init(ctx, w, h) {
    const scale = 6
    return { scale, t: 0, imgW: Math.ceil(w / scale), imgH: Math.ceil(h / scale) }
  },
  frame(ctx, w, h, s, dt) {
    s.t += dt
    const { scale, imgW, imgH, t } = s
    const img = ctx.createImageData(imgW, imgH)
    let idx = 0
    for (let y = 0; y < imgH; y++) {
      for (let x = 0; x < imgW; x++) {
        const v = Math.sin(x * 0.2 + t * 2) + Math.sin(y * 0.15 + t * 1.5) +
                  Math.sin((x + y) * 0.1 + t) + Math.sin(Math.sqrt(x * x + y * y) * 0.15 - t * 2)
        const hue = ((v + 4) / 8) * 360
        const [r, g, b] = hslToRgb(hue / 360, 0.8, 0.55)
        img.data[idx++] = r; img.data[idx++] = g; img.data[idx++] = b; img.data[idx++] = 255
      }
    }
    ctx.save()
    const off = document.createElement('canvas')
    off.width = imgW; off.height = imgH
    off.getContext('2d').putImageData(img, 0, 0)
    ctx.imageSmoothingEnabled = true
    ctx.drawImage(off, 0, 0, w, h)
    ctx.restore()
  },
})

function hslToRgb(h, s, l) {
  let r, g, b
  if (s === 0) { r = g = b = l }
  else {
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1; if (t > 1) t -= 1
      if (t < 1 / 6) return p + (q - p) * 6 * t
      if (t < 1 / 2) return q
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
      return p
    }
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s
    const p = 2 * l - q
    r = hue2rgb(p, q, h + 1 / 3); g = hue2rgb(p, q, h); b = hue2rgb(p, q, h - 1 / 3)
  }
  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)]
}

// ---------- Fractal tree ----------
SAVERS.push({
  id: 'tree', name: 'Fractal Tree', tag: 'Grows forever',
  init(ctx, w, h) {
    return { angle: 0.5, growth: 0 }
  },
  frame(ctx, w, h, s, dt) {
    ctx.fillStyle = 'rgba(5,10,5,0.06)'
    ctx.fillRect(0, 0, w, h)
    s.angle = 0.35 + Math.sin(Date.now() / 3000) * 0.25
    ctx.strokeStyle = '#7dffb0'
    function branch(x, y, len, angle, depth) {
      if (depth === 0 || len < 4) return
      const x2 = x + Math.cos(angle) * len
      const y2 = y + Math.sin(angle) * len
      ctx.globalAlpha = depth / 10
      ctx.beginPath()
      ctx.moveTo(x, y); ctx.lineTo(x2, y2)
      ctx.stroke()
      branch(x2, y2, len * 0.72, angle - s.angle, depth - 1)
      branch(x2, y2, len * 0.72, angle + s.angle, depth - 1)
    }
    ctx.lineWidth = 1
    branch(w / 2, h - 10, h * 0.18, -Math.PI / 2, 10)
    ctx.globalAlpha = 1
  },
})

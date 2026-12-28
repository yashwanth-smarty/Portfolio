export function initHello() {
  const rnd = (i) => {
    const x = Math.sin(i * 91.7 + 13) * 43758.5
    return x - Math.floor(x)
  }

  const section = document.querySelector('#contact'),
    cv = document.querySelector('#c2'),
    g = cv.getContext('2d'),
    reduced = matchMedia('(prefers-reduced-motion:reduce)').matches
  let flash = -5000
  let W,
    H,
    color,
    to,
    start = 0,
    frame = 0,
    px = -500,
    py = -500,
    spread = 0,
    visible = false
  const count = 2200,
    cl = (x) => Math.max(0, Math.min(1, x)),
    ease = (x) => cl(x) ** 2 * (3 - 2 * cl(x)),
    lerp = (x, y, z) => x + (y - x) * z
  function word(label) {
    const c = document.createElement('canvas'),
      q = c.getContext('2d')
    c.width = 1200
    c.height = 470
    const font = 'px "Bricolage Grotesque",Arial,sans-serif'
    q.font = '800 200' + font
    const fs = Math.min(510, (200 * 1140) / q.measureText(label).width)
    q.font = '800 ' + fs + font
    q.textBaseline = 'alphabetic'
    let m = q.measureText(label)
    q.fillText(
      label,
      (1200 - m.width) / 2,
      (470 + m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2,
    )
    const pixels = q.getImageData(0, 0, 1200, 470).data
    const pts = []
    let step = Math.max(3, Math.round(fs / 30)),
      minX = 1200,
      maxX = 0,
      minY = 470,
      maxY = 0
    for (let x = 0; x < 1200; x += step)
      for (let y = 0; y < 470; y += step)
        if (pixels[(y * 1200 + x) * 4 + 3] > 120) {
          pts.push([x, y])
          minX = Math.min(minX, x)
          maxX = Math.max(maxX, x)
          minY = Math.min(minY, y)
          maxY = Math.max(maxY, y)
        }
    const scale = Math.min((W * 0.94) / (maxX - minX + step), (H * 0.83) / (maxY - minY + step))
    return Array.from({ length: count }, (_, i) => {
      const [x, y] = pts[Math.floor((i * pts.length) / count)]
      return [
        W / 2 + (x - (minX + maxX) / 2) * scale,
        H / 2 + (y - (minY + maxY) / 2) * scale,
        step * scale * 0.78,
      ]
    })
  }
  function size() {
    if (!visible) return
    color = getComputedStyle(section).getPropertyValue('--accent')
    W = cv.clientWidth
    H = cv.clientHeight
    const d = Math.min(devicePixelRatio, 2)
    if (cv.width !== Math.floor(W * d)) cv.width = W * d
    if (cv.height !== Math.floor(H * d)) cv.height = H * d
    g.setTransform(d, 0, 0, d, 0, 0)
    to = word('HELLO')
    if (visible) {
      cancelAnimationFrame(frame)
      draw(performance.now())
    }
  }
  function run() {
    if (!frame && visible) frame = requestAnimationFrame(draw)
  }
  function draw(t) {
    frame = 0
    const age = t - start
    const progress = reduced ? 1 : cl(age / 1450)
    g.clearRect(0, 0, W, H)
    const highlight = getComputedStyle(section).color
    const wave = (t - flash) / 950
    for (let i = 0; i < count; i++) {
      const [tx, ty, sz] = to[i],
        a = rnd(i + 9),
        b = rnd(i + 600),
        c = rnd(i + 950)
      const u = ease((progress - a * 0.21) / 0.79)
      let x = lerp(W * b, tx, u)
      let y = lerp(H * c, ty, u)
      const s = sz * (0.4 + 0.6 * u)
      const lit = !reduced && Math.abs(wave * 1.4 - 0.2 - x / W) < 0.085
      if (!reduced && spread > 0.005) {
        const dx = x - px,
          dy = y - py,
          dist = Math.hypot(dx, dy) || 1,
          f = cl(1 - dist / 94) ** 2 * spread * 47
        x += (dx / dist) * f
        y += (dy / dist) * f
      }
      g.fillStyle = lit ? highlight : color
      g.globalAlpha = 0.28 + 0.72 * cl(progress * 4)
      g.fillRect(x - s / 2, y - s / 2, s, s)
    }
    if (!reduced && (age < 1450 || wave < 1)) run()
  }
  cv.onpointermove = (e) => {
    if (reduced) return
    const r = cv.getBoundingClientRect()
    px = e.clientX - r.left
    py = e.clientY - r.top
    spread = 1
    run()
  }
  cv.onpointerleave = () => {
    spread = 0
    run()
  }
  addEventListener('sent', () => {
    flash = performance.now()
    run()
  })
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) {
      start = performance.now()
      size()
    } else {
      cancelAnimationFrame(frame)
      frame = 0
    }
  }).observe(section)
  new ResizeObserver(size).observe(cv)
  document.fonts.ready.then(size)
  window.addEventListener('themechange', size)
}

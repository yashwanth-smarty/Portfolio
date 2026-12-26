export function initHero() {
  const palette = getComputedStyle(document.documentElement)
  const AC = palette.getPropertyValue('--red').trim(),
    CR = palette.getPropertyValue('--cream').trim()
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

  const cv = document.getElementById('c0'),
    g = cv.getContext('2d')
  let W,
    H,
    P = [],
    start = null,
    px = -999,
    py = -999,
    seen = true,
    prev = 0,
    rest = false,
    at = ''
  function build() {
    const r = cv.getBoundingClientRect(),
      d = Math.min(devicePixelRatio || 1, 2)
    W = Math.round(r.width)
    H = Math.round(r.height)
    if (!W || !H) {
      P = []
      rest = true
      return
    }
    cv.width = W * d
    cv.height = H * d
    g.setTransform(d, 0, 0, d, 0, 0)
    const o = document.createElement('canvas')
    o.width = W
    o.height = H
    const c = o.getContext('2d', { willReadFrequently: true })
    const narrow = W < 700,
      words = ['YASHWANTH', 'THOTA'],
      max = Math.min(W, 1160) - 40,
      left = (W - max) / 2
    c.font = '700 100px "Bricolage Grotesque",Arial,sans-serif'
    const f = Math.min((100 * max) / c.measureText(words[0]).width, H * 0.44)
    c.font = '700 ' + f + 'px "Bricolage Grotesque",Arial,sans-serif'
    c.textBaseline = 'middle'
    c.fillText(words[0], left, H / 2 - f * 0.45)
    c.fillText(words[1], left, H / 2 + f * 0.45)
    const data = c.getImageData(0, 0, W, H).data,
      s = narrow ? 4 : 7,
      t = []
    for (let y = s >> 1; y < H; y += s)
      for (let x = s >> 1; x < W; x += s) if (data[(y * W + x) * 4 + 3] > 128) t.push([x, y])
    t.sort((a, b) => a[0] - b[0])
    const cols = Math.ceil(Math.sqrt((t.length * W) / H)),
      rows = Math.ceil(t.length / cols)
    rest = false
    P = t.map(([x, y], i) => ({
      tx: x,
      ty: y,
      gx: ((Math.floor(i / rows) + 0.5) * W) / cols,
      gy: (((i % rows) + 0.5) * H) / rows,
      x: null,
      y: 0,
      s: s - 1.6,
    }))
  }
  function draw(now) {
    if (start === null) start = now
    const t = calm ? 9 : (now - start) / 1000,
      scan = ((t - 0.9) / 1.8) * W
    const f = Math.min(3, Math.max(0.25, (now - prev) / 16.7 || 1))
    prev = now
    if (rest && at === px + ',' + py) return
    at = px + ',' + py
    rest = t > 3.2
    g.clearRect(0, 0, W, H)
    for (const q of P) {
      const done = q.gx < scan
      let x = done ? q.tx : q.gx,
        y = done ? q.ty : q.gy
      const dx = q.tx - px,
        dy = q.ty - py,
        dist = Math.hypot(dx, dy)
      if (!calm && done && dist < 80) {
        const k = ((80 - dist) * 0.7) / (dist || 1)
        x += dx * k
        y += dy * k
      }
      if (q.x === null) {
        q.x = calm ? x : q.gx
        q.y = calm ? y : q.gy
      }
      const e = calm ? 1 : 1 - Math.pow(0.89, f)
      q.x += (x - q.x) * e
      q.y += (y - q.y) * e
      if (Math.abs(x - q.x) > 0.1 || Math.abs(y - q.y) > 0.1) rest = false
      const edge = Math.abs(q.gx - scan) < 60 && t < 3
      g.fillStyle = edge || dist < 80 ? AC : CR
      g.globalAlpha = done || edge ? 1 : 0.22
      g.fillRect(q.x - q.s / 2, q.y - q.s / 2, q.s, q.s)
    }
    g.globalAlpha = 1
    if (scan > 0 && scan < W) {
      g.fillStyle = AC
      g.fillRect(scan, 0, 2, H)
    }
  }
  let pending = 0
  function run() {
    if (!pending && seen && !document.hidden)
      pending = requestAnimationFrame((t) => {
        pending = 0
        draw(t)
        if (!rest) run()
      })
  }
  cv.addEventListener('pointermove', (e) => {
    if (calm) return
    const r = cv.getBoundingClientRect()
    px = e.clientX - r.left
    py = e.clientY - r.top
    run()
  })
  for (const n of ['pointerleave', 'pointerup', 'pointercancel'])
    cv.addEventListener(n, () => {
      px = py = -999
      run()
    })
  document.getElementById('replay').onclick = () => {
    start = null
    rest = false
    P.forEach((q) => (q.x = null))
    run()
  }
  const go = () => {
    build()
    run()
    new ResizeObserver(() => {
      if (cv.clientWidth !== W || cv.clientHeight !== H) {
        build()
        run()
      }
    }).observe(cv)
    new IntersectionObserver(([e]) => {
      seen = e.isIntersecting
      run()
    }).observe(cv)
    document.addEventListener('visibilitychange', run)
  }
  Promise.race([
    document.fonts.load('700 100px "Bricolage Grotesque"'),
    new Promise((r) => setTimeout(r, 1200)),
  ]).then(go, go)
}

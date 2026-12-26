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
    mode = 'b',
    from,
    to,
    start = 0,
    frame = 0,
    hover = -5000,
    px = -500,
    py = -500,
    spread = 0,
    visible = false,
    manual = false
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
    const scale = Math.min(
      (W * (mode === 'f' ? 0.79 : 0.94)) / (maxX - minX + step),
      (H * 0.83) / (maxY - minY + step),
    )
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
    W = cv.clientWidth
    H = cv.clientHeight
    const d = Math.min(devicePixelRatio, 2)
    if (cv.width !== Math.floor(W * d)) cv.width = W * d
    if (cv.height !== Math.floor(H * d)) cv.height = H * d
    g.setTransform(d, 0, 0, d, 0, 0)
    from = word('YASHWANTH')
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
    const full = mode === 'd' || mode === 'f',
      r = section.getBoundingClientRect(),
      age = t - start
    const scroll = cl((innerHeight * 0.92 - r.top) / (innerHeight * 0.82))
    const progress = reduced ? 1 : full && !manual ? scroll : cl(age / (full ? 2250 : 1450))
    const active = mode === 'b' || mode === 'f'
    g.clearRect(0, 0, W, H)
    const wave = (t - Math.max(flash, hover)) / 950
    for (let i = 0; i < count; i++) {
      const [tx, ty, sz] = to[i],
        a = rnd(i + 9),
        b = rnd(i + 600),
        c = rnd(i + 950)
      let x = tx,
        y = ty,
        s = sz
      if (full) {
        const u = ease(progress / 0.25),
          v = ease((progress - 0.34 - a * 0.08) / 0.56)
        x = lerp(lerp(W * b, from[i][0], u), tx, v) + Math.sin(v * Math.PI) * (a - 0.5) * W * 0.14
        y = lerp(lerp(H * c, from[i][1], u), ty, v) + Math.sin(v * Math.PI) * (b - 0.5) * H * 0.65
        s = lerp(from[i][2], sz, v)
      } else {
        const u = ease((progress - a * 0.21) / 0.79)
        if (mode === 'c') {
          x = tx - (1 - u) * W * (1 - (tx / W) * 0.45)
          y = ty
        } else if (mode === 'e') {
          y = ty + (1 - u) * H * 0.6
          x = tx
        } else {
          x = lerp(W * b, tx, u)
          y = lerp(H * c, ty, u)
        }
        s *= 0.4 + 0.6 * u
      }
      const lit = !reduced && Math.abs(wave * 1.4 - 0.2 - x / W) < 0.085
      if (active && !reduced && spread > 0.005) {
        const dx = x - px,
          dy = y - py,
          dist = Math.hypot(dx, dy) || 1,
          f = cl(1 - dist / 94) ** 2 * spread * 47
        x += (dx / dist) * f
        y += (dy / dist) * f
      }
      g.fillStyle = lit ? '#edf3ff' : '#739fff'
      g.globalAlpha = 0.28 + 0.72 * cl(progress * 4)
      g.fillRect(x - s / 2, y - s / 2, s, s)
    }
    if (!reduced && (age < 2300 || wave < 1 || (spread > 0.005 && px < 0))) run()
  }
  cv.onpointermove = (e) => {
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
  function play() {
    start = performance.now()
    run()
  }
  new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting
      if (visible) {
        size()
        play()
      }
    },
    { threshold: 0 },
  ).observe(section)
  new ResizeObserver(size).observe(cv)
  document.fonts.ready.then(size)
  size()
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('seen')
            io.unobserve(e.target)
          }
        }),
      { threshold: 0.2 },
    )
    document.querySelectorAll('.rv').forEach((el, i) => {
      el.classList.add('wait')
      el.style.transitionDelay = (i % 4) * 110 + 'ms'
      io.observe(el)
    })
  }
}

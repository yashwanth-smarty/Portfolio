export function initMethod() {
  const root = document.getElementById('method'),
    find = (x) => root.querySelector(x),
    pin = find('.pin'),
    canvas = find('canvas'),
    g = canvas.getContext('2d'),
    content = find('.wordsM')
  const steps = [
    ['Understand the problem', 'Where do people get stuck in their day-to-day work?'],
    ['Start simple', 'What’s the smallest part worth testing first?'],
    ['Make it work', 'Does it work for the people who’ll use it?'],
    ['Optimize', 'Which steps cost more time than they save?'],
    ['Automate', 'Is it worth automating? Where does human judgment matter?'],
  ]
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  let sel = 0,
    auto = true,
    idx = -1,
    progress = 0,
    last = 0,
    frame = 0,
    shown = false,
    w = 0,
    h = 0,
    travel = 1
  const clamp = (x) => Math.max(0, Math.min(1, x)),
    ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x)),
    mix = (a, b, p) => a + (b - a) * p
  const N = 144,
    rnd = (i) => {
      const x = Math.sin(i * 91.7 + 13) * 43758.5
      return x - Math.floor(x)
    }
  const calm = reduced
  function target(stage, i, W, H, t) {
    const S = Math.min(W, H) * 0.9,
      cx = W / 2,
      cy = H / 2,
      u = S / 12,
      c = i % 12,
      r = Math.floor(i / 12)
    if (stage === 0) {
      const k = i % 4
      return [
        cx + (k % 2 ? 1 : -1) * S * 0.25 + (rnd(i) - 0.5) * S * 0.36,
        cy + (k > 1 ? 1 : -1) * S * 0.25 + (rnd(i + 9) - 0.5) * S * 0.36,
        0.75,
        u * 0.3,
        k === 0,
      ]
    }
    if (stage === 1) {
      if (i < 12) return [cx - S / 2 + u / 2 + i * u, cy, 1, u * 0.55, true]
      return [rnd(i) * W, rnd(i + 300) * H, 0.12, u * 0.25, false]
    }
    if (stage === 2) {
      const a = (i / N) * Math.PI * 6,
        rad = S * (0.12 + (0.36 * i) / N)
      return [cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, 0.9, u * 0.28, i % 12 === 0]
    }
    const x = cx - S * 0.36 + (c * S * 0.72) / 11,
      y = cy - S * 0.36 + (r * S * 0.72) / 11
    if (stage === 3) return [x, y, 0.85, u * 0.34, false]
    const wave = calm ? c === r : (((c + r - Math.floor(t / 155)) % 12) + 12) % 12 < 2
    return [x, y, wave ? 1 : 0.3, u * 0.42, wave]
  }
  let states = []
  function draw(t) {
    const k = Math.min(3, Math.floor(progress)),
      r = ease((progress - k - 0.16) / 0.68)
    g.clearRect(0, 0, w, h)

    for (let i = 0; i < N; i++) {
      const a = states[k][i],
        b = k === 3 ? target(4, i, w, h, t) : states[k + 1][i]
      const size = mix(a[3], b[3], r),
        blue = mix(+a[4], +b[4], r)
      g.globalAlpha = mix(a[2], b[2], r)
      g.fillStyle =
        'rgb(' + Math.round(237 - 122 * blue) + ',' + Math.round(243 - 84 * blue) + ',255)'
      g.fillRect(mix(a[0], b[0], r) - size / 2, mix(a[1], b[1], r) - size / 2, size, size)
    }
  }
  function focusStep(n) {
    if (idx === n) return
    idx = n
    content.querySelectorAll('button').forEach((el, i) => el.setAttribute('aria-pressed', i === n))
  }
  function update(t) {
    frame = 0
    if (!shown || document.hidden) return
    const goal = sel
    const dt = last ? Math.min(64, t - last) : 16
    last = t
    progress += (goal - progress) * (reduced ? 1 : 1 - Math.exp(-dt / 520))
    if (Math.abs(goal - progress) < 0.001) progress = goal
    focusStep(Math.round(progress))
    if (progress !== goal || (!reduced && progress > 3.16)) schedule()
    else last = 0
    find('.meterM div').style.transform = 'scaleX(' + (0.2 + (0.8 * progress) / 4) + ')'
    draw(t)
  }
  function schedule() {
    if (shown && !document.hidden && !frame) frame = requestAnimationFrame(update)
  }
  function measure() {
    const width = canvas.clientWidth,
      height = canvas.clientHeight
    if (!width || !height) return
    w = width
    h = height
    const d = Math.min(2, devicePixelRatio || 1)
    states = Array.from({ length: 4 }, (_, k) =>
      Array.from({ length: N }, (_, i) => target(k, i, w, h, 0)),
    )
    canvas.width = w * d
    canvas.height = h * d
    g.setTransform(d, 0, 0, d, 0, 0)
    travel = Math.max(1, root.offsetHeight - pin.offsetHeight)
    schedule()
  }
  function fit() {
    measure()
  }
  function build() {
    content.innerHTML =
      '<div class="indexM">' +
      steps
        .map(
          ([title, line], i) =>
            `<button type="button" data-i="${i}"><i>0${i + 1}</i>${title}<span><b>${line}</b></span></button>`,
        )
        .join('') +
      '</div>'
    idx = -1
    focusStep(0)
    fit()
  }
  function go(i) {
    auto = false
    sel = i
    schedule()
  }
  if (!reduced)
    setInterval(() => {
      if (auto && shown && !document.hidden) {
        sel = (sel + 1) % 5
        schedule()
      }
    }, 5200)
  content.addEventListener('click', (e) => {
    const b = e.target.closest('button')
    if (b) go(+b.dataset.i)
  })
  build()
  new ResizeObserver(measure).observe(canvas)
  new IntersectionObserver(([e]) => {
    shown = e.isIntersecting
    last = 0
    schedule()
  }).observe(root)
  addEventListener('resize', fit)
  document.addEventListener('visibilitychange', () => {
    last = 0
    schedule()
  })
  document.fonts.ready.then(fit)
}

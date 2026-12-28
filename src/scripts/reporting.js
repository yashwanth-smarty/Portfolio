export function initReporting() {
  const root = document.getElementById('run'),
    cv = root.querySelector('canvas'),
    g = cv.getContext('2d')
  const h = root.querySelector('h4'),
    desc = root.querySelector('.head p'),
    toggle = root.querySelector('.toggle'),
    bar = root.querySelector('.chapters')
  const CH = [
    [
      'Collect',
      'Attendance records',
      'The system collects attendance records automatically at scheduled times.',
    ],
    [
      'Report',
      'Daily attendance summary',
      'The report groups arrivals by comparing each employee’s first check-in with their shift start.',
    ],
    [
      'Notify',
      'Individual notifications',
      'Only employees who arrive after their scheduled start receive a notice.',
    ],
    [
      'Measure',
      'Overtime by employee',
      'The report totals each employee’s overtime for the selected period.',
    ],
  ]
  const DUR = 6,
    N = 84,
    LATE = [5, 17, 30, 41, 52, 66, 79]
  const OT = [11, 9, 9, 8, 8, 7, 7, 6, 6, 5, 5, 3]
  let previous = 3,
    W = 1000,
    H = 470,
    tall = false,
    ch = 0,
    t = 0,
    first = true,
    playing = !matchMedia('(prefers-reduced-motion:reduce)').matches,
    visible = false,
    raf = 0,
    last = 0,
    col = {}
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v)
  const ease = (v) => ((v = clamp(v)) < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2)
  const mix = (a, b, k) => a + (b - a) * k
  const rnd = (i) => {
    const x = Math.sin(i * 91.7 + 13) * 43758.5
    return x - Math.floor(x)
  }
  // Where every square sits at the end of each chapter: [x, y, size, opacity, accent]
  function place(c, i) {
    const late = LATE.indexOf(i)
    const grid = (x, y, cols, gap) => [x + (i % cols) * gap, y + Math.floor(i / cols) * gap]
    if (c === 0) {
      const [x, y] = tall ? grid(45, 100, 12, 28) : grid(70, 105, 12, 38)
      return [x, y, tall ? 18 : 24, 1, 0]
    }
    if (c === 1) {
      const [x, y] = tall ? grid(68, 92, 12, 24) : grid(80, 128, 14, 32)
      return [x, y, tall ? 15 : 20, late < 0 ? 0.55 : 1, late < 0 ? 0 : 1]
    }
    if (c === 2) {
      if (late >= 0) return tall ? [48, 70 + late * 44, 18, 1, 1] : [545, 76 + late * 47, 20, 1, 1]
      const [x, y] = tall ? grid(105, 390, 14, 13) : grid(70, 115, 14, 30)
      return [x, y, tall ? 8 : 20, 0.16, 0]
    }
    if (c === 3) {
      let n = i,
        b = 0
      while (n >= OT[b]) {
        n -= OT[b]
        b++
      }
      return tall
        ? [96 + n * 24, 118 + b * 33, 19, 1, b < 3 ? 1 : 0]
        : [112 + b * 70, 380 - n * 26, 22, 1, b < 3 ? 1 : 0]
    }
  }
  function txt(s, x, y, { size = 14, a = 1, c = col.cream, w = 400, al = 'left' } = {}) {
    if (a <= 0) return
    g.globalAlpha = clamp(a)
    g.fillStyle = c
    g.font = w + ' ' + size + 'px Figtree,system-ui,sans-serif'
    g.textAlign = al
    g.textBaseline = 'middle'
    g.fillText(s, x, y)
  }
  function box(x, y, w, hh, a = 1, c = col.cream) {
    if (a <= 0) return
    g.globalAlpha = a * 0.3
    g.strokeStyle = c
    g.lineWidth = 1
    g.strokeRect(x + 0.5, y + 0.5, w, hh)
  }
  function line(x, y, w, a, c = col.cream) {
    g.globalAlpha = a
    g.fillStyle = c
    g.fillRect(x, y, w, 1)
  }
  // Labels and frames for each chapter; a = fade, p = seconds into the chapter
  const layer = [
    (a, p) => {
      const steps = [
        'Scheduled time reached',
        'Records collected',
        'Shift times applied',
        'Ready for reporting',
      ]
      if (tall) {
        txt('80+ employees', 45, 50, { size: 24, w: 600, a })
        steps.forEach((s, i) => {
          const v = a * clamp((p - 1 - i * 0.7) * 3)
          txt('✓', 50, 350 + i * 40, { c: col.red, w: 600, size: 18, a: v })
          txt(s, 80, 350 + i * 40, { size: 16, a: v })
        })
      } else {
        txt('80+ employees', 60, 55, { size: 18, w: 600, a })
        box(600, 95, 340, 270, a)
        txt('SCHEDULED RUN', 625, 128, { c: col.red, w: 600, size: 13, a })
        steps.forEach((s, i) => {
          const v = a * clamp((p - 1 - i * 0.7) * 3)
          line(625, 158 + i * 50, 290, 0.18 * v)
          txt('✓', 625, 184 + i * 50, { c: col.red, w: 600, size: 20, a: v })
          txt(s, 655, 184 + i * 50, { size: 17, a: v })
        })
      }
    },
    (a, p) => {
      const k = ease((p - 1.2) / 2),
        late = Math.round(7 * k),
        on = Math.round(77 * k)
      if (tall) {
        box(36, 42, 328, 240, a)
        txt('Daily attendance report', 50, 65, { size: 17, w: 600, a })
        ;[
          ['On time', on, col.cream],
          ['Late', late, col.red],
        ].forEach(([l, n, c], i) => {
          txt(String(n), 110 + i * 180, 370, { size: 56, w: 600, al: 'center', c, a })
          txt(l, 110 + i * 180, 420, { al: 'center', size: 16, a })
        })
        txt('Checked against each shift time', 200, 480, { al: 'center', a: a * 0.7 })
      } else {
        box(56, 48, 498, 370, a)
        txt('Daily attendance report', 80, 82, { size: 20, w: 600, a })
        ;[
          ['On time', on, col.cream],
          ['Late', late, col.red],
        ].forEach(([l, n, c], i) => {
          const y = 150 + i * 140
          txt(String(n), 640, y, { size: 80, w: 600, c, a })
          txt(l, 645, y + 58, { size: 17, a })
        })
        line(640, 235, 300, 0.25 * a)
        txt('Checked against each shift time', 640, 390, { a: a * 0.7 })
      }
    },
    (a, p) => {
      LATE.forEach((_, i) => {
        const v = a * clamp((p - 1.1 - i * 0.22) * 3),
          x = tall ? 70 : 575,
          y = tall ? 70 + i * 44 : 76 + i * 47,
          w = tall ? 300 : 370
        box(tall ? 36 : 533, y - 18, tall ? 328 : 420, 36, v, col.red)
        txt('Late arrival notice', x, y, { size: 14, w: 600, a: v })
        txt('Sent ✓', x + w - 10, y, { size: 13, c: col.red, al: 'right', a: v })
      })
      if (!tall) txt('Individual emails', 60, 70, { size: 20, w: 600, a })
    },
    (a, p) => {
      const v = a * clamp((p - 1.4) * 2)
      if (tall) {
        txt('Overtime hours · 01–15 Dec', 36, 48, { size: 18, w: 600, a })
        txt('Top three highlighted', 36, 74, { c: col.red, size: 13, a })
        OT.forEach((n, b) => {
          txt('E' + String(b + 1).padStart(2, '0'), 36, 118 + b * 33, { size: 13, a })
          txt(n + ' h', 96 + n * 24, 118 + b * 33, { size: 13, a: v })
        })
      } else {
        txt('Overtime hours', 90, 52, { size: 20, w: 600, a })
        box(700, 34, 240, 36, a)
        txt('From 01 Dec  →  15 Dec', 820, 52, { al: 'center', a })
        line(90, 398, 850, 0.35 * a)
        OT.forEach((n, b) => {
          txt('E' + String(b + 1).padStart(2, '0'), 112 + b * 70, 418, {
            al: 'center',
            size: 13,
            a,
          })
          txt(n + ' h', 112 + b * 70, 380 - n * 26 + 2, { al: 'center', size: 13, w: 600, a: v })
        })
      }
    },
  ]
  let spots = null
  function draw() {
    if (!spots) spots = CH.map((_, c) => Array.from({ length: N }, (_, i) => place(c, i)))
    const prev = previous
    g.clearRect(0, 0, W, H)
    const fadeIn = ease((t - 0.5) / 0.8),
      fadeOut = 1 - ease(t / 0.45)
    if (!first && fadeOut > 0) layer[prev](fadeOut, DUR)
    layer[ch](fadeIn, t)
    for (let i = 0; i < N; i++) {
      const from = first ? [rnd(i) * W, rnd(i + 200) * H, 6, 0, 0] : spots[prev][i],
        to = spots[ch][i]
      const lag = rnd(i + 5) * 0.5
      const k = ease((t - lag) / 1.2)
      let fx = from[0],
        fy = from[1],
        fs = from[2],
        fa = from[3],
        fc = from[4]
      const x = mix(fx, to[0], k),
        y = mix(fy, to[1], k),
        s = mix(fs, to[2], k)
      g.globalAlpha = mix(fa, to[3], k)
      g.fillStyle = (k > 0.5 ? to[4] : fc) ? col.red : col.cream
      g.fillRect(x - s / 2, y - s / 2, s, s)
    }
    g.globalAlpha = 1
    ;[...bar.children].forEach(
      (b, i) =>
        (b.lastChild.style.transform = 'scaleX(' + (i < ch ? 1 : i > ch ? 0 : t / DUR) + ')'),
    )
  }
  function chapter(n) {
    previous = ch
    ch = n
    h.textContent = CH[n][1]
    desc.textContent = CH[n][2]
    const figures = [
      N + ' sample attendance records.',
      N - LATE.length + ' on time, ' + LATE.length + ' late.',
      LATE.length + ' late notices.',
      'Overtime by employee, in hours: ' + OT.join(', ') + '.',
    ]
    cv.setAttribute('aria-label', CH[n][1] + '. ' + figures[n])
    ;[...bar.children].forEach((b, i) => b.setAttribute('aria-current', i === n))
  }
  function frame(now) {
    raf = 0
    if (!playing || !visible || document.hidden) return
    t += Math.min(0.05, (now - last) / 1000)
    last = now
    if (t >= DUR) {
      t = 0
      first = false
      chapter((ch + 1) % CH.length)
    }
    if (t < 3.6 || t >= DUR - 0.06) draw()
    else bar.children[ch].lastChild.style.transform = 'scaleX(' + t / DUR + ')'
    raf = requestAnimationFrame(frame)
  }
  function run() {
    toggle.textContent = playing ? 'Pause' : 'Play'
    if (playing && visible && !raf) {
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }
  }
  function size() {
    const r = cv.getBoundingClientRect()
    if (!r.width) return
    spots = null
    tall = root.clientWidth < 640
    W = tall ? 400 : 1000
    H = tall ? 540 : 470
    const d = Math.min(devicePixelRatio || 1, 2),
      s = r.width / W
    cv.width = Math.round(r.width * d)
    cv.height = Math.round(r.height * d)
    g.setTransform(d * s, 0, 0, d * s, 0, 0)
    const c = getComputedStyle(document.documentElement)
    col = { red: c.getPropertyValue('--red').trim(), cream: c.getPropertyValue('--cream').trim() }
    draw()
  }
  CH.forEach(([label], i) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.innerHTML = '<span>' + label + '</span><i></i>'
    b.onclick = () => {
      first = false
      chapter(i)
      t = playing ? 0 : DUR
      draw()
      run()
    }
    bar.append(b)
  })
  toggle.onclick = () => {
    playing = !playing
    if (!playing && raf) {
      cancelAnimationFrame(raf)
      raf = 0
    }
    run()
  }
  chapter(0)
  if (!playing) t = DUR
  new ResizeObserver(size).observe(cv)
  new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting
      run()
    },
    { threshold: 0.25 },
  ).observe(cv)
  document.addEventListener('visibilitychange', run)
}

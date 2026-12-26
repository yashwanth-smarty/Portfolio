export function initCad() {
  const lab = document.getElementById('lab')
  const names = [
    'Underground Routing',
    'Profile Generation',
    'Automated Stationing',
    'Layer Standards',
    'Text Height Audit',
    'Sheet Quantities',
  ]
  const desc = [
    'A rough guide becomes a route at a fixed distance from the road boundary. The designer can check the crossing and structure positions before applying the design.',
    'Survey readings from a CSV become a scaled side view with ground levels, buried lines, crossing utilities and depth measurements.',
    'Starting at the first structure, the tool follows connected spans, checks that each pole is connected and writes distances along the route.',
    'The tool compares drawing layers with project standards, corrects differences and records the previous and updated settings.',
    'The tool checks text heights against a drawing standard. It circles exceptions and lists affected sheets for manual review.',
    'The tool reads sheet numbers from the drawing, splits the measured length at each boundary and exports the quantities to CSV.',
  ]
  const stages = [
    [
      'Read the guide and road boundaries',
      'Preview the offset on both sides',
      'Align the crossing and place structures',
      'Preview ready for designer review',
    ],
    [
      'Read station and elevation data',
      'Set the grid and plot ground levels',
      'Place utilities, structures and dimensions',
      'Profile ready for review',
    ],
    [
      'Find the starting pole',
      'Follow connected spans',
      'Label each span and cumulative distance',
      'Connections checked · End station recorded',
    ],
    [
      'Read layer properties',
      'Compare with the project template',
      'Apply standard properties',
      'Changes recorded for three layers',
    ],
    [
      'Read text in each sheet',
      'Check against the 2.5 mm standard',
      'Circle out-of-tolerance text',
      'Two exceptions flagged for review',
    ],
    [
      'Read sheet numbers and boundaries',
      'Measure the first two sheets',
      'Measure the final sheet',
      'Sheet totals ready for CSV export',
    ],
  ]
  const ink = '#090d18',
    paper = '#edf3ff',
    blue = '#739fff',
    muted = '#94a8c2',
    dim = '#445572',
    green = '#62e1c5',
    gold = '#ffd087',
    red = '#ff826e'
  const seq = (n, f) => Array.from({ length: n }, (_, j) => f(j)).join('')
  const pts = (a) => 'M' + a.map((q) => q.join(',')).join('L')
  const path = (d, c = muted, w = 1, dash = '') =>
    `<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash || 'none'}" stroke-linejoin="round" fill="none"/>`
  const rect = (x, y, w, h, c = dim, b = 'none') =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${b}" stroke="${c}"/>`
  const text = (x, y, s, c = paper, size = 13, anchor = 'start') =>
    `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" stroke="${ink}" stroke-width="3" paint-order="stroke" fill="${c}">${s}</text>`
  const circle = (x, y, r, c, b = 'none', w = 1.6) =>
    `<circle cx="${x}" cy="${y}" r="${r}" stroke="${c}" fill="${b}" stroke-width="${w}"/>`
  const move = (x, y, a, s) => `<g transform="translate(${x} ${y}) rotate(${a})">${s}</g>`
  function drawing(i, thumb = false) {
    const events = []
    function appear(start, s, d = 0.055, type = 'fade') {
      if (thumb) return type === 'out' ? '' : s
      events.push([start, d, type])
      return '<g data-anim="' + type + '">' + s + '</g>'
    }
    const trace = (a, d, points, c, w) =>
      appear(
        a,
        `<path d="${pts(points)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" pathLength="1" stroke-dasharray="1 1"/>`,
        d,
        'trace',
      )
    let s =
      rect(0, 0, 1120, 570, ink, ink) +
      seq(56, (k) => path('M' + k * 20 + ' 0v570', '#152038', 0.7)) +
      seq(29, (k) => path('M0 ' + k * 20 + 'h1120', '#152038', 0.7))
    const view = i === 1 ? 1090 : 789
    s +=
      text(
        24,
        31,
        [
          'C-101   /   ROUTE PLAN',
          'C-201   /   LONGITUDINAL PROFILE',
          'C-301   /   AERIAL PLAN',
          'QC-01   /   LAYER REVIEW',
          'QC-02   /   ANNOTATION REVIEW',
          'Q-01   /   CABLE LENGTHS',
        ][i],
        muted,
        14,
      ) +
      text(1096, 31, 'SAMPLE DRAWING', muted, 13, 'end') +
      path('M20 48H1100M20 521H1100', dim)
    if (i !== 1)
      s +=
        path('M804 60V510', dim) +
        move(749, 97, 0, path('M0 22V-11L-6 4L0 0L6 4L0 -11', paper, 1.5) + text(-4, -18, 'N'))
    const log = (y, a, b, c = green) => text(828, y, a, paper, 14) + text(828, y + 23, b, c, 13)
    if (i === 1) {
      let vals = [
        108.4, 108.8, 109.4, 109.1, 108.6, 108.2, 107.8, 107.4, 107.6, 108.3, 108.9, 109.7, 109.9,
        110.4, 110.2, 109.6, 109.4,
      ]
      const X = (j) => 100 + 60 * j,
        Y = (v) => 380 - (v - 101) * 28
      const station = (n) => Math.floor(n / 100) + '+' + String(n % 100).padStart(2, '0')
      const ground = vals.map((v, k) => [X(k), Y(v)]),
        duct = vals.map((v, k) => [
          X(k),
          Y(v - [4, 4, 4, 4.5, 5, 5, 4.5, 4, 4, 4, 4.5, 5, 5, 4, 4, 4, 4][k]),
        ])
      s += appear(
        0,
        seq(
          11,
          (j) =>
            path('M100 ' + Y(j + 101) + 'H1060', dim) +
            text(87, Y(j + 101) + 5, j + 101, muted, 12, 'end'),
        ) +
          seq(81, (j) =>
            path('M' + (100 + 12 * j) + ' 100V380', j % 5 ? '#263750' : dim, j % 5 ? 0.6 : 1),
          ) +
          rect(100, 100, 960, 280, muted),
        0.17,
      )
      s +=
        rect(20, 398, 1040, 100) +
        text(28, 420, 'STA.', blue) +
        text(28, 452, 'GRD.', muted) +
        text(28, 485, 'DUCT', green) +
        path('M20 430H1060M20 462H1060', dim)
      for (let k = 0; k < 17; k += 2)
        s +=
          appear(
            0.02 + k * 0.009,
            text(X(k), 420, station(k * 25), blue, 12, 'middle') +
              text(X(k), 452, vals[k].toFixed(2), paper, 12, 'middle'),
          ) +
          appear(
            0.43 + k * 0.018,
            text(X(k), 485, (101 + (380 - duct[k][1]) / 28).toFixed(2), green, 12, 'middle'),
          )
      s += trace(0.16, 0.24, ground, paper, 2.5) + trace(0.39, 0.29, duct, green, 3)
      for (let k of [2, 8, 14]) {
        let x = X(k),
          y = ground[k][1],
          z = duct[k][1]
        s += appear(
          0.53 + k * 0.023,
          rect(x - 8, y, 16, z - y, blue, ink) +
            path(
              'M' + (x - 12) + ' ' + y + 'h24M' + (x + 12) + ' ' + y + 'h24v' + (z - y) + 'h-24',
              blue,
              2,
            ) +
            text(x + 41, (y + z) / 2, '4.0 ft', blue) +
            text(x, 85, 'HH · ' + station(k * 25), paper, 13, 'middle') +
            path('M' + x + ' 90V' + y, muted, 1, '4 4'),
        )
      }
      for (let [k, n] of [
        [5, 'WATER'],
        [11, 'GAS'],
      ]) {
        let x = X(k),
          y = ground[k][1] + 64
        s += appear(
          0.74 + k * 0.014,
          circle(x, y, 8, gold, ink) +
            path('M' + x + ' ' + (y + 8) + 'V347h22', gold) +
            text(x + 28, 352, n, gold),
        )
      }
      s += appear(
        0.91,
        path('M460 108V330M520 108V330M580 108V330', muted, 1, '6 6') +
          text(520, 122, 'ROW   CL   ROW', muted, 12, 'middle'),
      )
      s +=
        text(24, 550, 'CSV   /   17 readings     ·     25 ft spacing', muted) +
        text(640, 550, 'GROUND', paper) +
        text(756, 550, 'PROPOSED DUCT', green) +
        text(945, 550, 'UTILITY', gold)
    } else {
      const center = (x) => 268 + 50 * Math.sin(x / 108) + 20 * Math.cos(x / 54)
      const curve = (offset, x0 = 26, x1 = 778) =>
        Array.from({ length: Math.round((x1 - x0) / 4) + 1 }, (_, k) => {
          let x = x0 + ((x1 - x0) * k) / Math.round((x1 - x0) / 4)
          return [x, center(x) + offset]
        })
      const angle = (x) => (Math.atan((center(x + 1) - center(x - 1)) / 2) * 180) / Math.PI
      const region = i === 4 || i === 5
      const layer = i === 3
      for (let k = 0; k < 12; k++) {
        let x = 56 + k * 62
        if (k === 6) continue
        for (let sign of [-1, 1]) {
          let y = center(x) + sign * 74,
            l = sign < 0 ? Math.min(115, y - 74) : Math.min(120, 488 - y)
          s +=
            move(
              x,
              y,
              0,
              `<g transform="scale(1 ${sign})">` +
                path('M-30 0v' + l + 'h60V0', dim) +
                rect(-19, 27, 38, l - 40, dim, '#111e32') +
                path('M-10 0V27M0 0V27M-19 40H19M8 27v13', dim) +
                circle(19, 15, 5, dim) +
                path('M15 15h8M19 11v8', dim) +
                '</g>',
            ) + text(x - 15, y + sign * 17 + 4, 100 + k + (sign > 0 ? 12 : 0), muted, 10)
        }
      }
      s +=
        rect(396, 59, 60, 450, ink, ink) +
        path('M396 60V508M456 60V508M408 60V508M444 60V508', dim) +
        path('M426 60V508', muted, 1, '12 5 2 5') +
        move(435, 179, -90, text(0, 0, 'ASH ST', muted, 12))
      const lines = [[-59, 59], [-35, 35], [0]]
      lines.forEach((offsets, n) => {
        let d = offsets.map((v) => pts(curve(v, 26, 396)) + pts(curve(v, 456, 778))).join('')
        let fixed = path(d, [blue, muted, paper][n], [1.4, 1.2, 1][n], ['', '', '14 6 2 6'][n])
        if (layer) {
          let t = 0.32 + n * 0.22
          s +=
            appear(
              t,
              path(d, [red, muted, paper][n], [1.4, 3, 1][n], ['', '', ''][n]),
              0.1,
              'out',
            ) + appear(t, fixed, 0.1)
        } else s += fixed
      })
      s += move(143, center(143) - 9, angle(143), text(0, 0, 'WILLOW DRIVE', paper, 12))
      let route = curve(-48)
      if (i === 0) {
        const off = (x, side) => {
          let a = (angle(x) * Math.PI) / 180
          return [x - 4 * side * Math.sin(a), center(x) + side * (59 + 4 * Math.cos(a))]
        }
        const row = (x, n, side) => Array.from({ length: n }, (_, k) => off(x + 4 * k, side))
        route = [...row(28, 57, -1), ...row(252, 61, 1), ...row(492, 72, -1)]
        s +=
          path(pts(route.map(([x, y], k) => [x, y + 7 * Math.sin(k * 0.18)])), gold, 1.7, '8 5') +
          trace(0.12, 0.54, route, green, 3.6)
        let anchors = [0, 30, 56, 57, 87, 117, 118, 149, 189]
        anchors.forEach((k, n) => {
          let [x, y] = route[k],
            dir = y < center(x) ? -1 : 1
          s += appear(
            0.48 + n * 0.053,
            move(
              x,
              y,
              angle(x),
              rect(-7, -5, 14, 10, paper, ink) + path('M-5 0h10M0 -4v8', green),
            ) +
              path('M' + x + ' ' + y + 'v' + dir * 27, green) +
              text(x + (n === 0 ? 3 : -14), y + dir * 39 + 4, 'H' + (n + 1), green, 12),
          )
        })
        s +=
          text(828, 90, 'DESIGN PREVIEW', blue) +
          log(135, 'Road boundary', 'Offset · 4 ft') +
          appear(0.24, log(210, 'Crossing 01', 'Aligned to road')) +
          appear(0.57, log(285, 'Crossing 02', 'Aligned to road')) +
          appear(0.94, log(360, 'Structures', '9 handholes')) +
          text(828, 470, 'Review before applying', muted)
      } else if (i === 2) {
        const poles = [32, 131, 223, 340, 479, 583, 685, 771].map((x) => [x, center(x) - 53])
        s += path(pts(poles), muted, 1.5) + text(828, 91, 'SPAN       LENGTH', blue)
        let total = 0
        poles.forEach(([x, y], k) => {
          s +=
            circle(x, y, 6, paper, ink) +
            path('M' + (x - 4) + ' ' + (y - 4) + 'l8 8m0 -8l-8 8', paper)
          if (k) {
            let [a, b] = poles[k - 1],
              len = Math.round(Math.hypot(x - a, y - b))
            total += len
            s +=
              trace(
                0.08 + (k - 1) * 0.103,
                0.103,
                [
                  [a, b],
                  [x, y],
                ],
                green,
                3,
              ) +
              appear(
                0.15 + (k - 1) * 0.103,
                move(
                  (x + a) / 2,
                  (y + b) / 2,
                  (Math.atan2(y - b, x - a) * 180) / Math.PI,
                  text(0, -9, len + ' ft', green, 12, 'middle'),
                ) +
                  text(828, 104 + k * 37, 'P' + k + '–P' + (k + 1), muted) +
                  text(1040, 104 + k * 37, len + ' ft', paper, 14, 'end'),
              )
          }
          let dx = k === 7 ? -64 : k === 0 ? 8 : -27
          s += appear(
            0.06 + k * 0.112,
            circle(x, y, 9, green) +
              path('M' + x + ' ' + (y - 9) + 'v-38h' + dx, green) +
              text(
                x + dx,
                y - 54,
                'P' +
                  (k + 1) +
                  '  ' +
                  Math.floor(total / 100) +
                  '+' +
                  String(total % 100).padStart(2, '0'),
                paper,
                12,
              ),
          )
        })
        s += appear(0.91, log(422, 'Total length', total + ' ft'))
      } else if (layer) {
        s += text(828, 90, 'CHANGE LOG', blue)
        ;[
          ['ROW', 'Colour', 'Red → Blue'],
          ['PAVEMENT', 'Lineweight', '0.50 → 0.20 mm'],
          ['CENTERLINE', 'Linetype', 'Solid → Center'],
        ].forEach(([a, b, c], k) => {
          let y = 145 + k * 106
          s +=
            text(828, y, a) +
            text(828, y + 22, b, muted) +
            appear(0.32 + k * 0.22, text(828, y + 48, c, green), 0.1)
        })
        s += appear(0.9, text(828, 481, '3 layers corrected', green))
      } else if (region) {
        const boundaries = [26, 246, 526, 778]
        s += path(pts(route), i === 5 ? muted : green, 2)
        let lengths = []
        for (let k = 0; k < 3; k++) {
          let a = boundaries[k],
            b = boundaries[k + 1],
            part = curve(-48, a, b)
          s += rect(a, 64, b - a, 437, blue) + text(a + 8, 86, 'SHEET ' + (11 + k), blue)
          if (i === 5) {
            let len = part
              .slice(1)
              .reduce((sum, [x, y], j) => sum + Math.hypot(x - part[j][0], y - part[j][1]), 0)
            lengths.push(Math.round(len * 100))
            s +=
              trace(0.12 + k * 0.23, 0.23, part, [green, gold, blue][k], 4) +
              appear(
                0.34 + k * 0.23,
                text(828, 166 + k * 71, 'S-' + (11 + k)) +
                  text(1080, 166 + k * 71, len.toFixed(2) + ' ft', green, 14, 'end') +
                  text((a + b) / 2, 462, len.toFixed(2) + ' ft', paper, 14, 'middle'),
              )
          } else {
            for (let j = 0; j < 3; j++) {
              let x = a + 46 + (j * (b - a - 92)) / 2,
                y = center(x) + (j === 1 ? 96 : -96),
                bad = j === 1 && k !== 1
              s +=
                path('M' + x + ' ' + (center(x) - 48) + 'L' + x + ' ' + y, muted, 1, '3 4') +
                text(x, y, 'MH-' + (k * 3 + j + 1), paper, bad ? 20 : 13, 'middle')
              if (bad) s += appear(0.19 + k * 0.255, circle(x, y - 7, 35, red), 0.08)
            }
            s += appear(
              0.28 + k * 0.24,
              log(
                148 + k * 95,
                'SHEET ' + (11 + k),
                k === 1 ? 'PASS · 3 checked' : 'FAIL · MH-' + (k * 3 + 2) + ' / 4 mm',
                k === 1 ? green : red,
              ),
            )
          }
        }
        if (i === 5)
          s +=
            text(828, 98, 'SHEET        LENGTH', blue) +
            path('M828 349H1080') +
            appear(
              0.88,
              log(395, 'Total length', (lengths.reduce((v, w) => v + w) / 100).toFixed(2) + ' ft') +
                text(828, 480, 'SheetLengths.csv', blue),
            )
        else
          s +=
            text(828, 90, 'STANDARD · 2.5 mm', blue) +
            appear(0.86, text(828, 453, '2 labels need review', red))
      }
      s += text(
        24,
        550,
        [
          'GUIDE  /  DASHED     ·     ROUTE  /  MINT',
          '',
          'AERIAL SPANS    ·    STATIONS IN FEET',
          'PROJECT TEMPLATE    /    LINE PROPERTIES',
          'TEXT HEIGHT    /    EXCEPTIONS CIRCLED',
          'GRID BOUNDARIES    /    LINEAR FEET',
        ][i],
        muted,
        13,
      )
    }
    return {
      svg: `<svg viewBox="0 0 1120 570" role="img" aria-label="${names[i]} sample" font-family="monospace">${s}</svg>`,
      events,
    }
  }
  let frame,
    index,
    play,
    advance,
    previousTime = 0,
    inView = true
  const cache = [],
    tiles = document.createElement('div')
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  function schedule() {
    if (advance && inView && !document.hidden && !frame) frame = requestAnimationFrame(advance)
  }
  function visibility() {
    if (!inView || document.hidden) {
      cancelAnimationFrame(frame)
      frame = 0
      previousTime = 0
    } else schedule()
  }
  new IntersectionObserver(([e]) => {
    inView = e.isIntersecting
    visibility()
  }).observe(lab)
  document.addEventListener('visibilitychange', visibility)
  function thumb(k) {
    const svg = drawing(k, true).svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')
    return (
      '<img alt="" width="1120" height="570" decoding="async" src="data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(svg) +
      '">'
    )
  }
  const group = (k) => (k < 3 ? 'Production' : 'Quality control & reporting')
  function gallery() {
    cancelAnimationFrame(frame)
    frame = 0
    advance = null
    if (!tiles.firstChild) {
      const set = (k) =>
        '<div class="cap"><b>' +
        group(k) +
        '</b><small>' +
        (k ? '' : 'Interactive preview · Sample drawings') +
        '</small></div><div class="tiles">' +
        seq(
          3,
          (j) =>
            '<button type="button" data-tool="' +
            (k + j) +
            '">' +
            thumb(k + j) +
            '<span>' +
            names[k + j] +
            '<b aria-hidden="true">↗</b></span></button>',
        ) +
        '</div>'
      tiles.innerHTML =
        set(0) +
        '<details><summary>3 more demos: quality checks and reporting</summary>' +
        set(3) +
        '</details>'
    }
    lab.replaceChildren(tiles)
    if (index >= 3) tiles.querySelector('details').open = true
    if (index != null) lab.querySelectorAll('button')[index].focus({ preventScroll: true })
  }
  const icon = (id, label, d) =>
    '<button class="icon" type="button" data-action="' +
    id +
    '" aria-label="' +
    label +
    '"><svg aria-hidden="true" viewBox="0 0 24 24">' +
    path(d, 'currentColor', 2) +
    '</svg></button>'
  const detail = (k, svg) =>
    '<div class="cap"><button type="button" data-action="back">← All tools</button><small>' +
    group(k) +
    ' · Sample drawing</small></div><h4>' +
    names[k] +
    '</h4><p>' +
    desc[k] +
    '</p><div class="viewport" tabindex="0">' +
    svg +
    '</div><progress max="1" value="0" aria-label="Animation progress"></progress><div class="cap"><span class="status" aria-live="polite">' +
    stages[k][3] +
    '</span><div class="controls">' +
    icon('again', 'Restart animation', 'M3 4v6h6M3 10a9 9 0 1 1 2 8') +
    icon('prev', 'Previous tool', 'M15 5l-7 7 7 7') +
    icon('next', 'Next tool', 'M9 5l7 7-7 7') +
    '</div></div><small class="hint">Swipe across the drawing for details.</small>'
  function reserve() {
    const probe = lab.cloneNode(false)
    probe.style.cssText =
      'position:absolute;visibility:hidden;margin:0;box-sizing:border-box;width:' +
      lab.offsetWidth +
      'px'
    lab.after(probe)
    let max = 0
    const blank = '<svg viewBox="0 0 1120 570"></svg>'
    probe.style.display = 'block'
    probe.innerHTML = seq(6, (k) => '<div style="display:flow-root">' + detail(k, blank) + '</div>')
    max =
      Math.max(...Array.from(probe.children, (v) => v.offsetHeight)) +
      2 * parseFloat(getComputedStyle(probe).paddingTop)
    probe.remove()
    lab.style.boxSizing = 'border-box'
  }
  let wide = 0
  new ResizeObserver(() => {
    if (lab.offsetWidth !== wide) {
      wide = lab.offsetWidth
      reserve()
    }
  }).observe(lab)
  function open(k) {
    cancelAnimationFrame(frame)
    index = k
    const { svg, events } = cache[k] || (cache[k] = drawing(k))
    lab.innerHTML = detail(k, svg)
    const nodes = lab.querySelectorAll('[data-anim]'),
      progress = lab.querySelector('progress'),
      status = lab.querySelector('.status')
    const reduced = media.matches
    play = () => {
      cancelAnimationFrame(frame)
      frame = 0
      previousTime = 0
      let stage = -1,
        elapsed = 0
      function animate(t) {
        frame = 0
        if (previousTime) elapsed += Math.min(64, Math.max(0, t - previousTime))
        previousTime = t
        const p = Math.min(1, elapsed / 6000)
        progress.value = p
        nodes.forEach((node, j) => {
          const [a, d, type] = events[j]
          let v = Math.min(1, Math.max(0, (p - a) / d))
          if (reduced) v = v >= 0.5 ? 1 : 0
          else v = v * v * (3 - 2 * v)
          if (node.last === v) return
          node.last = v
          if (type === 'trace') node.firstElementChild.style.strokeDashoffset = 1 - v
          else node.style.opacity = type === 'out' ? 1 - v : v
        })
        const n = p >= 1 ? 3 : p < 0.18 ? 0 : p < 0.55 ? 1 : 2
        if (stage !== n) {
          stage = n
          status.textContent = stages[k][stage]
        }
        if (p < 1) schedule()
        else advance = null
      }
      advance = animate
      animate(0)
    }
    play()
    lab.querySelector('button').focus({ preventScroll: true })
    if (lab.getBoundingClientRect().top < 0)
      lab.scrollIntoView({ block: 'start', behavior: reduced ? 'instant' : 'smooth' })
  }
  lab.addEventListener('click', (e) => {
    let button = e.target.closest('button')
    if (!button) return
    let { tool, action } = button.dataset
    if (tool !== undefined) open(Number(tool))
    else if (action === 'back') gallery()
    else if (action === 'again') play()
    else open((index + (action === 'prev' ? 5 : 1)) % 6)
  })
  gallery()
}

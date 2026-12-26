export function initTracker() {
  const el = document.getElementById('pt'),
    calm = matchMedia('(prefers-reduced-motion:reduce)').matches
  let role = 0,
    page = 0,
    group = 0,
    timer,
    observer
  const roles = ['Management', 'Team lead', 'Employee'],
    pages = [
      ['Dashboard', 'Master dashboard', 'Team status', 'Reports'],
      ['Work assignments', 'Team status', 'QC review'],
      ['My workspace', 'QC tasks'],
    ]
  const button = (key, label, on) =>
    `<button type="button" data-id="${key}" ${on === undefined ? '' : 'aria-pressed="' + on + '"'}>${label}</button>`
  const tabs = (list, key, n) =>
    '<div class="switch">' + list.map((v, i) => button(key + i, v, i === n)).join('') + '</div>'
  const tag = (v, c = '') => `<span class="pill ${c}">${v}</span>`
  const title = (h, desc) => `<h4>${h}</h4><div class="sub">${desc}</div>`
  const table = (name, heads, rows) =>
    `<div class="sheet"><b>${name}</b><div class="grid" tabindex="0" role="region" aria-label="${name}"><table><thead><tr>${heads
      .split('|')
      .map((v) => '<th>' + v + '</th>')
      .join(
        '',
      )}</tr></thead><tbody>${rows.map((r) => '<tr class="' + (r[0] === 'Total' ? 'total' : '') + '">' + r.map((v) => '<td>' + v + '</td>').join('') + '</tr>').join('')}</tbody></table></div></div>`
  const projects = [
    ['P041', 'Northgate', 28, 4, 12, 9, 16, 3, 1, 3],
    ['P052', 'Westfield', 23, 3, 9, 7, 14, 2, 1, 2],
    ['P067', 'Oak Park', 19, 2, 8, 7, 11, 1, 0, 1],
    ['P083', 'Riverside', 14, 1, 5, 4, 9, 2, 1, 1],
  ]
  const sums = projects[0].slice(2).map((_, i) => projects.reduce((s, r) => s + r[i + 2], 0))
  const labels = [
    'Total tasks',
    'Recv today',
    'In-hand',
    'Fresh',
    'Delivered',
    'Due today',
    'On hold',
    'Revision',
  ]
  const overview = () =>
    title('Daily Overview', 'Tuesday, 22 December  ·  All projects') +
    '<div class="metrics">' +
    labels
      .map(
        (l, i) =>
          `<div class="metric" style="--tone:${['#37465e', '#4e46ad', '#1e54b7', '#087659', '#126841', '#b63142', '#865411', '#ab4317'][i]}">${l}<b>${sums[i]}</b></div>`,
      )
      .join('') +
    '</div>' +
    table(
      'Project-wise breakdown',
      'P.Code|Project name|Total|Recv today|In-hand|Fresh|Deliv.|Due today|Hold|Rev.',
      [...projects, ['Total', '4 projects', ...sums]],
    ) +
    '<div class="line">' +
    tag('50 delivered · 34 in hand') +
    button('jobs', 'View task details →') +
    '</div>'
  const jobs = () =>
    title('Master Dashboard', 'Selected tasks · Production, review and client delivery') +
    table(
      'Task status',
      'Task ID|Project|Work type|Assigned to|Est.|Spent|QC status|Delivery|Client approval',
      [
        [
          'T-106',
          'Northgate',
          'Plan set',
          'Anika',
          '6:00',
          '5:40',
          tag('Approved', 'ok'),
          '22 Dec',
          tag('Pending', 'warn'),
        ],
        ['T-112', 'Westfield', 'Profile', 'Mira', '4:00', '3:25', tag('In QC'), '—', '—'],
        ['T-118', 'Oak Park', 'Basemap', 'Dev', '5:00', '4:10', tag('Pending PE'), '—', '—'],
        ['T-121', 'Riverside', 'Layout', 'Anika', '3:00', '2:15', tag('Pending PE'), '—', '—'],
        [
          'T-097',
          'Northgate',
          'Plan set',
          'Ravi',
          '7:00',
          '6:50',
          tag('Approved', 'ok'),
          '21 Dec',
          tag('Approved', 'ok'),
        ],
      ],
    ) +
    '<div class="notice"><b>T-106 · Northgate</b> &nbsp; Internal QC cleared. Delivered on 22 Dec, awaiting client approval.</div>'
  const team = () =>
    title('Team Status', 'Day shift · Selected team members') +
    table(
      'Production engineers',
      'Engineer|Allocated project|Working project|Presence|Status|First in|Working hrs|Idle hrs',
      [
        [
          'Anika',
          'Northgate',
          'Riverside',
          'Present',
          tag('Working', 'ok'),
          '08:45',
          '06:10',
          '00:25',
        ],
        [
          'Mira',
          'Westfield',
          'Westfield',
          'Present',
          tag('Idle', 'warn'),
          '09:05',
          '05:25',
          '00:50',
        ],
        ['Dev', 'Oak Park', 'Oak Park', 'Present', tag('Working', 'ok'), '09:00', '05:55', '00:30'],
        [
          'Ravi',
          'Northgate',
          'Northgate',
          'Present',
          tag('Working', 'ok'),
          '08:55',
          '06:00',
          '00:30',
        ],
      ],
    )
  const reports = () =>
    title('Reports', '22 December · Hours and minutes · Four-person sample') +
    tabs(['Person-wise', 'Task-wise'], 'g', group) +
    table(
      group ? 'Time by task' : 'Time by engineer',
      group ? 'Task ID|Project|Engineer|Working hrs' : 'Engineer|Working hrs|Idle hrs',
      group
        ? [
            ['T-106', 'Northgate', 'Anika', '03:55'],
            ['T-121', 'Riverside', 'Anika', '02:15'],
            ['T-112', 'Westfield', 'Mira', '03:25'],
            ['T-128', 'Westfield', 'Mira', '02:00'],
            ['T-118', 'Oak Park', 'Dev', '04:10'],
            ['T-130', 'Oak Park', 'Dev', '01:45'],
            ['T-134', 'Northgate', 'Ravi', '06:00'],
            ['Total', '', '', '23:30'],
          ]
        : [
            ['Anika', '06:10', '00:25'],
            ['Mira', '05:25', '00:50'],
            ['Dev', '05:55', '00:30'],
            ['Ravi', '06:00', '00:30'],
            ['Total', '23:30', '02:15'],
          ],
    )
  const lead = () =>
    title('Work Assignments', '22 December · Upcoming deliveries') +
    table(
      'Assigned work',
      'Task ID|Project|Work type|Priority|Assignee|Estimated|Spent|Delivery|Status',
      [
        [
          'T-121',
          'Riverside',
          'Layout',
          tag('High', 'warn'),
          'Anika',
          '03:00',
          '02:15',
          '22 Dec',
          tag('In progress'),
        ],
        [
          'T-112',
          'Westfield',
          'Profile',
          tag('High', 'warn'),
          'Mira',
          '04:00',
          '03:25',
          '22 Dec',
          tag('In QC'),
        ],
        [
          'T-118',
          'Oak Park',
          'Basemap',
          'Medium',
          'Dev',
          '05:00',
          '04:10',
          '23 Dec',
          tag('In progress'),
        ],
        [
          'T-125',
          'Northgate',
          'Revision',
          'Medium',
          'Anika',
          '02:00',
          '—',
          '23 Dec',
          tag('Assigned'),
        ],
      ],
    ) +
    button('team', 'View team status →')
  const qc = () =>
    title('QC Review', 'Selected tasks · Internal review') +
    table('Review queue', 'Task ID|Project|Engineer|Work type|QC status|Remarks', [
      ['T-112', 'Westfield', 'Mira', 'Profile', tag('In QC'), 'Check elevations'],
      ['T-106', 'Northgate', 'Anika', 'Plan set', tag('Approved', 'ok'), 'Cleared for delivery'],
      ['T-097', 'Northgate', 'Ravi', 'Plan set', tag('Approved', 'ok'), 'Revision checked'],
    ])
  const employee = () =>
    title('My Workspace', 'Anika · Production engineer · 22 December') +
    table('My assignments', 'Task ID|Project|Work type|Priority|Estimated|Spent|Status', [
      ['T-121', 'Riverside', 'Layout', tag('High', 'warn'), '03:00', '02:15', tag('In progress')],
      ['T-125', 'Northgate', 'Revision', 'Medium', '02:00', '—', tag('Assigned')],
      ['T-106', 'Northgate', 'Plan set', 'High', '06:00', '05:40', tag('Completed', 'ok')],
    ]) +
    '<div class="notice"><b>Current task · T-121</b><br>Riverside · Layout &nbsp; / &nbsp; 2 h 15 min spent of 3 h estimated</div>'
  const myqc = () =>
    title('My Workspace', 'Anika · QC tasks') +
    table('Assigned for review', 'Task ID|Project|Work type|Production engineer|Status|Remarks', [
      ['T-112', 'Westfield', 'Profile', 'Mira', tag('In QC'), 'Check elevations'],
    ])
  const views = [
    [overview, jobs, team, reports],
    [lead, team, qc],
    [employee, myqc],
  ]
  const screen = () =>
    '<div class="line">' +
    tabs(roles, 'r', role) +
    '<button type="button" data-id="replay" aria-label="Restart dashboard introduction"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4v6h6M3 10a9 9 0 1 1 2 8"/></svg></button>' +
    '</div><div class="shell"><div class="line top"><div class="brand">Project Tracker</div>' +
    tabs(pages[role], 'p', page) +
    '<small>Interactive preview · Sample data</small></div><div class="body">' +
    views[role][page]() +
    '</div></div>'
  const draw = () => {
    el.innerHTML = screen()
  }
  function reserve() {
    const probe = el.cloneNode(false),
      keep = [role, page, group]
    probe.style.cssText =
      'position:absolute;visibility:hidden;margin:0;box-sizing:border-box;width:' +
      el.offsetWidth +
      'px'
    el.after(probe)
    let max = 0
    const samples = []
    views.forEach((list, r) =>
      list.forEach((_, p) => {
        role = r
        page = p
        group = 0
        samples.push('<div style="display:flow-root">' + screen() + '</div>')
      }),
    )
    probe.innerHTML = samples.join('')
    max =
      Math.max(...Array.from(probe.children, (v) => v.offsetHeight)) +
      2 * parseFloat(getComputedStyle(probe).paddingTop)
    probe.remove()
    ;[role, page, group] = keep
    el.style.boxSizing = 'border-box'
  }
  let wide = 0
  new ResizeObserver(() => {
    if (el.offsetWidth !== wide) {
      wide = el.offsetWidth
      reserve()
    }
  }).observe(el)
  function merge() {
    clearTimeout(timer)
    observer?.disconnect()
    el.querySelector('.source')?.parentElement.classList.add('merge')
    timer = setTimeout(draw, calm ? 0 : 650)
  }
  function intro() {
    el.innerHTML =
      '<div class="line"><b>Before Project Tracker</b>' +
      button('skip', 'Explore dashboard →') +
      '</div><div class="shell"><div class="body">' +
      title('One task, three records', 'Northgate · T-106 · Illustrative example') +
      '<div class="source">' +
      [
        ['Excel', 'Plan set · Anika', 'Estimate · 6 h'],
        ['Smartsheet', 'QC approved', 'Time spent · 5 h 40 min'],
        ['Manual report', 'Delivered · 22 Dec', 'Client approval pending'],
      ]
        .map(
          ([a, b, c]) => '<div><b>' + a + '</b><span>' + b + '</span><span>' + c + '</span></div>',
        )
        .join('') +
      '</div></div></div>'
    if (!calm) {
      observer = new IntersectionObserver(
        ([e]) => {
          clearTimeout(timer)
          if (e.isIntersecting) timer = setTimeout(merge, 2400)
        },
        { threshold: 0.18 },
      )
      observer.observe(el)
    }
  }
  el.onclick = (e) => {
    const b = e.target.closest('button')
    if (!b) return
    clearTimeout(timer)
    observer?.disconnect()
    let id = b.dataset.id
    if (id === 'replay') {
      role = page = group = 0
      intro()
      id = 'skip'
    } else {
      if (id[0] === 'r') {
        role = +id[1]
        page = group = 0
      }
      if (id[0] === 'p') page = +id[1]
      if (id[0] === 'g') group = +id[1]
      if (id === 'jobs' || id === 'team') {
        page = 1
        id = 'p1'
      }
      if (id === 'skip') {
        role = page = group = 0
        id = 'r0'
      }
      draw()
    }
    el.querySelector('[data-id="' + id + '"]')?.focus({ preventScroll: true })
  }
  if (calm) draw()
  else intro()
}

export function initNavigation() {
  const theme = document.getElementById('theme')
  const root = document.documentElement
  const menu = document.getElementById('menu')
  const header = document.querySelector('.site-header')
  const links = [...document.querySelectorAll('#links a')]
  const sections = links.map((link) => document.querySelector(link.hash))
  theme.setAttribute('aria-pressed', root.dataset.theme === 'light')
  theme.addEventListener('click', () => {
    const light = root.dataset.theme !== 'light'
    root.dataset.theme = light ? 'light' : 'dark'
    theme.setAttribute('aria-pressed', light)
    window.dispatchEvent(new Event('themechange'))
    try {
      localStorage.setItem('theme', root.dataset.theme)
    } catch {
      // The switch still works when storage is unavailable.
    }
  })
  function closeMenu() {
    menu.setAttribute('aria-expanded', 'false')
  }
  menu.addEventListener('click', () => {
    menu.setAttribute('aria-expanded', menu.getAttribute('aria-expanded') !== 'true')
  })
  document.addEventListener('click', (event) => {
    if (!menu.contains(event.target) && !theme.contains(event.target)) closeMenu()
  })
  header.addEventListener('focusout', (event) => {
    if (!header.contains(event.relatedTarget)) closeMenu()
  })
  header.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      closeMenu()
      menu.focus()
    }
  })
  let current = -1
  function highlight() {
    const limit = header.offsetHeight + Math.min(160, innerHeight * 0.24)
    const index = sections.findLastIndex((section) => section.getBoundingClientRect().top <= limit)
    if (current === index) return
    links[current]?.removeAttribute('aria-current')
    links[index]?.setAttribute('aria-current', 'location')
    current = index
  }
  window.addEventListener('scroll', highlight, { passive: true })
  window.addEventListener('resize', highlight)
  highlight()
}

export function initSections() {
  const clock = document.getElementById('clock')
  const year = document.getElementById('year')
  const timezone = 'Asia/Kolkata'
  const timeFormat = new Intl.DateTimeFormat('en-IN', {
    timeZone: timezone,
    hour: 'numeric',
    minute: '2-digit',
  })
  const yearFormat = new Intl.DateTimeFormat('en-IN', { timeZone: timezone, year: 'numeric' })
  function updateTime() {
    const now = new Date()
    clock.textContent = timeFormat.format(now)
    clock.dateTime = now.toISOString()
    year.textContent = yearFormat.format(now)
  }
  updateTime()
  setInterval(updateTime, 10000)

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const stats = document.querySelector('.stats')
  const counters = [...stats.querySelectorAll('dd')].map((element) => ({
    element,
    value: parseInt(element.textContent, 10),
  }))
  function count(start) {
    function step(time) {
      const progress = Math.max(0, Math.min(1, (time - start) / 950))
      for (const { element, value } of counters) {
        element.textContent = Math.round(value * (1 - (1 - progress) ** 3)) + '+'
      }
      if (progress < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      observer.unobserve(entry.target)
      entry.target.classList.add('seen')
      if (entry.target === stats) count(performance.now())
    }
  })
  document.querySelectorAll('.rv').forEach((element) => observer.observe(element))
}

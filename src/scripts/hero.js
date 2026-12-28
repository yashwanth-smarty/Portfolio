export function initHero() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const canvas = document.getElementById('c0')
  const title = canvas.parentElement
  const lines = [...title.querySelectorAll('span')]
  const field = document.querySelector('.field')
  const photo = field.parentElement
  const context = field.getContext('2d')
  const dots = Array.from({ length: 620 }, () => ({
    x: Math.random(),
    y: Math.random(),
    size: Math.random() * 1.8 + 0.6,
  }))
  let pointer
  let frame = 0
  function renderField() {
    frame = 0
    const width = field.clientWidth
    const height = field.clientHeight
    const ratio = Math.min(devicePixelRatio, 2)
    if (field.width !== Math.round(width * ratio) || field.height !== Math.round(height * ratio)) {
      field.width = Math.round(width * ratio)
      field.height = Math.round(height * ratio)
    }
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    context.clearRect(0, 0, width, height)
    context.fillStyle = getComputedStyle(photo).getPropertyValue('--accent')
    for (const dot of dots) {
      const x = dot.x * width
      const y = dot.y * height
      const dx = pointer ? x - pointer.x : 0
      const dy = pointer ? y - pointer.y : 0
      const strength = pointer ? Math.max(0, 1 - Math.hypot(dx, dy) / 108) : 0
      context.globalAlpha = Math.min(1, 0.22 * dot.size + strength)
      context.fillRect(x + dx * strength, y + dy * strength, dot.size, dot.size)
    }
  }
  function queueField() {
    if (!frame) frame = requestAnimationFrame(renderField)
  }
  photo.addEventListener('pointermove', (event) => {
    if (reduced.matches) return
    const bounds = field.getBoundingClientRect()
    pointer = { x: event.clientX - bounds.left, y: event.clientY - bounds.top }
    queueField()
  })
  photo.addEventListener('pointerleave', () => {
    pointer = null
    queueField()
  })
  new ResizeObserver(queueField).observe(field)
  window.addEventListener('themechange', queueField)
  if (reduced.matches || scrollY > innerHeight) return

  // Sample the rendered heading at its real line breaks, then fade into the same HTML.
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return
  const bounds = canvas.getBoundingClientRect()
  canvas.width = Math.round(bounds.width)
  canvas.height = Math.round(bounds.height)
  const style = getComputedStyle(title)
  const size = parseFloat(style.fontSize)
  ctx.font = style.fontWeight + ' ' + style.fontSize + ' ' + style.fontFamily
  ctx.letterSpacing = style.letterSpacing
  for (const line of lines) {
    const box = line.getBoundingClientRect()
    const metrics = ctx.measureText(line.textContent)
    const baseline =
      (box.height + metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) / 2
    ctx.fillText(line.textContent, box.left - bounds.left, box.top - bounds.top + baseline)
  }
  const { width, height } = canvas
  if (!width || !height) return
  const mask = ctx.getImageData(0, 0, width, height).data
  const spacing = Math.max(2, Math.round(size / 22))
  const particles = []
  for (let y = 0; y < height; y += spacing) {
    for (let x = 0; x < width; x += spacing) {
      if (mask[(y * width + x) * 4 + 3] > 120) {
        particles.push({
          x,
          y,
          dx: (Math.random() - 0.5) * width,
          dy: (Math.random() - 0.5) * height,
          delay: (x / width) * 0.25 + Math.random() * 0.15,
        })
      }
    }
  }
  ctx.clearRect(0, 0, width, height)
  if (!particles.length) return
  for (const line of lines) line.style.opacity = 0
  const start = performance.now()
  function assemble(time) {
    const progress = Math.max(0, Math.min(1, (time - start) / 1620))
    if (progress >= 1 || reduced.matches || canvas.clientWidth !== width) {
      for (const line of lines) line.style.removeProperty('opacity')
      canvas.hidden = true
      return
    }
    const reveal = Math.max(0, (progress - 0.64) / 0.36)
    for (const line of lines) line.style.opacity = reveal
    ctx.clearRect(0, 0, width, height)
    ctx.globalAlpha = 1 - reveal
    ctx.fillStyle = getComputedStyle(title).color
    for (const dot of particles) {
      const distance = (1 - Math.min(1, Math.max(0, (progress - dot.delay) / 0.46))) ** 3
      ctx.fillRect(
        dot.x + distance * dot.dx,
        dot.y + distance * dot.dy,
        spacing * 0.8,
        spacing * 0.8,
      )
    }
    requestAnimationFrame(assemble)
  }
  requestAnimationFrame(assemble)
}

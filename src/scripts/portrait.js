export function initPortrait() {
  const page = document.querySelector('.photo'),
    i = 5
  const c = page.querySelector('canvas'),
    img = page.querySelector('img')
  if (!c) return
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    img.style.opacity = 1
    return
  }
  let frame,
    start,
    active = false,
    ready = false
  const g = c.getContext('2d'),
    n = i === 5 ? 72 : 96
  function setup() {
    if (!active || !ready) return
    cancelAnimationFrame(frame)
    const w = (c.width = Math.round(c.clientWidth * 1.6)),
      h = (c.height = Math.round(c.clientHeight * 1.6))
    if (!w || !h) return
    const a = document.createElement('canvas')
    a.width = n
    a.height = n
    const ctx = a.getContext('2d'),
      s = Math.max(w / img.naturalWidth, h / img.naturalHeight),
      iw = img.naturalWidth * s,
      ih = img.naturalHeight * s
    ctx.drawImage(
      img,
      ((w - iw) * 0.82 * n) / w,
      ((h - ih) * 0.34 * n) / h,
      (iw * n) / w,
      (ih * n) / h,
    )
    const pixels = ctx.getImageData(0, 0, n, n).data
    const dots = Array.from({ length: n * n }, (_, j) => {
      const x = j % n,
        y = Math.floor(j / n),
        l = pixels[j * 4 + 1] / 255
      return [
        i === 5 ? w * (0.17 + (0.66 * (x % 12)) / 11) : w * (0.5 + 0.48 * Math.cos(j * 17)),
        i === 5 ? h * (0.17 + (0.66 * (y % 12)) / 11) : h * (0.5 + 0.48 * Math.sin(j * 13)),
        (w * (x + 0.5)) / n,
        (h * (y + 0.5)) / n,
        1 - l * 0.92,
        ((x + y) / n) * 0.13,
      ]
    })
    page.classList.remove('revealed')
    start = performance.now()
    img.style.opacity = 0
    c.style.opacity = 1
    function paint(t) {
      const f = (t - start) / 1950,
        q = Math.min(1, Math.max(0, (f - 0.63) / 0.37))
      g.clearRect(0, 0, w, h)
      g.fillStyle = '#10285c'
      for (const [x, y, u, v, l, d] of dots) {
        const r = Math.min(1, Math.max(0, (f - d) * 1.85)),
          k = r * r * (3 - 2 * r),
          z = ((0.32 + 0.8 * l) * w) / n
        g.globalAlpha = 0.8 * l
        g.fillRect(x + (u - x) * k - z / 2, y + (v - y) * k - z / 2, z, z)
      }
      img.style.opacity = q
      c.style.opacity = 1 - q
      if (q === 1) page.classList.add('revealed')
      if (f < 1) frame = requestAnimationFrame(paint)
    }
    frame = requestAnimationFrame(paint)
  }
  const io = new IntersectionObserver(
    ([e]) => {
      if (e.intersectionRatio >= 0.18 && !active) {
        active = true
        setup()
      } else if (!e.isIntersecting) active = false
    },
    { threshold: [0, 0.18] },
  )
  img.style.opacity = 0
  io.observe(c)
  img
    .decode()
    .then(() => {
      ready = true
      setup()
    })
    .catch(() => (img.style.opacity = 1))
}

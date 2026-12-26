export function initContact() {
  const el = (id) => document.getElementById(id),
    form = el('form'),
    status = el('status'),
    send = el('send'),
    mail = el('mail'),
    copy = el('copyEmail')
  const TO = document.querySelector('.email a').textContent.trim(),
    local = location.protocol === 'file:' || ['localhost', '127.0.0.1'].includes(location.hostname)
  let timer
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(TO)
      copy.textContent = 'Copied'
    } catch {
      const range = document.createRange()
      range.selectNodeContents(copy.previousElementSibling)
      const sel = getSelection()
      sel.removeAllRanges()
      sel.addRange(range)
      copy.textContent = 'Selected'
    }
    clearTimeout(timer)
    timer = setTimeout(() => (copy.textContent = 'Copy'), 1800)
  }
  if (local) {
    send.textContent = 'Prepare email →'
    el('formNote').textContent = 'Local preview. Prepare a draft, then send it from your email app.'
  }
  form.addEventListener('input', (e) => {
    e.target.setCustomValidity('')
    mail.hidden = true
    status.textContent = ''
  })
  form.onsubmit = async (e) => {
    e.preventDefault()
    if (send.disabled) return
    const data = Object.fromEntries(new FormData(form))
    if (data._honey) return
    for (const k of ['name', 'email', 'message']) {
      data[k] = data[k].trim()
      if (!data[k]) {
        form.elements[k].setCustomValidity('Please fill in this field.')
        form.elements[k].reportValidity()
        return
      }
    }
    const subject = 'Portfolio message from ' + data.name
    mail.href =
      'mailto:' +
      TO +
      '?subject=' +
      encodeURIComponent(subject) +
      '&body=' +
      encodeURIComponent(data.message + '\n\n' + data.name + '\n' + data.email)
    if (local) {
      status.textContent = 'Your draft is ready. Nothing has been sent.'
      mail.hidden = false
      return
    }
    send.disabled = true
    mail.hidden = true
    status.textContent = 'Sending…'
    const controller = new AbortController(),
      timeout = setTimeout(() => controller.abort(), 15000)
    const controls = [...form.querySelectorAll('input,textarea')]
    controls.forEach((x) => (x.readOnly = true))
    try {
      const res = await fetch('https://formsubmit.co/ajax/' + TO, {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...data, _subject: subject, _template: 'table' }),
      })
      const reply = await res.json()
      if (!res.ok || String(reply.success) !== 'true') throw Error()
      form.reset()
      status.textContent = 'Thank you. Your message was submitted.'
      dispatchEvent(new Event('sent'))
    } catch {
      status.textContent = 'Submission could not be confirmed. Your message is still here.'
      mail.hidden = false
    } finally {
      clearTimeout(timeout)
      send.disabled = false
      controls.forEach((x) => (x.readOnly = false))
    }
  }
}

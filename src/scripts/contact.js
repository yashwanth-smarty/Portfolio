export function initContact() {
  const el = (id) => document.getElementById(id),
    form = el('form'),
    status = el('status'),
    send = el('send'),
    mail = el('mail'),
    copy = el('copyEmail'),
    copyIcon = copy.querySelector('use'),
    copyStatus = el('copyStatus')
  const address = document.querySelector('.email a')
  const accessKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY?.trim()
  const endpoint = new URL(form.action)
  if (!accessKey) endpoint.pathname = '/ajax' + endpoint.pathname
  let timer
  copy.onclick = async () => {
    clearTimeout(timer)
    copyIcon.setAttribute('href', '#copy')
    copyStatus.textContent = ''
    try {
      await navigator.clipboard.writeText(address.textContent.trim())
      copyIcon.setAttribute('href', '#copied')
      copy.setAttribute('aria-label', 'Email address copied')
    } catch {
      const range = document.createRange()
      range.selectNodeContents(address)
      const sel = getSelection()
      sel.removeAllRanges()
      sel.addRange(range)
      copyStatus.textContent = 'Email selected. Use your device’s Copy command.'
    } finally {
      timer = setTimeout(() => {
        copyIcon.setAttribute('href', '#copy')
        copy.setAttribute('aria-label', 'Copy email address')
        copyStatus.textContent = ''
      }, 2200)
    }
  }
  for (const service of document.querySelectorAll('.services a')) {
    service.addEventListener('click', () => {
      if (send.disabled) return
      form.elements.subject.value = service.querySelector('h3').textContent
      form.elements.subject.dispatchEvent(new Event('input', { bubbles: true }))
    })
  }
  form.addEventListener('input', (e) => {
    e.target.setCustomValidity('')
    mail.hidden = true
    status.textContent = ''
  })
  form.onsubmit = async (e) => {
    e.preventDefault()
    if (send.disabled) return
    const data = new FormData(form)
    if (data.get('_honey')) return
    for (const k of ['name', 'email', 'subject', 'message']) {
      const value = data.get(k).trim()
      if (!value) {
        form.elements[k].setCustomValidity('Please fill in this field.')
        form.elements[k].reportValidity()
        return
      }
      data.set(k, value)
    }
    const subject = data.get('subject')
    mail.href =
      address.href +
      '?subject=' +
      encodeURIComponent(subject) +
      '&body=' +
      encodeURIComponent(data.get('message') + '\n\n' + data.get('name') + '\n' + data.get('email'))
    send.disabled = true
    mail.hidden = true
    status.textContent = 'Sending…'
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 20000)
    const controls = [...form.querySelectorAll('input,textarea')]
    controls.forEach((x) => (x.readOnly = true))
    try {
      if (accessKey) {
        data.delete('_honey')
        data.set('access_key', accessKey)
      } else {
        data.set('_subject', subject)
        data.set('_template', 'table')
      }
      const res = await fetch(accessKey ? 'https://api.web3forms.com/submit' : endpoint, {
        method: 'POST',
        signal: controller.signal,
        headers: { Accept: 'application/json' },
        body: data,
      })
      const reply = await res.json()
      if (/activat|confirm your email/i.test(reply.message ?? '')) {
        status.textContent =
          'The contact form is awaiting activation. Please send your message by email.'
        mail.hidden = false
        return
      }
      if (!res.ok || String(reply.success) !== 'true') throw Error()
      form.reset()
      status.textContent = 'Thank you. Your message was submitted.'
      dispatchEvent(new Event('sent'))
    } catch {
      status.textContent =
        'Delivery is unconfirmed. Open your email app below to send the saved message.'
      mail.hidden = false
    } finally {
      clearTimeout(timeout)
      send.disabled = false
      controls.forEach((x) => (x.readOnly = false))
    }
  }
}

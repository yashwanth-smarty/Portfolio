import { initTracker } from './tracker.js'
import { initCad } from './cad.js'
import { initReporting } from './reporting.js'

export function initProjects() {
  const startTracker = initTracker()
  let reportingReady = false
  // Use the same sample drawing in the card and the interactive gallery.
  initCad()
  const gallery = document.querySelector('#lab .tiles img')
  document.querySelector('.drawing').src = gallery.src

  for (const button of document.querySelectorAll('.project-copy button')) {
    const dialog = document.getElementById(button.getAttribute('aria-controls'))
    button.addEventListener('click', () => {
      dialog.showModal()
      dialog.scrollTop = 0
      if (dialog.id === 'tracker-demo') startTracker()
      if (dialog.id === 'ops-demo' && !reportingReady) {
        initReporting()
        reportingReady = true
      }
    })
    dialog.querySelector('.close').addEventListener('click', () => dialog.close())
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return
      const rect = dialog.getBoundingClientRect()
      if (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      )
        dialog.close()
    })
    dialog.addEventListener('close', () => button.focus({ preventScroll: true }))
  }
}

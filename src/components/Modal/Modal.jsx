import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import Button from '@/components/Button/Button'
import './Modal.css'

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

// Los modales pueden anidarse (por ejemplo, confirmar una acción desde otro
// modal). Solo el último abierto debe responder al teclado y el bloqueo del
// scroll debe liberarse cuando se cierre el último.
const modalStack = []
let overflowBeforeLock = ''

/**
 * Modal — Accessible dialog rendered in a portal.
 *
 * Closes with Escape or a backdrop click, locks body scroll, traps focus and
 * restores it to the previously focused element on close.
 *
 * @param {object} props
 * @param {boolean} props.isOpen Whether the dialog is open.
 * @param {React.ReactNode} props.title Dialog title.
 * @param {Function} props.onClose Close handler.
 * @param {React.ReactNode} props.children Dialog body.
 * @param {React.ReactNode} [props.footer] Optional footer actions.
 * @param {'md'|'lg'} [props.size='md'] Dialog width.
 */
function Modal({ isOpen, title, onClose, children, footer, size = 'md' }) {
  const titleId = useId()
  const panelRef = useRef(null)
  const previouslyFocused = useRef(null)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  })

  useEffect(() => {
    if (!isOpen) return undefined

    previouslyFocused.current = document.activeElement
    const { body } = document
    const panel = panelRef.current
    const instance = { panel }

    if (modalStack.length === 0) {
      overflowBeforeLock = body.style.overflow
    }

    modalStack.push(instance)
    body.style.overflow = 'hidden'

    if (panel) {
      const initialFocus =
        panel.querySelector('[data-autofocus]') || panel.querySelector(FOCUSABLE_SELECTOR) || panel
      initialFocus.focus()
    }

    const handleKeyDown = (event) => {
      if (modalStack[modalStack.length - 1] !== instance) return

      if (event.key === 'Escape') {
        onCloseRef.current()
        return
      }

      if (event.key !== 'Tab' || !panel) return

      const focusable = Array.from(panel.querySelectorAll(FOCUSABLE_SELECTOR))
      if (focusable.length === 0) {
        event.preventDefault()
        panel.focus()
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)

      const index = modalStack.indexOf(instance)
      if (index !== -1) modalStack.splice(index, 1)

      if (modalStack.length === 0) {
        body.style.overflow = overflowBeforeLock
      }

      if (previouslyFocused.current instanceof HTMLElement) {
        previouslyFocused.current.focus()
      }
    }
  }, [isOpen])

  if (!isOpen) return null

  const handleBackdropMouseDown = (event) => {
    if (event.target === event.currentTarget) {
      onClose()
    }
  }

  return createPortal(
    <div className="modal-overlay" onMouseDown={handleBackdropMouseDown}>
      <div
        className={`modal modal--${size}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        ref={panelRef}
        tabIndex={-1}
      >
        <header className="modal__header">
          <h2 className="modal__title" id={titleId}>
            {title}
          </h2>
          <Button variant="ghost" size="sm" onClick={onClose} aria-label="Cerrar">
            ✕
          </Button>
        </header>
        <div className="modal__body">{children}</div>
        {footer && <footer className="modal__footer">{footer}</footer>}
      </div>
    </div>,
    document.body,
  )
}

export default Modal

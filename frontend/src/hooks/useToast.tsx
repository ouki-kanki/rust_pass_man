import { useMemo } from 'react'
import { createRoot } from 'react-dom/client'
import { ToastViewport } from '../components/Toast/Toast'
import {
  DEFAULT_TOAST_DURATION,
  DEFAULT_TOAST_POSITION,
  DEFAULT_TOAST_SEVERITY,
  toastStore,
  type ToastPosition,
  type ToastSeverity,
} from './toastStore'

export type { ToastPosition, ToastSeverity } from './toastStore'

export interface ToastOptions {
  /** success (green), info (light blue), warning (orange), error (red). Default 'info'. */
  severity?: ToastSeverity
  /** Where it appears and slides in from. Default 'top-right'. */
  position?: ToastPosition
  /** Milliseconds on screen (default DEFAULT_TOAST_DURATION, 4 s); 0 keeps it until closed. */
  duration?: number
  /** Optional bold line above the message. */
  title?: string
}

export interface ToastApi {
  /** Shows a toast and returns its id (for dismiss). */
  show: (message: string, options?: ToastOptions) => number
  success: (message: string, options?: Omit<ToastOptions, 'severity'>) => number
  info: (message: string, options?: Omit<ToastOptions, 'severity'>) => number
  warning: (message: string, options?: Omit<ToastOptions, 'severity'>) => number
  error: (message: string, options?: Omit<ToastOptions, 'severity'>) => number
  /** Closes one toast, or all of them when called without an id. */
  dismiss: (id?: number) => void
}

let mounted = false

/** Mounts the toast viewport into its own root the first time a toast is shown. */
function ensureViewport() {
  if (mounted || typeof document === 'undefined') return
  mounted = true
  const host = document.createElement('div')
  host.id = 'havelo-toasts'
  document.body.appendChild(host)
  createRoot(host).render(<ToastViewport />)
}

/**
 * Shows short notifications that slide in, wait, then slide out.
 *
 * Args:
 *   defaults: optional severity / position / duration for every toast this
 *     component raises; each call can still override them.
 * Returns:
 *   ToastApi: show(), the shortcuts success() / info() / warning() / error(),
 *   and dismiss().
 * Notes:
 *   Needs no provider: the viewport mounts itself on the first toast and
 *   toasts outlive the component that raised them. Hovering a toast pauses
 *   its timer. Example:
 *     const toast = useToast({ position: 'bottom-center' })
 *     toast.success('Tag Finance created.')
 *     toast.show('Disk almost full', { severity: 'warning', duration: 8000 })
 */
export function useToast(defaults: ToastOptions = {}): ToastApi {
  const { severity, position, duration, title } = defaults

  return useMemo<ToastApi>(() => {
    const show = (message: string, options: ToastOptions = {}) => {
      ensureViewport()
      return toastStore.add({
        message,
        title: options.title ?? title,
        severity: options.severity ?? severity ?? DEFAULT_TOAST_SEVERITY,
        position: options.position ?? position ?? DEFAULT_TOAST_POSITION,
        duration: options.duration ?? duration ?? DEFAULT_TOAST_DURATION,
      })
    }
    const as =
      (kind: ToastSeverity) =>
      (message: string, options: Omit<ToastOptions, 'severity'> = {}) =>
        show(message, { ...options, severity: kind })
    return {
      show,
      success: as('success'),
      info: as('info'),
      warning: as('warning'),
      error: as('error'),
      dismiss: toastStore.dismiss,
    }
  }, [severity, position, duration, title])
}

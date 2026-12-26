/**
 * Shared state for toast notifications (see useToast and components/Toast).
 *
 * A tiny external store, read with useSyncExternalStore, so toasts outlive
 * the component that raised them and need no provider.
 */

/** Colour and meaning of a toast. */
export type ToastSeverity = 'success' | 'info' | 'warning' | 'error'

/** Screen corner or edge the toast slides in from. */
export type ToastPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right'

export const TOAST_POSITIONS: readonly ToastPosition[] = [
  'top-left',
  'top-center',
  'top-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
]

/** How long a toast stays on screen by default (ms). */
export const DEFAULT_TOAST_DURATION = 4000
export const DEFAULT_TOAST_SEVERITY: ToastSeverity = 'info'
export const DEFAULT_TOAST_POSITION: ToastPosition = 'top-right'

/** Most toasts shown at once per position; the oldest leave first. */
const MAX_PER_POSITION = 5

export interface ToastItem {
  id: number
  message: string
  title?: string
  severity: ToastSeverity
  position: ToastPosition
  /** Milliseconds on screen; 0 or less keeps it until closed. */
  duration: number
  /** True while the exit animation plays. */
  leaving: boolean
}

let toasts: ToastItem[] = []
let nextId = 1
const listeners = new Set<() => void>() // ignores duplicate listeners

function emit(next: ToastItem[]) {
  toasts = next
  for (const listener of listeners) listener()
}

export const toastStore = {
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },

  getSnapshot(): ToastItem[] {
    return toasts
  },

  /** Adds a toast and returns its id. */
  add(toast: Omit<ToastItem, 'id' | 'leaving'>): number {
    const id = nextId++
    let next = [...toasts, { ...toast, id, leaving: false }]
    // Too many in one spot: send the oldest still-visible ones on their way out.
    const live = next.filter((t) => t.position === toast.position && !t.leaving)
    const excess = new Set(live.slice(0, Math.max(0, live.length - MAX_PER_POSITION)).map((t) => t.id))
    if (excess.size) next = next.map((t) => (excess.has(t.id) ? { ...t, leaving: true } : t))
    emit(next)
    return id
  },

  /** Starts the exit animation; the viewport removes it when that ends. */
  dismiss(id?: number) {
    emit(toasts.map((t) => (id == null || t.id === id ? { ...t, leaving: true } : t)))
  },

  /** Drops a toast for good (after its exit animation). */
  remove(id: number) {
    emit(toasts.filter((t) => t.id !== id))
  },
}

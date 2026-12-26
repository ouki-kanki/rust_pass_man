import { useEffect, useRef, useSyncExternalStore, type AnimationEvent, type TransitionEvent } from 'react'
import {
  TOAST_POSITIONS,
  toastStore,
  type ToastItem,
  type ToastPosition,
  type ToastSeverity,
} from '../../hooks/toastStore'
import styles from './Toast.module.scss'

const ICONS: Record<ToastSeverity, string> = {
  success: 'M5 12.5l4.5 4.5L19 7.5',
  info: 'M12 11v6M12 7.5v.01',
  warning: 'M12 8v5M12 16.5v.01',
  error: 'M8 8l8 8M16 8l-8 8',
}

const POSITION_CLASS: Record<ToastPosition, string> = {
  'top-left': styles.topLeft,
  'top-center': styles.topCenter,
  'top-right': styles.topRight,
  'bottom-left': styles.bottomLeft,
  'bottom-center': styles.bottomCenter,
  'bottom-right': styles.bottomRight,
}

/**
 * Draws every toast, grouped by screen position.
 *
 * Returns:
 *   A top-layer popover holding one stack per position that has toasts.
 * Notes:
 *   Mounted once, on the first toast, by useToast; don't render it yourself.
 *   It is a manual popover (raised again on each new toast) so toasts show
 *   above modal dialogs too.
 */
export function ToastViewport() {
  const toasts = useSyncExternalStore(toastStore.subscribe, toastStore.getSnapshot)
  const rootRef = useRef<HTMLDivElement>(null)
  const newest = toasts.at(-1)?.id

  // Re-show the popover so it sits above any dialog opened since the last toast.
  useEffect(() => {
    const el = rootRef.current
    if (!el || newest == null || typeof el.showPopover !== 'function') return
    if (el.matches(':popover-open')) el.hidePopover()
    el.showPopover()
  }, [newest])

  return (
    <div ref={rootRef} popover="manual" className={styles.viewport}>
      {TOAST_POSITIONS.map((position) => {
        const here = toasts.filter((t) => t.position === position)
        if (here.length === 0) return null
        return (
          <section
            key={position}
            className={`${styles.stack} ${POSITION_CLASS[position]}`}
            aria-label="Notifications"
          >
            {here.map((toast) => (
              <ToastCard key={toast.id} toast={toast} />
            ))}
          </section>
        )
      })}
    </div>
  )
}

/**
 * One toast: icon, optional title, message, close button and a time bar.
 *
 * Notes:
 *   The time bar's CSS animation is the timer: when it ends the toast leaves.
 *   Hovering or focusing the toast pauses it. Leaving plays the exit animation,
 *   then the slot collapses so the other toasts glide into place, and only
 *   then is the toast removed from the store.
 */
function ToastCard({ toast }: { toast: ToastItem }) {
  const timed = toast.duration > 0
  const urgent = toast.severity === 'error' || toast.severity === 'warning'

  function onTimerEnd(event: AnimationEvent) {
    if (event.target === event.currentTarget) toastStore.dismiss(toast.id)
  }

  function onCollapsed(event: TransitionEvent) {
    if (event.target === event.currentTarget && toast.leaving) toastStore.remove(toast.id)
  }

  return (
    <div
      className={`${styles.slot} ${toast.leaving ? styles.slotLeaving : ''}`}
      onTransitionEnd={onCollapsed}
    >
      <div className={styles.slotInner}>
        <div
          className={`${styles.toast} ${styles[toast.severity]} ${toast.leaving ? styles.leaving : ''}`}
          role={urgent ? 'alert' : 'status'}
          aria-live={urgent ? 'assertive' : 'polite'}
        >
          <span className={styles.icon} aria-hidden="true">
            <svg viewBox="0 0 24 24" width="14" height="14">
              <path d={ICONS[toast.severity]} />
            </svg>
          </span>
          <div className={styles.text}>
            {toast.title ? <strong className={styles.title}>{toast.title}</strong> : null}
            <p className={styles.message}>{toast.message}</p>
          </div>
          <button
            type="button"
            className={styles.close}
            aria-label="Close notification"
            onClick={() => toastStore.dismiss(toast.id)}
          >
            <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
              <path d="M7 7l10 10M17 7L7 17" />
            </svg>
          </button>
          {timed ? (
            <span
              className={styles.timer}
              style={{ animationDuration: `${toast.duration}ms` }}
              onAnimationEnd={onTimerEnd}
              aria-hidden="true"
            />
          ) : null}
        </div>
      </div>
    </div>
  )
}

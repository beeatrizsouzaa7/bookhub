import { useRef } from 'react'
import styles from '../styles/landing.module.css'

const INTERACTIVE_STARS = [
  { x: 6, y: 14, size: 13, color: '#e9d5ff', delay: '0s', kind: 'spark' },
  { x: 14, y: 28, size: 9, color: '#bae6fd', delay: '0.8s', kind: 'spark' },
  { x: 21, y: 16, size: 11, color: '#ffffff', delay: '1.4s', kind: 'spark' },
  { x: 11, y: 48, size: 12, color: '#c4b5fd', delay: '0.4s', kind: 'spark' },
  { x: 18, y: 66, size: 9, color: '#e0f2fe', delay: '1.9s', kind: 'spark' },
  { x: 8, y: 78, size: 13, color: '#ddd6fe', delay: '1.1s', kind: 'spark' },
  { x: 29, y: 84, size: 10, color: '#ffffff', delay: '0.3s', kind: 'spark' },
  { x: 34, y: 20, size: 8, color: '#c4b5fd', delay: '2.1s', kind: 'spark' },
  { x: 46, y: 11, size: 11, color: '#bae6fd', delay: '0.7s', kind: 'spark' },
  { x: 58, y: 14, size: 9, color: '#ffffff', delay: '1.6s', kind: 'spark' },
  { x: 70, y: 19, size: 13, color: '#ddd6fe', delay: '0.2s', kind: 'spark' },
  { x: 82, y: 15, size: 9, color: '#93c5fd', delay: '1.2s', kind: 'spark' },
  { x: 91, y: 24, size: 14, color: '#ffffff', delay: '0.9s', kind: 'spark' },
  { x: 86, y: 44, size: 12, color: '#bae6fd', delay: '1.8s', kind: 'spark' },
  { x: 94, y: 58, size: 9, color: '#c4b5fd', delay: '0.5s', kind: 'spark' },
  { x: 79, y: 68, size: 13, color: '#e9d5ff', delay: '1.3s', kind: 'spark' },
  { x: 90, y: 82, size: 11, color: '#ffffff', delay: '0.6s', kind: 'spark' },
  { x: 68, y: 86, size: 9, color: '#bae6fd', delay: '2.0s', kind: 'spark' },
  { x: 25, y: 40, size: 5, color: '#ffffff', delay: '1.5s', kind: 'dot' },
  { x: 74, y: 38, size: 5, color: '#ddd6fe', delay: '0.4s', kind: 'dot' },
  { x: 16, y: 90, size: 11, color: '#93c5fd', delay: '1.7s', kind: 'spark' },
  { x: 52, y: 88, size: 12, color: '#e9d5ff', delay: '1.0s', kind: 'spark' },
]

export default function LandingBackdrop({ children }) {
  const cursorGlowRef = useRef(null)
  const starRefs = useRef([])

  const handleMouseMove = (e) => {
    if (cursorGlowRef.current) {
      cursorGlowRef.current.style.background = `radial-gradient(520px circle at ${e.clientX}px ${e.clientY}px, rgba(255, 255, 255, 0.11), rgba(255, 255, 255, 0.03) 42%, transparent 72%)`
    }

    const radius = 130
    starRefs.current.forEach((el) => {
      if (!el) return
      const rect = el.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const dist = Math.hypot(e.clientX - cx, e.clientY - cy)
      const prox = dist < radius ? (1 - dist / radius).toFixed(2) : '0'
      if (el.style.getPropertyValue('--prox') !== prox) {
        el.style.setProperty('--prox', prox)
      }
    })
  }

  return (
    <div className={styles.page} onMouseMove={handleMouseMove}>
      <div className={styles.bgCanvas} />
      <div className={styles.bgGrid} />
      <div className={styles.bgSparkles} />
      <div className={styles.starsLayer} aria-hidden="true">
        {INTERACTIVE_STARS.map((star, idx) => (
          <span
            key={idx}
            ref={(el) => {
              starRefs.current[idx] = el
            }}
            className={styles.starNode}
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              color: star.color,
              animationDelay: star.delay,
            }}
          >
            {star.kind === 'spark' ? (
              <svg viewBox="0 0 24 24" fill="currentColor" width="100%" height="100%">
                <path d="M12 0L14.6 9.4L24 12L14.6 14.6L12 24L9.4 14.6L0 12L9.4 9.4Z" />
              </svg>
            ) : (
              <span className={styles.starDot} />
            )}
          </span>
        ))}
      </div>
      <div className={styles.orbPurple} />
      <div className={styles.orbBlue} />
      <div className={styles.orbIndigo} />
      <div ref={cursorGlowRef} className={styles.cursorGlow} />

      <div className={styles.contentLayer}>{children}</div>
    </div>
  )
}


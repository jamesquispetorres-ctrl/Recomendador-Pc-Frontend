import { motion } from 'motion/react'

/** Anillo circular animado con el porcentaje de coincidencia. */
export default function ScoreRing({ value = 0, size = 56, stroke = 5, label = 'match' }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const color = value >= 85 ? 'var(--green)' : value >= 72 ? 'var(--cyan)' : value >= 60 ? 'var(--violet)' : 'var(--amber)'
  return (
    <div className="ring" style={{ width: size, height: size }} role="img" aria-label={`${value}% de coincidencia`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,.08)" strokeWidth={stroke} fill="none" />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          whileInView={{ strokeDashoffset: c * (1 - value / 100) }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%', filter: `drop-shadow(0 0 6px ${color})` }}
        />
      </svg>
      <div className="ring__val">
        <strong style={{ fontSize: size * 0.28 }}>{value}</strong>
        {size >= 56 && <small>{label}</small>}
      </div>
    </div>
  )
}

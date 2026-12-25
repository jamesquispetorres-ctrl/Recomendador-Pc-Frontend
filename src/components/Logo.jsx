import { useId } from 'react'

// Monograma JBQT apilado (JB arriba, QT debajo) con el degradado violeta → cian de la web.
// Las letras van en una máscara para que el degradado sea continuo entre las cuatro.
export default function Logo({ size = 38 }) {
  const id = useId()
  return (
    <svg className="logo" viewBox="0 0 761 957" height={size} width={(size * 761) / 957} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#a78bfa" />
          <stop offset="0.4" stopColor="#818cf8" />
          <stop offset="1" stopColor="#22d3ee" />
        </linearGradient>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x="0" y="0" width="761" height="957">
          <g fill="#fff" fillRule="evenodd">
            <g transform="scale(1.127) translate(-144 -128)">
              <path d="M318 128H420V380C420 478 360 534 262 534C208 534 170 512 144 481L209 416C224 434 240 444 264 444C296 444 318 422 318 386Z" />
              <path d="M504 128H685C758 128 807 172 807 233C807 270 789 298 759 315C796 333 819 368 819 411C819 480 765 528 684 528H504ZM603 203V284H660C690 284 707 269 707 243C707 217 690 203 658 203ZM603 357V453H667C699 453 719 435 719 405C719 375 699 357 667 357Z" />
            </g>
            <g transform="translate(-870 395)">
              <path d="M870 328A214 207.5 0 1 0 1298 328A214 207.5 0 1 0 870 328ZM973.5 328A110.5 117.5 0 1 1 1194.5 328A110.5 117.5 0 1 1 973.5 328Z" />
              <path d="M1127 316L1317 506L1261 562L1071 372Z" />
              <path d="M1287 128H1631V215H1510V528H1409V215H1287Z" />
            </g>
          </g>
        </mask>
      </defs>
      <rect width="761" height="957" fill={`url(#${id}g)`} mask={`url(#${id}m)`} />
    </svg>
  )
}

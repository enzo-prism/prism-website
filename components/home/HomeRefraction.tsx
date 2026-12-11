import type { CSSProperties } from 'react'
import Image from 'next/image'

import RefractionPointer from '@/components/home/RefractionPointer'
import styles from '@/components/home/HomeRefraction.module.css'

// Register the original six-band animation to the two optical contact
// points in the 1536 × 1024 plate. Only light moves, never the artwork.
const bands = ['red', 'orange', 'yellow', 'green', 'blue', 'violet']

export default function HomeRefraction() {
  return (
    <div
      aria-hidden="true"
      data-testid="home-refraction"
      className={styles.scene}
    >
      <Image
        src="/illustrations/prism-light.webp"
        width={1536}
        height={1024}
        alt=""
        preload
        unoptimized
        className="block h-auto w-full"
      />
      <svg
        viewBox="0 0 1536 1024"
        focusable="false"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="refraction-sheen-grad">
            <stop stopColor="white" stopOpacity="0" />
            <stop offset="0.8" stopColor="white" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="refraction-bloom-grad">
            <stop stopColor="white" />
            <stop offset="0.15" stopColor="white" stopOpacity="0.55" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <clipPath id="refraction-spectrum-clip">
            <polygon points="925,524 1536,173 1536,790" />
          </clipPath>
        </defs>
        <rect
          y="489"
          width="250"
          height="55"
          fill="url(#refraction-bloom-grad)"
          className={styles.beam}
        />
        <circle
          cx="414"
          cy="516"
          r="96"
          fill="url(#refraction-bloom-grad)"
          className={styles.entry}
        />
        <circle
          cx="925"
          cy="524"
          r="145"
          fill="url(#refraction-bloom-grad)"
          className={styles.exit}
        />
        <g className={styles.swing}>
          {bands.map((band, index) => (
            <polygon
              key={band}
              points={`925,524 1536,${216 + index * 92} 1536,${297 + index * 92}`}
              fill={`var(--spectrum-${band})`}
              className={styles.band}
              style={{ '--band-index': index } as CSSProperties}
            />
          ))}
          <g className={styles.rays}>
            {bands.map((band, index) => (
              <line
                key={band}
                x1="925"
                y1="524"
                x2="1536"
                y2={260 + index * 92}
                stroke={`var(--spectrum-${band})`}
                strokeWidth="4"
              />
            ))}
          </g>
          <g clipPath="url(#refraction-spectrum-clip)">
            <rect
              x="720"
              y="160"
              width="200"
              height="650"
              fill="url(#refraction-sheen-grad)"
              className={styles.sheen}
            />
          </g>
        </g>
      </svg>
      <RefractionPointer />
    </div>
  )
}

import type { CSSProperties } from 'react'

import styles from './attention.module.css'
import { AttentionCanvas } from '@/components/home/film/AttentionCanvas'
import { HOMEPAGE_ATTENTION } from '@/components/home/homepage-content'
import TrackedLink from '@/components/tracked-link'
import {
  PRISM_SERVICE_BANDS,
  getService,
  type PrismServiceId,
} from '@/lib/services'

/** Red to violet, the order the glass puts them in. */
const RAYS: readonly PrismServiceId[] = ['content', 'ads', 'website', 'aeo']

/**
 * The promise in the h1, shown instead of said: a scattered crowd becomes an
 * eye, the eye a beam, the beam four services, the services growth. The
 * scroll runs it. All the words are in the HTML; reduced motion, no script
 * and no WebGL2 get them as a plain section over the finished still.
 */
export default function HomeAttention() {
  return (
    <section
      id="attention"
      data-film="live"
      data-scene="0"
      aria-labelledby="home-attention-title"
      className={styles.film}
    >
      <div className={styles.stage}>
        <div className={styles.picture} aria-hidden="true">
          <AttentionCanvas />
        </div>
        <div className={`prism-container ${styles.captions}`}>
          <h2 id="home-attention-title" className="sr-only">
            {HOMEPAGE_ATTENTION.title}
          </h2>
          <div className={styles.meter} aria-hidden="true">
            {HOMEPAGE_ATTENTION.scenes.map(({ line }) => (
              <span key={line} />
            ))}
          </div>
          <ol>
            {HOMEPAGE_ATTENTION.scenes.map((scene, index) => (
              <li key={scene.line} data-beat={index}>
                <p className={`text-title ${styles.line}`}>{scene.line}</p>
                <p className={`text-lead ${styles.note}`}>{scene.note}</p>
              </li>
            ))}
          </ol>
        </div>
        <ul className={styles.rays}>
          {RAYS.map((id, index) => {
            const service = getService(id)
            return (
              <li
                key={id}
                style={
                  {
                    '--i': index,
                    '--band': PRISM_SERVICE_BANDS[id],
                  } as CSSProperties
                }
              >
                <TrackedLink
                  href={service.href}
                  label={service.name}
                  location="homepage attention film"
                >
                  {service.name}
                </TrackedLink>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

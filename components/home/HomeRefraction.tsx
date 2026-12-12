import Image from 'next/image'
import SpectrumPlayer from './SpectrumPlayer'
import styles from './HomeRefraction.module.css'

export default function HomeRefraction() {
  return (
    <div data-testid="home-refraction" className={styles.scene}>
      <div aria-hidden="true" className={styles.optics}>
        <Image
          src="/illustrations/prism-crystal.webp"
          alt=""
          width={1254}
          height={1254}
          preload
          unoptimized
          className={styles.crystal}
        />
        <Image
          src="/illustrations/prism-spectrum.webp"
          alt=""
          width={1600}
          height={1000}
          preload
          unoptimized
          className={styles.poster}
        />
      </div>
      <SpectrumPlayer />
    </div>
  )
}

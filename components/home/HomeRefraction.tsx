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
          sizes="(min-width: 1024px) 42vw, (min-width: 610px) 386px, 63vw"
          className={styles.crystal}
        />
        <Image
          src="/illustrations/prism-spectrum.webp"
          alt=""
          width={1600}
          height={1000}
          preload
          sizes="(min-width: 1024px) 72vw, (min-width: 610px) 672px, 110vw"
          data-spectrum-poster
          className={styles.poster}
        />
      </div>
      <SpectrumPlayer />
    </div>
  )
}

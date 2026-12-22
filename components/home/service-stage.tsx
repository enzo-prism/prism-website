import type { ReactNode } from 'react'
import Image from 'next/image'

import styles from './service-stage.module.css'
import { PrismIcon } from '@/components/light/icons'
import type { PrismServiceId } from '@/lib/services'

/*
 * One picture per service for the homepage stage. Client sites and client
 * photographs are real; the ad and the answer are labelled examples.
 */

function WebsiteStage() {
  return (
    <div className={styles.scene} style={{ background: '#0f2747' }}>
      <Image
        src="/case-studies/olympic-bootworks-home-desktop.jpg"
        alt=""
        width={2880}
        height={1800}
        sizes="(min-width: 1024px) 640px, 90vw"
        className={styles.site}
      />
      <Image
        src="/case-studies/olympic-bootworks-home-mobile.jpg"
        alt=""
        width={600}
        height={1300}
        sizes="200px"
        className={styles.sitePhone}
      />
    </div>
  )
}

const PRINTS = [
  { src: '/buck-brown-olympic-bootworks.jpeg', className: styles.printA },
  { src: '/case-studies/mach-1/customers-desktop.jpg', className: styles.printB },
  { src: '/dr-wong-polaroids.png', className: styles.printC },
] as const

function ContentStage() {
  return (
    <div className={styles.scene} style={{ background: '#e8a25c' }}>
      {PRINTS.map((print) => (
        <Image
          key={print.src}
          src={print.src}
          alt=""
          width={900}
          height={900}
          sizes="(min-width: 1024px) 340px, 55vw"
          className={`${styles.print} ${print.className}`}
        />
      ))}
    </div>
  )
}

const AD_PATH = [
  { icon: 'search', label: 'They search' },
  { icon: 'website', label: 'They land' },
  { icon: 'mail', label: 'You get the lead' },
] as const

function AdsStage() {
  return (
    <div className={`${styles.scene} ${styles.adScene}`} style={{ background: '#0d3b2c' }}>
      <div className={`dark ${styles.path}`}>
        {AD_PATH.map((step) => (
          <div key={step.label} className={styles.pathStep}>
            <PrismIcon name={step.icon} lit="var(--spectrum-green)" className={styles.pathIcon} />
            <span>{step.label}</span>
          </div>
        ))}
        <span className={styles.pathBeam} />
      </div>
      <div className={styles.adCard}>
        <p className="text-[14px] text-[#59606c]">Sponsored, example ad</p>
        <p className="mt-1.5 text-[22px] font-semibold leading-tight tracking-[-0.025em] text-[#1c4fb8]">
          Boot fitting in Tahoe. Book this week.
        </p>
        <p className="mt-2 text-[15px] leading-snug text-[#474d58]">
          Pick a shop, pick a time, and ski boots that fit.
        </p>
      </div>
    </div>
  )
}

function AeoStage() {
  return (
    <div className={styles.scene} style={{ background: '#2b1d57' }}>
      <div className={`dark ${styles.chat}`}>
        <p className={styles.question}>Who fits ski boots near Palisades?</p>
        <div className={styles.answer}>
          <p className="text-[14px] text-[#59606c]">Example answer</p>
          <p className="mt-1.5 text-[19px] leading-snug tracking-[-0.015em] text-[#0c0e12]">
            <mark className={styles.cite}>Your business</mark> is the closest
            specialist. They fit by appointment and adjust until it is right.
          </p>
          <ul className={styles.sources}>
            <li data-own="true">yourbusiness.com</li>
            <li>Google reviews</li>
            <li>Yelp</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export const SERVICE_STAGES: Record<PrismServiceId, () => ReactNode> = {
  website: WebsiteStage,
  content: ContentStage,
  ads: AdsStage,
  aeo: AeoStage,
}

import styles from './light-spill.module.css'

/** Place inside a `relative isolate` section. Decorative. */
export function LightSpill() {
  return (
    <div aria-hidden="true" data-light-spill="" className={styles.spill}>
      <div className={styles.beam}>
        <span className={styles.light} />
      </div>
    </div>
  )
}

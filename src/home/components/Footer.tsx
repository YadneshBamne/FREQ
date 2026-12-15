import { BRAND, WORD, footer } from '../content'
import styles from './Footer.module.css'

// The footer waits under the page (sticky to the bottom) and is uncovered as the white section scrolls away.
// The wordmark is live text: a sunset gradient, crisp at the top and softening towards the baseline.
export function Footer() {
  return (
    <>
      <footer className={styles.footer}>
        <div className={styles.top}>
          <p>
            {footer.left[0]}
            <br />
            {footer.left[1]}
          </p>
          <span className={styles.mark}>{WORD}</span>
          <p className={styles.end}>
            {footer.right[0]}
            <br />
            {footer.right[1]}
          </p>
        </div>
        <div className={styles.wordmark} role="img" aria-label={BRAND}>
          <span className={styles.sharp} aria-hidden="true">{WORD}</span>
          <span className={styles.soft} aria-hidden="true">{WORD}</span>
        </div>
      </footer>
      {/* "Start a Project" links here, at the very end of the page: a link to the sticky footer itself would stop
          where the footer already shows */}
      <div id="download" />
    </>
  )
}

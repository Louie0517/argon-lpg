import { Block, Lines } from "@/components/loading/PageSkeleton";
import placeholders from "@/components/loading/PageSkeleton.module.css";
import styles from "./Dashboard.module.css";
import theme from "../AdminTheme.module.css";

export default function Loading() {
  return (
    <div role="status">
      <span className="visually-hidden">Loading admin dashboard…</span>
      <div className={`${styles.dashboard} ${placeholders.skeleton} placeholder-glow`} aria-hidden="true">
        <div className={theme.content}>
          <div className={theme.masthead}>
            <Block width="min(19rem, 100%)" height={36} />
            <Block width="9rem" height={44} />
          </div>
          <div className={styles.summary}>
            {[0, 1, 2, 3].map((item) => (
              <div className={styles.panel} key={item}>
                <Block width="2.375rem" height={38} />
                <Lines />
                <Block width="55%" height={28} />
              </div>
            ))}
          </div>
          <div className={styles.reports}>
            <div className={styles.chartRow}>
              {[0, 1, 2].map((item) => (
                <div className={styles.panel} key={item}>
                  <Block width="55%" height={22} />
                  <Lines />
                  <Block height={150} />
                </div>
              ))}
            </div>
            <div className={`${styles.panel} ${styles.monthlyReport}`}>
              <Block width="min(14rem, 90%)" height={22} />
              <Lines />
              <Block height={115} />
            </div>
            <div className={styles.statusReport}>
              <Block width="min(14rem, 90%)" height={22} />
              <div className={styles.statusDonuts}>
                {[0, 1, 2].map((item) => (
                  <div className={`${styles.panel} ${styles.statusDonut}`} key={item}>
                    <span className={`placeholder d-block rounded-circle ${styles.donutPlaceholder}`} />
                  </div>
                ))}
              </div>
            </div>
            <div className={styles.operationsGrid}>
              {[0, 1].map((item) => (
                <div className={styles.panel} key={item}>
                  <Block width="55%" height={22} />
                  <Lines />
                  <Block height={95} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

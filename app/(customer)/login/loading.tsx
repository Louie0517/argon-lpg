import styles from "@/components/loading/PageSkeleton.module.css";

export default function LoginLoading() {
  return (
    <div role="status">
      <span className="visually-hidden">Loading sign-in form…</span>
      <div className={`placeholder-glow ${styles.skeleton}`} aria-hidden="true">
        <span className="placeholder col-3 rounded mb-2" />
        <span className="placeholder d-block rounded mb-3" style={{ height: 42 }} />
        <span className="placeholder col-3 rounded mb-2" />
        <span className="placeholder d-block rounded mb-3" style={{ height: 42 }} />
        <span className="placeholder col-5 rounded mb-3" />
        <span className="placeholder d-block rounded mb-2" style={{ height: 42 }} />
        <span className="placeholder d-block col-6 rounded mx-auto mb-3" />
        <div className="border-top my-3" />
        <span className="placeholder d-block rounded mb-2" style={{ height: 42 }} />
        <span className="placeholder d-block rounded" style={{ height: 42 }} />
      </div>
    </div>
  );
}

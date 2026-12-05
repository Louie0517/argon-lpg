"use client";

import { useId, useRef, type ReactNode } from "react";
import styles from "./Operations.module.css";
import theme from "../AdminTheme.module.css";

export default function OperationDialog({ label, icon, primary = false, iconOnly = false, children }: {
  label: string;
  icon: string;
  primary?: boolean;
  iconOnly?: boolean;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();

  return (
    <>
      <button type="button" aria-haspopup="dialog" aria-label={iconOnly ? label : undefined}
        className={`btn ${primary ? "btn-primary" : "btn-outline-primary"}${iconOnly ? " btn-sm" : ""}`}
        onClick={() => dialog.current?.showModal()}>
        <i className={`bi ${icon}${iconOnly ? "" : " me-2"}`} aria-hidden="true" />{!iconOnly && label}
      </button>
      <dialog ref={dialog} className={`${theme.panel} ${styles.panel} ${styles.inventoryDialog}`} aria-labelledby={title}>
        <div className={styles.dialogTitle}>
          <h2 id={title}>{label}</h2>
          <button className="btn-close" type="button" aria-label="Close dialog" onClick={() => dialog.current?.close()} />
        </div>
        {children}
      </dialog>
    </>
  );
}

import type { ReactNode } from "react";
import theme from "./AdminTheme.module.css";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <div className={theme.shell}>{children}</div>;
}

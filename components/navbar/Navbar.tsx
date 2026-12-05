"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import styles from "./Navbar.module.css";
import { ADMIN_DASHBOARD_PATH, ADMIN_INQUIRIES_PATH, ADMIN_INVENTORY_PATH, ADMIN_ORDER_PATH, ADMIN_PRODUCT_PATH } from "@/lib/admin-routes";


const navigation = [
  { href: "/home", label: "Home", icon: "bi-house-door" },
  { href: "/products", label: "Products", icon: "bi-box-seam" },
  { href: "/track-orders", label: "Track Order", icon: "bi-truck" },
  { href: "/faqs", label: "FAQs", icon: "bi-question-circle"},
  { href: "/contact-us", label: "Contact Us", icon: "bi-envelope" },
];

const actions = [
  { href: "/cart", label: "Cart", icon: "bi-cart3" },
  { href: "/notifications", label: "Notifications", icon: "bi-bell" },
  { href: "/profile", label: "Profile", icon: "bi-person-circle" },

];

const adminNavigation = [
  { href: ADMIN_DASHBOARD_PATH, label: "Dashboard", icon: "bi-speedometer2" },
  { href: ADMIN_INVENTORY_PATH, label: "Inventory", icon: "bi-boxes" },
  { href: ADMIN_PRODUCT_PATH, label: "Products", icon: "bi-box-seam" },
  { href: ADMIN_ORDER_PATH, label: "Orders", icon: "bi-receipt" },
  { href: ADMIN_INQUIRIES_PATH, label: "Inquiries", icon: "bi-chat-left-text" },
];

type NavbarProps = {
  signedIn?: boolean;
  userName?: string;
  admin?: { full_name: string; signOutAction: () => Promise<void> };
};

export default function Navbar({ signedIn = false, userName, admin }: NavbarProps) {
  const menuId = admin ? "admin-navigation" : "customer-navigation";
  const brandSubtitle = admin ? "" : "Fuel What Matters";
  const links = admin ? adminNavigation : navigation;
  const closeButton = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  useEffect(() => {
    void import("bootstrap/js/dist/offcanvas");
  }, []);

  function closeMenu() {
    closeButton.current?.click();
  }

  return (
    <nav
      className="customer-navbar navbar navbar-expand-lg bg-light border rounded-pill shadow-sm sticky-top mx-2 mx-lg-3 mt-2 py-1 px-2"
      aria-label={admin ? "Admin navigation" : "Customer navigation"}
    >
      <div className="container customer-navbar-grid">
        <Link
          href={admin ? ADMIN_DASHBOARD_PATH : "/home"}
          className="navbar-brand d-flex align-items-center gap-2 py-0 m-0"
          onClick={closeMenu}
        >
          <Image
            src="/argon-logo.png"
            alt=""
            width={56}
            height={56}
            className="flex-shrink-0 object-fit-contain"
          />

          <span className="d-flex flex-column lh-sm">
            <span className="fw-bold products-title-gradient">ARGON LPG</span>
            <span className="small text-secondary">{brandSubtitle}</span>
          </span>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          aria-controls={menuId}
          data-bs-toggle="offcanvas"
          data-bs-target={`#${menuId}`}
          aria-label="Open navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div
          id={menuId}
          className="customer-navbar-menu offcanvas-lg offcanvas-end"
          tabIndex={-1}
          aria-labelledby={`${menuId}-title`}
        >
          <div className="offcanvas-header border-bottom">
             <Image
            src="/argon-logo.png"
            alt=""
            width={56}
            height={56}
            className="flex-shrink-0 object-fit-contain"
          />

          <span id={`${menuId}-title`} className="d-flex flex-column lh-sm">
            <span className="fw-bold products-title-gradient">ARGON LPG</span>
            <span className="small text-secondary">{brandSubtitle}</span>
          </span>
            <button
              ref={closeButton}
              type="button"
              className="btn-close"
              data-bs-dismiss="offcanvas"
              data-bs-target={`#${menuId}`}
              aria-label="Close navigation"
            />
          </div>
          <div className="offcanvas-body">
            <ul className="navbar-nav">
              {links.map(({ href, label, icon }) => {
                const isCurrent = pathname === href;

                return (
                  <li className="nav-item m-md-0" key={href}>
                    <Link
                      href={href}
                      className={isCurrent ? "nav-link d-flex align-items-center gap-2 active" : "nav-link d-flex align-items-center gap-2"}
                      aria-current={isCurrent ? "page" : undefined}
                      onClick={closeMenu}
                    >
                      <i className={`bi ${icon} d-lg-none`} aria-hidden="true" />
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <ul className="navbar-nav customer-navbar-actions gap-lg-4">
              {admin ? (
                <li className="nav-item" style={{ minWidth: 0 }}>
                  <details className="position-relative">
                    <summary className="nav-link d-flex align-items-center gap-2" style={{ cursor: "pointer" }}>
                      <i className="bi bi-person-circle fs-5 flex-shrink-0" aria-hidden="true" />
                      <span className="text-truncate" style={{ maxWidth: "10rem" }} title={admin.full_name}>
                        {admin.full_name}
                      </span>
                      <i className="bi bi-chevron-down small flex-shrink-0" aria-hidden="true" />
                    </summary>
                    <form action={admin.signOutAction} className={`bg-white border rounded-3 shadow-sm p-1 ${styles.accountMenu}`}>
                      <button type="submit" className="btn btn-light w-100 d-flex align-items-center gap-2 text-nowrap">
                        <i className="bi bi-box-arrow-right" aria-hidden="true" />
                        Sign out
                      </button>
                    </form>
                  </details>
                </li>
              ) : actions.map(({ href, label, icon }) => {
                const isProfile = href === "/profile";
                const profileName = isProfile ? userName : undefined;
                const actionLabel = isProfile && !signedIn ? "Sign in" : label;

                return (
                  <li className="nav-item" key={href} style={profileName ? { minWidth: 0 } : undefined}>
                    <Link
                      href={isProfile && !signedIn ? "/login" : href}
                      className="nav-link d-flex align-items-center gap-2"
                      aria-label={profileName ? `${label}: ${profileName}` : actionLabel}
                      onClick={closeMenu}
                    >
                      <i className={`bi ${icon} fs-5 flex-shrink-0`} aria-hidden="true" />
                      {profileName ? (
                        <span className="text-truncate" style={{ maxWidth: "10rem" }} title={profileName}>
                          {profileName}
                        </span>
                      ) : (
                        <span className="d-lg-none">{actionLabel}</span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </nav>
  );
}

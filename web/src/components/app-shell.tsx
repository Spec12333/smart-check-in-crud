"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./icon";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link href="/users" className="brand">
          <span className="brand-mark"><Icon name="book" /></span>
          <span><strong>Smart Check-In</strong><span className="brand-subtitle">Picsart Academy</span></span>
        </Link>
        <p className="nav-label">Administration</p>
        <nav aria-label="Main navigation">
          <Link href="/users" className={`nav-link ${pathname === "/users" ? "active" : ""}`} aria-current={pathname === "/users" ? "page" : undefined}>
            <Icon name="users" />Users
          </Link>
          <Link href="/courses" className={`nav-link ${pathname === "/courses" ? "active" : ""}`} aria-current={pathname === "/courses" ? "page" : undefined}>
            <Icon name="book" />Courses
          </Link>
        </nav>
      </aside>
      <main className="main-content">{children}</main>
    </div>
  );
}

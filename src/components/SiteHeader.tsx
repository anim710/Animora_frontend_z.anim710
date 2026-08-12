"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

const links = [
  { href: "/courses", label: "Courses" },
  { href: "/categories", label: "Categories" },
  { href: "/reviews", label: "Reviews" },
  { href: "/enrollments", label: "Enrollments" },
];

export function SiteHeader() {
  const { user, ready, logout } = useAuth();
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <header className={`site-header ${isHome ? "site-header--home" : ""}`}>
      <div className="site-header__inner">
        <Link href="/" className="brand-mark" aria-label="Animora home">
          Animora
        </Link>

        <nav className="site-nav" aria-label="Primary">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={pathname.startsWith(link.href) ? "is-active" : ""}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="site-header__actions">
          {!ready ? (
            <span className="muted">…</span>
          ) : user ? (
            <>
              <span className="user-chip">
                {user.name}
                <em>{user.role.toLowerCase()}</em>
              </span>
              <button type="button" className="btn btn--ghost" onClick={logout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn--ghost">
                Log in
              </Link>
              <Link href="/register" className="btn btn--solid">
                Join
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const path = usePathname();

  return (
    <header style={{
      position: "sticky", top: 0, zIndex: 50,
      backgroundColor: "rgba(10,10,10,0.88)",
      backdropFilter: "blur(20px)",
      WebkitBackdropFilter: "blur(20px)",
      borderBottom: "1px solid rgba(255,255,255,0.07)",
    }}>
      <div style={{
        maxWidth: "1280px", margin: "0 auto",
        padding: "0 24px", height: "64px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        {/* Logo */}
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: "10px", textDecoration: "none" }}>
          <div style={{
            width: "36px", height: "36px", borderRadius: "50%",
            backgroundColor: "#C8FF00",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
          <span style={{ fontWeight: 800, fontSize: "16px", color: "#fff", letterSpacing: "-0.02em" }}>
            Agente Logístico <span style={{ color: "#C8FF00" }}>AI</span>
          </span>
        </Link>

        {/* Nav links */}
        <nav style={{ display: "flex", alignItems: "center", gap: "4px" }}>
          {[
            { href: "/",           label: "Dashboard" },
            { href: "/prediccion", label: "Predicción" },
            { href: "/chat",       label: "Chat Operativo" },
          ].map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={path === href ? "nav-active" : "nav-link"}
              style={{ textDecoration: "none", display: "inline-block" }}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

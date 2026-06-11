"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const path = usePathname();
  const link = (href: string, label: string) => (
    <Link
      href={href}
      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
        path === href ? "bg-indigo-600 text-white" : "text-gray-400 hover:text-white"
      }`}
    >
      {label}
    </Link>
  );

  return (
    <header className="border-b border-gray-800 bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <span className="font-bold text-white tracking-tight">
          📦 Agente Logístico <span className="text-indigo-400">AI</span>
        </span>
        <nav className="flex gap-2">
          {link("/", "Dashboard")}
          {link("/prediccion", "Predicción")}
          {link("/chat", "Chat Operativo")}
        </nav>
      </div>
    </header>
  );
}

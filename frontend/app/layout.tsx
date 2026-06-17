import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Agente Logístico AI",
  description: "Sistema multi-agente de operaciones y logística",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body style={{ backgroundColor: "#0A0A0A", minHeight: "100vh", color: "#fff" }}>
        <Navbar />
        <main style={{ maxWidth: "1280px", margin: "0 auto", padding: "48px 24px" }}>
          {children}
        </main>
      </body>
    </html>
  );
}

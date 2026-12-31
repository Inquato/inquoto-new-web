"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { nav, site } from "@/content/site";

export default function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", esc); return () => removeEventListener("keydown", esc);
  }, []);
  const active = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));
  return (
    <header className="header">
      <div className={`navbar ${open ? "is-open" : ""}`}>
        <Link href="/" className="brand" aria-label={`${site.name} home`}>
          <Image src="/brand/logo-white.png" alt={site.name} width={98} height={28} priority />
        </Link>
        <nav id="menu" className="navlinks" aria-label="Main">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} aria-current={active(n.href) ? "page" : undefined}>{n.label}</Link>
          ))}
        </nav>
        <Link href="/contact" className="btn btn-small">Let&apos;s talk <span aria-hidden="true">↗</span></Link>
        <button className="burger" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
          <span className="sr">Menu</span><i /><i />
        </button>
      </div>
    </header>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/videos", label: "VIDEOS" },
  { href: "/fechas", label: "FECHAS" },
  { href: "/acerca-de", label: "ACERCA DE" },
] as const;

function HomeIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
      <path
        d="M2 6.5 L7 2.2 L12 6.5 V12 H9 V8.2 H5 V12 H2 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function NavHeader() {
  const pathname = usePathname();

  if (pathname === "/reproductor") return null;

  const home = pathname === "/";

  return (
    <header className="pointer-events-none fixed inset-x-0 top-[16px] z-10 flex justify-center px-[8px] sm:px-[16px]">
      <nav
        aria-label="Secciones"
        className="pointer-events-auto flex items-center rounded-full bg-black px-[8px] py-[11px] shadow-[0_10px_28px_rgba(0,0,0,0.45)] sm:px-[22px]"
      >
        <Link
          href="/"
          aria-label="Inicio"
          aria-current={home ? "page" : undefined}
          className={`flex items-center transition-colors hover:text-signal-red ${home ? "text-signal-red" : "text-pure-white"}`}
        >
          <HomeIcon />
        </Link>
        {links.map((link) => {
          const active = pathname === link.href;

          return (
            <span key={link.href} className="flex items-center">
              <span
                aria-hidden
                className="px-[5px] text-[12px] leading-none font-extrabold whitespace-nowrap text-pure-white sm:px-[16px] sm:text-[14px]"
              >
                |
              </span>
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`text-[12px] leading-none font-extrabold tracking-normal whitespace-nowrap transition-colors hover:text-signal-red sm:text-[14px] ${
                  active ? "text-signal-red" : "text-pure-white"
                }`}
              >
                {link.label}
              </Link>
            </span>
          );
        })}
      </nav>
    </header>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Dict } from "@/i18n/en";

const ICONS: Record<string, React.ReactNode> = {
  "/": <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z" />,
  "/coach": <path d="M5 5h14a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-8l-4 3v-3H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" />,
  "/routine": (
    <>
      <path d="M8 6h12M8 12h12M8 18h12" />
      <circle cx="4" cy="6" r="0.6" />
      <circle cx="4" cy="12" r="0.6" />
      <circle cx="4" cy="18" r="0.6" />
    </>
  ),
  "/profile": (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
    </>
  ),
};

export function Nav({ t }: { t: Dict["nav"] }) {
  const path = usePathname();
  const items = [
    ["/", t.home],
    ["/coach", t.coach],
    ["/routine", t.routine],
    ["/profile", t.profile],
  ] as const;
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-card/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-md">
        {items.map(([href, label]) => {
          const on = href === "/" ? path === "/" : path.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-1 flex-col items-center gap-1 pt-2.5 pb-[max(0.6rem,env(safe-area-inset-bottom))] text-[11px] font-medium ${
                on ? "text-accent" : "text-muted"
              }`}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={on ? 2 : 1.6} strokeLinecap="round" strokeLinejoin="round">
                {ICONS[href]}
              </svg>
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PRIMARY_NAV_ITEMS, isNavActive } from "./SiteHeader";

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <div
      className="no-print fixed bottom-4 inset-x-0 z-40 flex justify-center px-3 pointer-events-none"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <nav
        aria-label="แถบนำทางหลัก"
        className="pointer-events-auto inline-flex items-center gap-1 bg-white/95 backdrop-blur-md border border-[#0A0D16]/10 shadow-[0_10px_30px_rgba(10,13,22,0.10)] rounded-full p-1.5"
      >
        {PRIMARY_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isNavActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`inline-flex items-center justify-center gap-2 h-11 px-4 sm:px-5 rounded-full text-[13px] sm:text-[14px] transition-colors duration-200 whitespace-nowrap ${
                active
                  ? "bg-[#0B2499] text-white font-semibold"
                  : "text-[#4B5565] font-medium hover:bg-[#F3F5F9] hover:text-[#0A0D16]"
              }`}
            >
              <Icon
                size={18}
                weight={active ? "fill" : "regular"}
                aria-hidden="true"
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

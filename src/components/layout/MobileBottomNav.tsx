"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PRIMARY_NAV_ITEMS, isNavActive } from "./SiteHeader";

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="แถบนำทางมือถือ"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[#0A0D16]/10"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <div className="grid grid-cols-4 h-16 max-w-md mx-auto px-2">
        {PRIMARY_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isNavActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center justify-center gap-1 rounded-xl my-1 text-[12px] transition-colors duration-200 ${
                active
                  ? "text-[#0B2499] font-semibold bg-[#E2E8FB]/70"
                  : "text-[#4B5565] font-medium hover:text-[#0A0D16]"
              }`}
            >
              <Icon
                size={20}
                weight={active ? "fill" : "regular"}
                aria-hidden="true"
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

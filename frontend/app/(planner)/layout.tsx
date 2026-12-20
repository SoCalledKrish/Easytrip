import type { Metadata } from "next";
import Link from "next/link";
import { AccountNav } from "@/components/account-nav";
import { SessionProvider } from "@/components/session";

export const metadata: Metadata = {
  title: { default: "EasyTrip", template: "%s | EasyTrip" },
};

const LINKS = [
  ["/cities", "Cities"],
  ["/places", "Places"],
  ["/routes", "Distances"],
  ["/plan", "Trip cost"],
];

export default function PlannerLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <div className="planner">
        <nav className="navbar planner-nav" aria-label="Main">
          <Link href="/" className="brand">
            <div className="brand-mark">A</div>
            <span>EasyTrip</span>
          </Link>

          <div className="nav-links">
            {LINKS.map(([href, label]) => (
              <Link key={href} href={href}>
                {label}
              </Link>
            ))}
          </div>

          <AccountNav />
        </nav>

        <main className="planner-main">{children}</main>

        <footer>
          <Link href="/" className="brand">
            <div className="brand-mark">A</div>
            <span>EasyTrip</span>
          </Link>

          <span>Costs, distances and times are approximate. Check before you travel.</span>
        </footer>
      </div>
    </SessionProvider>
  );
}

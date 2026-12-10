import { Shell } from "@/components/Shell";
import { requireCreative } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function CreativeLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await requireCreative();
  const [newEnq, newOrders] = await Promise.all([
    db.enquiry.count({ where: { profileId: profile.id, status: "NEW" } }),
    db.order.count({ where: { profileId: profile.id, status: 0 } }),
  ]);
  const initials = profile.name
    .split(/\s+/)
    .map((x) => x[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <Shell
      who={{ name: profile.name, sub: profile.title, initials, photo: profile.photo }}
      items={[
        { href: "/app/today", icon: "home", label: "Today", badge: newEnq },
        { href: "/app/opportunities", icon: "spark", label: "Opportunities" },
        { href: "/app/website", icon: "page", label: "Website" },
        { href: "/app/merch", icon: "shirt", label: "Merch", badge: newOrders },
        { href: "/app/settings", icon: "gear", label: "Settings" },
      ]}
      extra={[{ href: "/" + profile.handle, icon: "eye", label: "View my live site" }]}
    >
      {children}
    </Shell>
  );
}

import { Shell } from "@/components/Shell";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const me = await requireAdmin();
  const [newOrders, inReview] = await Promise.all([db.order.count({ where: { status: 0 } }), db.ad.count({ where: { status: "In review" } })]);
  return (
    <Shell
      admin
      who={{ name: "BVR console", sub: me.email, initials: "BVR" }}
      items={[
        { href: "/admin", icon: "chart", label: "Overview" },
        { href: "/admin/talent", icon: "users", label: "Talent" },
        { href: "/admin/opportunities", icon: "spark", label: "Opportunities" },
        { href: "/admin/orders", icon: "box", label: "Merch orders", badge: newOrders },
        { href: "/admin/ads", icon: "megaphone", label: "Advertising", badge: inReview },
        { href: "/admin/staff", icon: "gear", label: "Staff" },
      ]}
    >
      {children}
    </Shell>
  );
}

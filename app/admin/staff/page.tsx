import { Head } from "@/components/Head";
import { db } from "@/lib/db";
import { ago } from "@/lib/format";
import { StaffForm } from "./StaffForm";

export const metadata = { title: "Staff" };

export default async function StaffPage() {
  const staff = await db.user.findMany({ where: { role: "ADMIN" }, orderBy: { createdAt: "asc" } });
  return (
    <>
      <Head title="Staff" />
      <div className="grid g2" style={{ alignItems: "start" }}>
        <div className="box">
          <h2>BVR staff with console access</h2>
          <div className="list">
            {staff.map((s) => (
              <div className="it" key={s.id}>
                <div className="bd">
                  <b>{s.email}</b>
                  <span className="muted" style={{ display: "block", fontSize: 13 }}>
                    added {ago(s.createdAt)} · last seen {s.lastSeenAt ? ago(s.lastSeenAt) : "never"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
        <StaffForm />
      </div>
    </>
  );
}

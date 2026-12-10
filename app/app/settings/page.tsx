import { Head } from "@/components/Head";
import { requireCreative } from "@/lib/auth";
import { pj } from "@/lib/json";
import { pkgFor, type Kind } from "@/lib/catalog";
import { ugx } from "@/lib/format";
import { PackagesForm, PasswordForm, PhotoForm, ProfileForm, SocialsForm } from "./forms";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const { user, profile } = await requireCreative();
  const bench = pkgFor(profile.sub, profile.kind as Kind);
  return (
    <>
      <Head title="Settings" />
      <div className="grid g2" style={{ alignItems: "start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 14, minWidth: 0 }}>
          <ProfileForm
            p={{
              name: profile.name,
              title: profile.title,
              city: profile.city,
              handle: profile.handle,
              category: profile.category,
              sub: profile.sub,
              tags: profile.tags,
              momo: profile.momo,
              whatsapp: profile.whatsapp,
            }}
          />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14, minWidth: 0 }}>
          <PhotoForm photo={profile.photo} initials={profile.firstName.slice(0, 1)} />
          <PackagesForm initial={pj(profile.packages, [])} hint={"Similar talent charge from " + ugx(bench[0][1]) + " for " + bench[0][0].toLowerCase() + "."} suggestions={bench} />
          <SocialsForm initial={Object.entries(pj<Record<string, number>>(profile.socials, {}))} />
          <PasswordForm email={user.email} />
        </div>
      </div>
    </>
  );
}

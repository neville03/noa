import Link from "next/link";
import { Head } from "@/components/Head";
import { Icon } from "@/components/Icon";
import { requireCreative } from "@/lib/auth";
import { db } from "@/lib/db";
import { siteDataFor, siteUrl } from "@/lib/site";
import { fmt } from "@/lib/format";
import { WebsiteEditor } from "./WebsiteEditor";
import { CopyButton } from "@/components/ui/CopyButton";

export const metadata = { title: "Website" };

export default async function WebsitePage() {
  const { profile, site } = await requireCreative();
  const [products, enqN, ordersN] = await Promise.all([
    db.product.findMany({ where: { profileId: profile.id } }),
    db.enquiry.count({ where: { profileId: profile.id } }),
    db.order.count({ where: { profileId: profile.id } }),
  ]);
  const data = siteDataFor(profile, site, products);
  const url = siteUrl(profile.handle);
  return (
    <>
      <Head title="Website">
        <CopyButton text={url} label="Copy link" />
        <Link className="btn btn-cobalt btn-sm" href={"/" + profile.handle} target="_blank">
          <Icon n="eye" s={16} />
          Open live site
        </Link>
      </Head>
      <p className="muted lede2">
        Your own website at <b className="mono">noa.ug/{profile.handle}</b>. Socials show your daily content. This site does what they can&apos;t: your story, best
        photos, prices, booking requests and merch, in one professional place.
      </p>
      <div className="grid g4" style={{ marginBottom: 14 }}>
        <div className="kpi">
          <span className="l">Visitors</span>
          <span className="v">{fmt(site?.views ?? 0)}</span>
        </div>
        <div className="kpi">
          <span className="l">Booking requests</span>
          <span className="v">{enqN}</span>
          <span className="s">from the form</span>
        </div>
        <div className="kpi">
          <span className="l">Merch orders</span>
          <span className="v">{ordersN}</span>
        </div>
        <div className="kpi">
          <span className="l">Status</span>
          <span className="v" style={{ fontSize: 22 }}>
            {site?.published === false ? "Hidden" : "Live"}
          </span>
          <span className="s">change it below</span>
        </div>
      </div>
      <WebsiteEditor initial={data} published={site?.published !== false} />
    </>
  );
}

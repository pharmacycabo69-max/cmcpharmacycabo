import type { ArtProduct } from "@/components/campaign/Artwork";
import { SeasonalBanner } from "@/components/campaign/SeasonalBanner";
import { CAMPAIGNS } from "@/lib/campaigns";
import { products } from "@/lib/products";

/** Catalog photos for each campaign's artwork, resolved on the server (the catalog never ships to the browser). */
const ART: Record<string, ArtProduct[]> = Object.fromEntries(CAMPAIGNS.map((c) => [c.id, c.artworkProductIds
  .map((id) => products.find((p) => p.id === id))
  .filter((p): p is NonNullable<typeof p> => !!p && !!p.img)
  .map((p) => ({ id: p.id, img: p.img!, name: p.name }))]));

/** Seasonal campaign slot: renders the active campaign's banner, or nothing at all. */
export function SeasonalCampaign({ placement, className }: { placement: "home" | "pharmacy" | "shop"; className?: string }) {
  return <SeasonalBanner placement={placement} art={ART} className={className} />;
}

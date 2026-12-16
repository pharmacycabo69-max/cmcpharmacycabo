# Seasonal campaigns

The whole campaign system is configured in one place: `lib/campaigns.ts`.

## How it works

- **When it shows.** A campaign appears on its own between `startDate` and `endDate`. Dates are local time in `America/Mazatlan`, which is Los Cabos time.
- **After it ends.** The bar, the banners and the badges disappear. The page goes back to its normal look, with no empty space left behind.
- **`previewMode: true`.** The campaign is visible only where reviewers look:
  - Vercel preview URLs;
  - `localhost`;
  - any page opened with `?campaign=preview`, which then stays on for that browser tab.

  Production visitors never see it. To turn the preview off in a tab, open a page with `?campaign=off`.
- **Review before the start date.** On a preview host, reviewers can see a campaign before it starts. Visitors only see it inside the dates.
- **Rendering.** The campaign is drawn only in the browser, never in the server HTML. A cached page therefore never shows a campaign that has ended, and Google never indexes one.

## Where it appears

| Piece | File | Placement |
|---|---|---|
| Announcement bar | `components/OfferRail.tsx` | First message of the offer rail under the header. The rail's height stays fixed. |
| Premium banner + coupon | `components/campaign/SeasonalCampaign.tsx` | Home, pharmacy section, below the categories. |
| | | `/pharmacy-delivery-cabo-san-lucas`, above "What travelers usually need". |
| | | `/shop`, after the product grid. |
| Digital coupon | `components/campaign/Coupon.tsx` | Inside the banner. Has a working "Copy Code" button. |
| Product badges | `components/campaign/DealBadge.tsx` | Product cards and product pages, for `eligibleProductIds` only. |
| Deals list | `/shop?deals=<campaign id>` | Shows only the participating products. The page is noindex. |

## Rules that do not change between seasons

- **Eligible products.** Only selected OTC products. A test fails if a prescription or controlled product is added to `eligibleProductIds`.
- **Excluded services.** Doctor visits, video consultations, IV therapy, nursing, lab and imaging are never part of a campaign.
- **Payments.** Stripe, checkout, bookings, CRM, WhatsApp flows, inventory and the manual confirmation are not touched. The pharmacist applies the code to the total confirmed with the client.
- **Prices.** Old and sale prices appear only with `showSalePrice: true`. That needs real prices and the owner's written authorization.
- **Combining offers.** A seasonal campaign replaces the monthly promo (`lib/promo.ts`) while it is active. Offers are not combined.

## Analytics

These events go to GA4:

- `seasonal_banner_view`
- `seasonal_banner_click`
- `coupon_copy`
- `holiday_deal_click`
- `seasonal_campaign_conversion`

Each event carries only `campaign` (the id) and `placement` (`bar`, `home`, `pharmacy`, `shop` or `product`). The conversion event also carries the request reference. Events never include products, names, contact details or health information. Do not import these events into ad platforms.

## Creating the next campaign (for example Valentine's Day)

1. **Copy the block.** In `lib/campaigns.ts`, copy the `holiday-savings-2026` block. Change these fields:
   - `id`, for example `valentines-2027`;
   - `season`;
   - `campaignName`;
   - `startDate` and `endDate`.
2. **Write the texts.** Fill in `headline`, `slogan`, `description` and `bar`, plus `ctaText`, the terms and the badge labels.
   - Do not make medical claims.
   - Do not use fake countdowns or invented discounts.
3. **Set the offer.** Set `discountType`, `discountValue` and `couponCode`. Change `ctaUrl` to `/shop?deals=<new id>`.
4. **Choose the products.** Set `eligibleProductIds` to OTC products with real prices. Set `artworkProductIds` to 3 of them that have photos.
5. **Choose the colors.** Set `backgroundColor` and `accentColor`. Keep the CMC blue as the base.
6. **Add photography (optional).** Set `desktopImage` and `mobileImage` to WebP or AVIF files in `/public/campaigns/`. Without them, the banner uses the vector artwork with the catalog photos.
7. **Test and review.**
   - Run `npm test`, which checks the products, dates, privacy and payments.
   - Open the Vercel preview.
   - After the owner approves, set `previewMode: false`.
8. **Clean up.** Old campaigns can stay in the list. They switch off by date.

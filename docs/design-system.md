# Souk design system

Warm, modern, editorial. Off-white paper and deep ink, one terracotta accent, serif display type, a lot of air.
Reference sites (Etsy, Farfetch) informed structure only: no copy, imagery, names, colours or fonts are borrowed.

## 1. Colour tokens

Values map 1:1 to the shadcn CSS variables in `app/globals.css`. Contrast measured with the WCAG 2.x formula.

| Token | Light | Dark | Checked pair (light / dark) |
|---|---|---|---|
| `--background` | `#FAF7F2` warm paper | `#13161D` ink night | — |
| `--foreground` | `#1A1F2B` deep ink | `#F3EEE6` | 15.4 / 15.7 on background |
| `--card` / `--popover` | `#FFFFFF` | `#1B1F28` | fg on card 16.5 / 14.3 |
| `--primary` | `#A4461F` terracotta | `#E2814F` terracotta glow | as text on bg 5.7 / 6.5 |
| `--primary-foreground` | `#FFFFFF` | `#13161D` | 6.0 / 6.5 on primary |
| `--secondary` | `#EFE8DC` sand | `#272C37` | fg on it 13.5 / 12.1 |
| `--muted` | `#F1EBE2` | `#222631` | — |
| `--muted-foreground` | `#5B6170` | `#A7ABB6` | 5.8 / 7.9 on bg, 5.2 / 6.6 on muted |
| `--accent` | `#F7E4D8` clay tint | `#3A261F` | — |
| `--accent-foreground` | `#7A3317` | `#F5C9B2` | 7.4 / 9.4 on accent |
| `--destructive` | `#B42318` | `#F07466` | 6.2 / 6.4 on bg |
| `--border` | `#E4DDD2` | `#2C313D` | decorative dividers only |
| `--input` | `#8A8276` | `#6E7483` | 3.6 / 3.9 on bg (UI boundary, ≥ 3:1) |
| `--ring` | `#A4461F` | `#E2814F` | 5.7 / 6.5 on bg (focus, ≥ 3:1) |

Extra: `--sale` = `--primary` (sale prices), `--star` `#B7791F` / `#E8B04B` (rating stars, decorative, always paired with a numeric label).
Rule: terracotta is the only saturated colour. Use it for primary actions, sale prices, links on hover and the focus ring, never for large backgrounds.

## 2. Typography

- **Display / headings:** Fraunces (variable, opsz axis), weights 400–600, `--font-serif`. Wordmark "Souk" is Fraunces 600, tracking -0.02em.
- **Body / UI:** Inter (variable), weights 400/500/600, `--font-sans`. Prices use `tabular-nums`.

| Role | Size / line height (mobile → ≥ md) | Font |
|---|---|---|
| Display (hero) | 40/44 → 64/68 | Fraunces 500 |
| H1 | 32/38 → 44/50 | Fraunces 500 |
| H2 (section) | 24/30 → 32/38 | Fraunces 500 |
| H3 (card group) | 20/26 | Fraunces 500 |
| Body | 16/24 | Inter 400 |
| Small / meta | 14/20 | Inter 400–500 |
| Caption / tag | 12/16 | Inter 500 |

Body copy never goes below 14px, and input text stays at 16px so iOS doesn't zoom in.

## 3. Spacing, radius, breakpoints

- Spacing: Tailwind 4px scale. Section rhythm `py-12` mobile, `py-20` ≥ lg. Page gutter `px-4` (16px), `md:px-6`, `lg:px-8`; content max width `max-w-7xl` (1280px).
- Radius: `--radius: 0.625rem` (10px). Cards/images `rounded-lg`, inputs/buttons `rounded-md`, pills/tags/badges `rounded-full`.
- Breakpoints (Tailwind defaults): base 0–639 (designed at 375), `sm` 640, `md` 768, `lg` 1024, `xl` 1280.

## 4. Grid

| Breakpoint | Product grid | Category tiles | Seller row | Catalog layout |
|---|---|---|---|---|
| base (375) | 2 cols, gap 12 | 2 cols | horizontal scroll-snap | filters in Sheet |
| md (768) | 3 cols, gap 16 | 3 cols | 3 cols | filters in Sheet |
| lg (1024) | 3 cols + 256px sidebar | 6 cols | 3 cols | sticky sidebar |
| xl (1280) | 4 cols + 256px sidebar, gap 24 | 6 cols | 6 cols | sticky sidebar |

## 5. Component specs

**Header** — sticky, `bg-background/95` with backdrop blur and a bottom border.
Row 1 (h-16): menu button (mobile only) · "Souk" wordmark · search field (full width on md+; below the row on mobile) · wishlist and cart icon buttons with count badges.
Row 2 (lg+ only, h-11): category links in Inter 14/500. Each icon button is 44×44, has an `aria-label` and the count is in the accessible name ("Cart, 2 items").

**Category mega menu** — desktop: shadcn `NavigationMenu`, opens on hover *and* on Enter/Space/arrow keys, full container width panel with 3 columns of sub-links + 1 editorial image tile; Esc closes. Mobile: `Sheet` from the left with an accordion of categories, 48px rows.

**Product card** — whole card is one link to `/products/[slug]`; wishlist heart is a separate button layered on top (not nested in the link).
Image 4:5, `rounded-lg`, second image fades in on hover/focus (200ms, disabled under `prefers-reduced-motion`). Below: seller name (small, muted) · product name (body, 2-line clamp) · price row (sale price in terracotta + struck-through original in muted with `sr-only` "was") · stars + "(124)" · "Free shipping" tag. Heart: 36px round button, `aria-label="Save {name} to wishlist"`, `aria-pressed`.

**Seller badge** — inline pill: 24px avatar · seller name · `BadgeCheck` icon in primary when verified, with `sr-only` "Verified seller". Seller card: 64px avatar, Fraunces name, city, ★ rating · sales count.

**Filters** — groups separated by borders, each with a heading: Category (radio links), Seller (checkboxes), Price (min/max number inputs), Minimum rating (radio 4★+, 3★+), Free shipping (switch). Changes update the URL search params; "Clear all" link at top. Mobile: a "Filters (n)" button opens a bottom `Sheet` with a sticky "Show n results" footer.

**Buttons** — heights 40 (default), 36 (sm), 48 (lg). Primary: terracotta fill. Secondary: sand fill. Outline: `--input` border. Ghost: for icon buttons. All have a 2px `--ring` focus ring with 2px offset; minimum touch target 44px.

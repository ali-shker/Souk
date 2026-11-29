import { z } from "zod";

import { getCartProducts } from "@/lib/products";

const idsSchema = z
  .string()
  .max(50 * 37)
  .transform((s) => s.split(",").filter(Boolean))
  .pipe(z.array(z.string().max(36)).max(50));

/** GET /api/cart-products?ids=a,b,c → CartProduct[] for the client-side cart. Read-only. */
export async function GET(request: Request) {
  const parsed = idsSchema.safeParse(new URL(request.url).searchParams.get("ids") ?? "");
  if (!parsed.success) {
    return Response.json({ error: "Invalid ids" }, { status: 400 });
  }
  const products = await getCartProducts(parsed.data);
  return Response.json(products, { headers: { "Cache-Control": "no-store" } });
}

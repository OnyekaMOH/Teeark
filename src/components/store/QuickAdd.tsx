import Link from "next/link";
import { Plus } from "lucide-react";
import { addToCart } from "@/app/(store)/cart/actions";

type Props = { productId: string; slug: string; name: string; sizes: string[]; soldOut: boolean };

/**
 * The plus button on each product card.
 * One-size pieces are added straight to the bag. Pieces with several sizes open the product page,
 * because the customer has to pick a size first.
 */
export function QuickAdd({ productId, slug, name, sizes, soldOut }: Props) {
  if (soldOut) return null;
  const button =
    "flex h-10 w-10 items-center justify-center rounded-full bg-surface text-brown ring-1 ring-line transition hover:bg-brown hover:text-cream";

  if (sizes.length <= 1) {
    return (
      <form action={addToCart}>
        <input type="hidden" name="productId" value={productId} />
        <input type="hidden" name="size" value={sizes[0] ?? ""} />
        <button type="submit" aria-label={`Add ${name} to bag`} title="Add to bag" className={button}>
          <Plus className="h-5 w-5" aria-hidden="true" />
        </button>
      </form>
    );
  }
  return (
    <Link href={`/shop/${slug}`} aria-label={`Choose a size for ${name}`} title="Choose a size" className={button}>
      <Plus className="h-5 w-5" aria-hidden="true" />
    </Link>
  );
}

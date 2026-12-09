import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { ProductForm } from "@/components/admin/ProductForm";
import { PageTitle } from "@/components/admin/ui";
import { availableOf } from "@/lib/catalog";


export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [p] = await db.select().from(schema.products).where(eq(schema.products.id, id)).limit(1);
  if (!p) notFound();

  return (
    <div className="space-y-8">
      <PageTitle
        eyebrow={`${availableOf(p)} available · ${p.sold} sold`}
        title={p.name}
      />
      <ProductForm
        initial={{
          id: p.id,
          name: p.name,
          description: p.description,
          category: p.category,
          condition: p.condition,
          priceNaira: String(p.priceKobo / 100),
          compareAtNaira: p.compareAtKobo ? String(p.compareAtKobo / 100) : "",
          quantity: p.quantity,
          sold: p.sold,
          sizes: p.sizes.join(", "),
          measurements: p.measurements.map((m) => `${m.label}: ${m.value}`).join("\n"),
          flaws: p.flaws ?? "",
          status: p.status,
          isFeatured: p.isFeatured,
          isClearance: p.isClearance,
          images: p.images,
        }}
      />
    </div>
  );
}


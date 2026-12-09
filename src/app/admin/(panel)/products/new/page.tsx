import { ProductForm } from "@/components/admin/ProductForm";
import { PageTitle } from "@/components/admin/ui";

export default function NewProductPage() {
  return (
    <div className="space-y-8">
      <PageTitle eyebrow="Products" title="Add a product" />
      <ProductForm
        initial={{
          name: "",
          description: "",
          category: "",
          condition: "new",
          priceNaira: "",
          compareAtNaira: "",
          quantity: 1,
          sold: 0,
          sizes: "",
          measurements: "",
          flaws: "",
          status: "active",
          isFeatured: false,
          isClearance: false,
          images: [],
        }}
      />
    </div>
  );
}

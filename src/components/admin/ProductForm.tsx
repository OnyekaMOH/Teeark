"use client";

import { useActionState, useState } from "react";
import { saveProduct, type ProductFormState } from "@/app/admin/(panel)/products/actions";
import { SubmitButton } from "@/components/store/SubmitButton";
import { PRODUCT_CATEGORIES } from "@/db/schema";

type Initial = {
  id?: string;
  name: string;
  description: string;
  category: string;
  condition: "new" | "thrifted";
  priceNaira: string;
  compareAtNaira: string;
  quantity: number;
  sold: number;
  sizes: string;
  measurements: string;
  flaws: string;
  status: "active" | "hidden" | "archived";
  isFeatured: boolean;
  isClearance: boolean;
  images: string[];
};

const LABELS: Record<string, string> = {
  dresses: "Dresses",
  tops: "Tops",
  skirts: "Skirts",
  playsuits: "Playsuits",
  "two-piece": "Two-piece sets",
};

const initialState: ProductFormState = {};

export function ProductForm({ initial }: { initial: Initial }) {
  const [state, action] = useActionState(saveProduct, initialState);
  const [condition, setCondition] = useState<"new" | "thrifted">(initial.condition);
  const [photos, setPhotos] = useState<string[]>(initial.images);
  const editing = Boolean(initial.id);

  return (
    <form action={action} className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
      {initial.id ? <input type="hidden" name="id" value={initial.id} /> : null}

      <div className="space-y-8">
        <Section title="Product">
          <Field label="Name" name="name" defaultValue={initial.name} required />
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="category">Category</Label>
              <select id="category" name="category" defaultValue={initial.category || ""} required className="input">
                <option value="" disabled>Choose…</option>
                {PRODUCT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{LABELS[c]}</option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="condition">Condition</Label>
              <select
                id="condition"
                name="condition"
                value={condition}
                onChange={(e) => setCondition(e.target.value as "new" | "thrifted")}
                className="input"
              >
                <option value="new">New</option>
                <option value="thrifted">Thrifted (one of a kind)</option>
              </select>
            </div>
          </div>
          <div>
            <Label htmlFor="description">Description</Label>
            <textarea id="description" name="description" rows={6} defaultValue={initial.description} className="input" placeholder="Fabric, fit, how to style it. Plain sentences work best." />
          </div>
        </Section>

        <Section title="Price and stock">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Price (₦)" name="priceNaira" type="number" inputMode="numeric" min={1} defaultValue={initial.priceNaira} required />
            <Field label="Was-price (₦), optional" name="compareAtNaira" type="number" inputMode="numeric" min={1} defaultValue={initial.compareAtNaira} />
            <div>
              <Field
                label="Pieces available"
                name="quantity"
                type="number"
                inputMode="numeric"
                min={condition === "thrifted" ? 1 : 0}
                max={condition === "thrifted" ? 1 : 500}
                defaultValue={String(initial.quantity)}
                required
              />
              <p className="mt-1 text-xs text-muted">{initial.id ? `${initial.sold} already sold` : "Set the number of pieces you have."}</p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Sizes (UK), comma separated" name="sizes" defaultValue={initial.sizes} placeholder="8, 10, 12" />
            <div className="flex items-end gap-6 pb-2 text-sm">
              <label className="flex items-center gap-2"><input type="checkbox" name="isFeatured" defaultChecked={initial.isFeatured} className="h-4 w-4 accent-brown" /> Featured</label>
              <label className="flex items-center gap-2"><input type="checkbox" name="isClearance" defaultChecked={initial.isClearance} className="h-4 w-4 accent-brown" /> Clearance</label>
            </div>
          </div>
        </Section>

        <Section title="Measurements and condition">
          <div>
            <Label htmlFor="measurements">Measurements, one per line as “Label: value”</Label>
            <textarea id="measurements" name="measurements" rows={4} defaultValue={initial.measurements} className="input font-mono text-sm" placeholder={"Bust: 84 cm\nWaist: 66 cm\nLength: 118 cm"} />
          </div>
          {condition === "thrifted" ? (
            <div>
              <Label htmlFor="flaws">Visible stains, defects or imperfections</Label>
              <textarea id="flaws" name="flaws" rows={3} defaultValue={initial.flaws} className="input" placeholder="Small mark on the lower hem. Write “None found” if the piece is clean." />
            </div>
          ) : null}
        </Section>
      </div>

      <div className="space-y-8">
        <Section title="Photos">
          {photos.length > 0 ? (
            <ul className="grid grid-cols-3 gap-2">
              {photos.map((src) => (
                <li key={src} className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" loading="lazy" decoding="async" className="aspect-[4/5] w-full object-cover" />
                  <label className="mt-1 flex items-center gap-1 text-xs">
                    <input type="checkbox" name="keepImages" value={src} defaultChecked className="h-3.5 w-3.5 accent-brown" /> Keep
                  </label>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">No photos yet.</p>
          )}
          <div>
            <Label htmlFor="photos">Add photos (JPG, PNG or WebP, up to 6 MB each)</Label>
            <input
              id="photos"
              name="photos"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="mt-2 block w-full text-sm file:mr-4 file:border-0 file:bg-brown file:px-4 file:py-2 file:text-cream"
              onChange={(e) => {
                const files = Array.from(e.target.files ?? []);
                setPhotos((prev) => [...prev, ...files.map((f) => URL.createObjectURL(f))]);
              }}
            />
            <p className="mt-2 text-xs text-muted">Use natural light, a plain background and at least one full-length photo.</p>
          </div>
        </Section>

        <Section title="Visibility">
          <div>
            <Label htmlFor="status">Shop status</Label>
            <select id="status" name="status" defaultValue={initial.status} className="input">
              <option value="active">Live in the shop</option>
              <option value="hidden">Hidden (saved, not shown)</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </Section>

        {state.error ? <p role="alert" className="border border-danger/30 bg-cream p-4 text-sm text-danger">{state.error}</p> : null}

        <div className="sticky bottom-0 -mx-4 flex gap-3 border-t border-line bg-linen px-4 py-4 md:static md:mx-0 md:border-0 md:bg-transparent md:p-0">
          <SubmitButton pendingLabel="Saving…" className="h-12 flex-1 md:flex-none md:px-10">
            {editing ? "Save changes" : "Publish product"}
          </SubmitButton>
        </div>
      </div>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4 border border-line bg-cream p-5 md:p-6">
      <h2 className="font-display text-2xl">{title}</h2>
      {children}
    </section>
  );
}

function Label({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium">{children}</label>;
}

function Field({ label, name, ...rest }: { label: string; name: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <Label htmlFor={name}>{label}</Label>
      <input id={name} name={name} className="input" {...rest} />
    </div>
  );
}

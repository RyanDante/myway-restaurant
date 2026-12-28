"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { adminApi, errorText } from "@/lib/admin-session";
import type { MenuItem } from "@/lib/constants";
import { Button, Dialog, Field, Notice } from "./ui";

/** The categories the public menu shows, by the key saved with each dish. */
export const MENU_CATEGORIES: Record<string, string> = {
  starters: "Starters & Appetizers",
  salads: "Salads",
  burgers: "Burgers",
  pizzas: "Pizzas",
  pasta_rice: "Pasta & Rice",
  chicken: "Chicken Dishes",
  beef_lamb: "Beef, Pork & Lamb",
  seafood: "Seafood",
  local: "Local Specialities",
  desserts: "Desserts",
  ice_cream: "Ice Cream",
  fruit_juice: "Fruit Juice",
  cocktails_shakes: "Cocktails & Shakes",
  wines_champagne: "Wines & Champagne",
  non_alcoholic_beverages: "Non-Alcoholic",
  beers: "Beers",
  spirits_liqueurs: "Spirits & Liqueurs",
};

const EMPTY: MenuItem = {
  id: "",
  nameEn: "",
  nameFr: "",
  descriptionEn: "",
  descriptionFr: "",
  price: 0,
  category: "starters",
  image: "",
  dietary: [],
  featured: false,
  soldOut: false,
};

export function MenuItemDialog({
  item,
  onClose,
  onSaved,
}: {
  item: MenuItem | null;
  onClose: () => void;
  onSaved: (item: MenuItem) => void;
}) {
  const [form, setForm] = useState<MenuItem>({ ...EMPTY, ...item });
  const [price, setPrice] = useState(item ? String(item.price) : "");
  const [tag, setTag] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const change = (next: Partial<MenuItem>) => setForm((previous) => ({ ...previous, ...next }));
  const tags = form.dietary ?? [];

  const addTag = () => {
    const value = tag.trim();
    if (value && !tags.includes(value)) change({ dietary: [...tags, value] });
    setTag("");
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    setError("");
    try {
      const { id, ...fields } = form;
      const body = { ...fields, nameFr: form.nameFr || form.nameEn, price: Number(price) };
      const { data } = item
        ? await adminApi<{ data: MenuItem }>(`/api/menu/${encodeURIComponent(id)}`, "PUT", body)
        : await adminApi<{ data: MenuItem }>("/api/menu", "POST", { ...body, id: id.trim() });
      onSaved(data);
    } catch (reason) {
      setError(errorText(reason));
      setIsSaving(false);
    }
  };

  const checkbox = (label: string, field: "featured" | "soldOut") => (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
      <input
        type="checkbox"
        checked={!!form[field]}
        onChange={(event) => change({ [field]: event.target.checked })}
        className="h-5 w-5 accent-gold-500"
      />
      {label}
    </label>
  );

  return (
    <Dialog title={item ? "Edit dish" : "Add a dish"} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="English name">
            {(props) => <input {...props} value={form.nameEn} onChange={(event) => change({ nameEn: event.target.value })} required />}
          </Field>
          <Field label="French name (optional)">
            {(props) => <input {...props} value={form.nameFr} onChange={(event) => change({ nameFr: event.target.value })} />}
          </Field>
          <Field label="Price in FCFA">
            {(props) => (
              <input {...props} type="number" inputMode="numeric" min={1} step={1} value={price} onChange={(event) => setPrice(event.target.value)} required />
            )}
          </Field>
          <Field label="Category">
            {(props) => (
              <select {...props} value={form.category} onChange={(event) => change({ category: event.target.value })}>
                {!MENU_CATEGORIES[form.category] && <option value={form.category}>{form.category} (not shown)</option>}
                {Object.entries(MENU_CATEGORIES).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            )}
          </Field>
        </div>
        <Field label="English description (optional)">
          {(props) => <textarea {...props} rows={2} value={form.descriptionEn} onChange={(event) => change({ descriptionEn: event.target.value })} />}
        </Field>
        <Field label="French description (optional)">
          {(props) => <textarea {...props} rows={2} value={form.descriptionFr} onChange={(event) => change({ descriptionFr: event.target.value })} />}
        </Field>
        <Field label="Photo (optional)" hint="The photo's Cloudinary name, such as fine_plating, or its full web address.">
          {(props) => <input {...props} value={form.image} onChange={(event) => change({ image: event.target.value })} />}
        </Field>
        {!item && (
          <Field label="Dish ID (optional)" hint="Made from the English name if you leave it empty.">
            {(props) => <input {...props} value={form.id} onChange={(event) => change({ id: event.target.value })} placeholder="ndole-royale" />}
          </Field>
        )}
        <Field label="Dietary labels (optional)" hint="Such as Vegetarian or Gluten-Free. Press Enter to add each one.">
          {(props) => (
            <div className="flex gap-2">
              <input
                {...props}
                value={tag}
                onChange={(event) => setTag(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key !== "Enter") return;
                  event.preventDefault();
                  addTag();
                }}
              />
              <Button onClick={addTag}>Add</Button>
            </div>
          )}
        </Field>
        {tags.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {tags.map((value) => (
              <li key={value} className="flex items-center rounded-full border border-rule pl-3 text-sm">
                {value}
                <button
                  type="button"
                  aria-label={`Remove ${value}`}
                  onClick={() => change({ dietary: tags.filter((other) => other !== value) })}
                  className="cursor-pointer p-2 text-dusk hover:text-wine"
                >
                  <X className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap gap-x-8">
          {checkbox("Show in Chef's specials", "featured")}
          {checkbox("Sold out", "soldOut")}
        </div>
        {error && <Notice>{error}</Notice>}
        <Button type="submit" kind="primary" className="w-full" disabled={isSaving}>
          {isSaving ? "Saving..." : "Save dish"}
        </Button>
      </form>
    </Dialog>
  );
}

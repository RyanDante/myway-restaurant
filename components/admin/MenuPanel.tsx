"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Pencil, Plus, Star, Trash2 } from "lucide-react";
import { adminApi, errorText } from "@/lib/admin-session";
import type { MenuItem } from "@/lib/constants";
import { getCloudinaryImageUrl } from "@/lib/cloudinary";
import { cn, formatPrice } from "@/lib/utils";
import { MENU_CATEGORIES, MenuItemDialog } from "./MenuItemDialog";
import { Button, buttonClass, Field, Loading, Notice, PageTitle } from "./ui";

const PAGE_SIZE = 20;

export interface MenuState {
  items: MenuItem[] | null;
  error: string;
  reload: () => void;
  change: (update: (items: MenuItem[]) => MenuItem[]) => void;
}

function Photo({ item }: { item: MenuItem }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-table">
      {item.image && !failed && (
        <Image
          src={getCloudinaryImageUrl(item.image).replace("f_auto,q_auto/", "f_auto,q_auto,c_fill,w_160,h_160/")}
          alt=""
          fill
          // Staff can enter any image address, not only hosts in next.config.ts
          unoptimized
          className="object-cover"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

export function MenuPanel({
  items,
  error,
  reload,
  change,
  notify,
}: MenuState & { notify: (ok: boolean, text: string) => void }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [show, setShow] = useState<"all" | "sold-out" | "featured">("all");
  const [limit, setLimit] = useState(PAGE_SIZE);
  /** The dish being edited, "new" for an empty form, or null when closed. */
  const [editing, setEditing] = useState<MenuItem | "new" | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const words = search.trim().toLowerCase();
  const found = (items ?? []).filter(
    (item) =>
      (category === "all" || item.category === category) &&
      (show === "all" || (show === "sold-out" ? item.soldOut : item.featured)) &&
      (item.nameEn.toLowerCase().includes(words) || item.nameFr.toLowerCase().includes(words)),
  );

  const replace = (item: MenuItem) => change((all) => all.map((other) => (other.id === item.id ? item : other)));

  const toggle = async (item: MenuItem, field: "soldOut" | "featured") => {
    const value = !item[field];
    setBusyId(item.id);
    try {
      await adminApi(`/api/menu/${encodeURIComponent(item.id)}`, "PUT", { [field]: value });
      replace({ ...item, [field]: value });
    } catch (reason) {
      notify(false, `${item.nameEn}: ${errorText(reason)}`);
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (item: MenuItem) => {
    if (!confirm(`Permanently delete "${item.nameEn}" from the menu? If it is only unavailable for now, mark it as sold out instead.`))
      return;
    setBusyId(item.id);
    try {
      await adminApi(`/api/menu/${encodeURIComponent(item.id)}`, "DELETE");
      change((all) => all.filter(({ id }) => id !== item.id));
      notify(true, `"${item.nameEn}" was deleted from the menu.`);
    } catch (reason) {
      notify(false, `${item.nameEn}: ${errorText(reason)}`);
    } finally {
      setBusyId(null);
    }
  };

  const filter = <T,>(set: (value: T) => void) => (value: T) => {
    set(value);
    setLimit(PAGE_SIZE);
  };

  return (
    <div>
      <PageTitle
        action={
          <Button kind="primary" disabled={!items} onClick={() => setEditing("new")}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add dish
          </Button>
        }
      >
        Menu
      </PageTitle>

      {error && (
        <div className="mt-6">
          <Notice action={<Button onClick={reload}>Try again</Button>}>{error}</Notice>
        </div>
      )}
      {!items && !error && <Loading>Loading the menu...</Loading>}

      {items && (
        <>
          <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-[2fr_1fr_1fr]">
            <div className="col-span-2 lg:col-span-1">
              <Field label="Search">
                {(props) => (
                  <input {...props} type="search" value={search} onChange={(event) => filter(setSearch)(event.target.value)} placeholder="Dish name" />
                )}
              </Field>
            </div>
            <Field label="Category">
              {(props) => (
                <select {...props} value={category} onChange={(event) => filter(setCategory)(event.target.value)}>
                  <option value="all">All categories</option>
                  {Object.entries(MENU_CATEGORIES).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <Field label="Show">
              {(props) => (
                <select {...props} value={show} onChange={(event) => filter(setShow)(event.target.value as typeof show)}>
                  <option value="all">Every dish</option>
                  <option value="sold-out">Sold out</option>
                  <option value="featured">Chef&apos;s specials</option>
                </select>
              )}
            </Field>
          </div>

          <p role="status" className="mt-6 text-sm text-dusk">
            {found.length === 0 ? "No dishes match." : `Showing ${Math.min(limit, found.length)} of ${found.length}`}
          </p>
          <ul className="mt-3 border-t border-rule">
            {found.slice(0, limit).map((item) => (
              <li key={item.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-rule py-4">
                <Photo item={item} />
                <div className="min-w-0 flex-1 basis-40">
                  <h2 className={cn("wrap-break-word font-medium", item.soldOut && "text-dusk")}>{item.nameEn}</h2>
                  <p className="text-sm tabular-nums text-gold-300">{formatPrice(item.price)}</p>
                  <p className="text-sm text-dusk">{MENU_CATEGORIES[item.category] ?? `${item.category} (not shown on the website)`}</p>
                </div>
                <div className="flex w-full items-center gap-1 sm:w-auto">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={!!item.soldOut}
                    aria-label={`${item.nameEn} is sold out`}
                    disabled={busyId === item.id}
                    onClick={() => toggle(item, "soldOut")}
                    className={buttonClass("quiet", "mr-auto px-0 pr-3 sm:mr-0")}
                  >
                    <span
                      aria-hidden="true"
                      className={cn("flex h-6 w-10 items-center rounded-full p-0.5 transition-colors", item.soldOut ? "bg-wine" : "bg-rule")}
                    >
                      <span className={cn("h-5 w-5 rounded-full bg-linen transition-transform", item.soldOut && "translate-x-4")} />
                    </span>
                    Sold out
                  </button>
                  <button
                    type="button"
                    aria-pressed={!!item.featured}
                    aria-label={`${item.nameEn} is a chef's special`}
                    title="Chef's special"
                    disabled={busyId === item.id}
                    onClick={() => toggle(item, "featured")}
                    className={buttonClass("quiet", "px-3")}
                  >
                    <Star className={cn("h-5 w-5", item.featured && "fill-gold-500 text-gold-500")} />
                  </button>
                  <button type="button" aria-label={`Edit ${item.nameEn}`} title="Edit" onClick={() => setEditing(item)} className={buttonClass("quiet", "px-3")}>
                    <Pencil className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${item.nameEn}`}
                    title="Delete"
                    disabled={busyId === item.id}
                    onClick={() => remove(item)}
                    className={buttonClass("quiet", "px-3 hover:text-wine")}
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
          {found.length > limit && (
            <Button className="mt-6 w-full" onClick={() => setLimit(limit + PAGE_SIZE)}>
              Show more dishes
            </Button>
          )}
        </>
      )}

      {editing && (
        <MenuItemDialog
          item={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={(item) => {
            if (editing === "new") change((all) => [item, ...all]);
            else replace({ ...editing, ...item });
            notify(true, `"${item.nameEn}" was saved.`);
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}

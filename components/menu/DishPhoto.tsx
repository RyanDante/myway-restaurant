import type { ComponentProps } from "react";
import { OptimizedImage } from "@/components/ui/OptimizedImage";
import { getCloudinaryImageUrl } from "@/lib/cloudinary";
import type { MenuItem } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { DishArt } from "./DishArt";

/** A dish's photo, or a drawing of that kind of dish when there is none. */
export function DishPhoto({ dish, ...props }: { dish: MenuItem } & Omit<ComponentProps<typeof OptimizedImage>, "src" | "fallback">) {
  const art = <DishArt dish={dish} />;
  if (dish.noPhoto || !dish.image) {
    return <div className={cn("relative overflow-hidden", props.containerClassName)}>{art}</div>;
  }
  return <OptimizedImage src={getCloudinaryImageUrl(dish.image)} fallback={art} {...props} />;
}

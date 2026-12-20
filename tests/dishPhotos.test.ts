import { existsSync } from "node:fs";
import { expect, it } from "vitest";
import { getDishPhoto } from "@/lib/domain/dishPhotos";
import { menuData } from "@/lib/menuData";

it("only shows reviewed dish images, never category photos or the litti meal for plain litti", () => {
  const pictured = menuData.flatMap((dish) => {
    const photo = getDishPhoto(dish.id);
    if (!photo) return [];
    expect(photo).toBe(dish.image);
    expect(photo).not.toMatch(/^\/menu\//);
    for (const width of [480, 960]) {
      expect(existsSync(`public/food${photo.replace(/\.png$/, `-${width}.webp`)}`)).toBe(true);
    }
    return [dish.id];
  });
  expect(pictured.sort()).toEqual([
    "gulab-jamun", "khaja", "litti-chokha-main", "litti-chokha-meal", "mughlai-korma",
    "mutton-curry-bihari", "rasmalai", "thali-nonveg", "thali-veg"
  ]);
  expect(getDishPhoto("litti-plain")).toBeUndefined();
  expect(getDishPhoto("daal-bhat-chokha")).toBeUndefined();
  expect(getDishPhoto("toString")).toBeUndefined();
});

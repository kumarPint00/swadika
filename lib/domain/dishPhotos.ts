// Visually reviewed against the dish name and description. Never reuse category art
// on an individual listing, and never infer a match from a filename or category.
const dishPhotos = {
  "litti-chokha-meal": "/littichhokhameal.png",
  "litti-chokha-main": "/littichhokhameal.png",
  "thali-veg": "/vegthali.png",
  "thali-nonveg": "/nonvegthali.png",
  "mughlai-korma": "/muglaikhorma.png",
  "mutton-curry-bihari": "/mutton.png",
  khaja: "/khaja.png",
  "gulab-jamun": "/gulabjamun.png",
  rasmalai: "/rasmalai.png",
} as const;

export function getDishPhoto(id: string): string | undefined {
  return Object.prototype.hasOwnProperty.call(dishPhotos, id)
    ? dishPhotos[id as keyof typeof dishPhotos]
    : undefined;
}

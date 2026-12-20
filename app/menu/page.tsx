"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Dialog, DialogContent, IconButton } from "@mui/material";
import { Close, Favorite, FavoriteBorder, SearchRounded, ShoppingBagOutlined } from "@mui/icons-material";
import FoodPhoto from "@/components/FoodPhoto";
import { getDishPhoto } from "@/lib/domain/dishPhotos";
import { useCart } from "@/context/CartContext";
import { useLocale } from "@/context/LocaleContext";
import { toggleSaved } from "@/lib/domain/storefront";
import { menuData, type Dish } from "@/lib/menuData";
import styles from "./storefront-menu.module.css";

const categoryOrder = ["Combo Meals","Quick Meals","Gym Meals","Air Fryer Specials","Snacks","Main Course","Rice & Biryani","Breads","Regional Delights","Sides","Desserts","Beverages","Add-ons"];
const categories = ["All", ...categoryOrder.filter((cat) => menuData.some((dish) => dish.category === cat)), ...Array.from(new Set(menuData.map((d) => d.category))).filter((cat) => !categoryOrder.includes(cat))];
const PAGE_SIZE = 24;

export default function MenuPage() {
  return <Suspense fallback={<main className="sw-shell"><p role="status">Loading the menu…</p></main>}><MenuContent /></Suspense>;
}

function MenuContent() {
  const query = useSearchParams();
  const { t, getDishTranslation, locale } = useLocale();
  const { add, cart } = useCart();
  const hi = locale === "hi";
  const [search, setSearch] = useState(query.get("q") ?? "");
  const [category, setCategory] = useState("All");
  const [vegOnly, setVegOnly] = useState(false);
  const [sort, setSort] = useState("popular");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [savedReady, setSavedReady] = useState(false);
  const [savedOverride, setSavedOverride] = useState<{query:string;enabled:boolean} | null>(null);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [selected, setSelected] = useState<Dish | null>(null);
  const [adding, setAdding] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{text:string;error?:boolean} | null>(null);
  const searchKey = query.toString();
  const savedOnly = savedOverride?.query === searchKey ? savedOverride.enabled : query.get("saved") === "1";
  const selectedPhoto = selected ? getDishPhoto(selected.id) : undefined;
  const count = cart.reduce((n,item) => n + item.qty,0);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const ids: unknown = JSON.parse(localStorage.getItem("swadika-saved-dishes-v1") ?? "[]");
        if (Array.isArray(ids)) setFavorites(ids.filter((id) => typeof id === "string" && menuData.some((dish) => dish.id === id)));
      } catch { /* The menu still works without local storage. */ }
      setSavedReady(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    if (!savedReady) return;
    try { localStorage.setItem("swadika-saved-dishes-v1", JSON.stringify(favorites)); } catch { /* Optional preference. */ }
  }, [favorites, savedReady]);
  const dishes = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    return menuData.filter((dish) => (category === "All" || category === dish.category) && (!vegOnly || dish.isVeg) && (!savedOnly || favorites.includes(dish.id)) &&
      (!term || [dish.name,dish.description].some((value) => value.toLocaleLowerCase().includes(term))))
      .sort((a,b) => sort === "price-low" ? a.price - b.price : sort === "price-high" ? b.price - a.price : b.rating - a.rating);
  }, [category, vegOnly, savedOnly, favorites, search, sort]);

  async function addDish(dish: Dish) {
    if (adding) return;
    setAdding(dish.id);
    setFeedback(null);
    try {
      await add({ id:dish.id, name:dish.name, qty:1, price:dish.price, image:dish.image });
      setFeedback({ text: hi ? `${dish.name} कार्ट में जोड़ा गया।` : `${dish.name} added to your cart.` });
      setSelected(null);
    } catch (error) {
      setFeedback({ text:error instanceof Error ? error.message : "Could not add this dish. Try again.", error:true });
    } finally { setAdding(null); }
  }
  function reset() {
    setSearch("");setCategory("All");setVegOnly(false);setSavedOverride({query:searchKey,enabled:false});setLimit(PAGE_SIZE);
  }

  return <main className={styles.page}>
    <div className={`sw-shell ${styles.shell}`}>
      <div className={styles.intro}>
        <div><p className={styles.eyebrow}>{hi ? "स्वादिका की रसोई" : "From the Swadika kitchen"}</p>
          <h1>{hi ? "आज क्या खाएँ?" : <>What are you <em>craving?</em></>}</h1>
          <p>{hi ? "बिहारी खाने, थालियों, हल्के नाश्ते और मिठाइयों में से चुनें।" : "Explore full thalis, Bihari staples, snacks and something sweet."}</p>
        </div>
        <label className={styles.search}><SearchRounded aria-hidden="true" /><input type="search" placeholder={hi ? "लिट्टी, थाली, मिठाई…" : "Try litti, thali or gulab jamun"} aria-label="Search" value={search} onChange={(event) => { setSearch(event.target.value); setLimit(PAGE_SIZE); }} /></label>
      </div>
      <section aria-label={hi ? "मेन्यू फ़िल्टर" : "Menu filters"} className={styles.filters}>
        <div className={styles.categories} aria-label="Categories">{categories.map((cat) => <button type="button" key={cat} aria-pressed={cat === category} onClick={() => { setCategory(cat);setLimit(PAGE_SIZE); }}>{cat === "All" ? (hi ? "सभी व्यंजन" : "All dishes") : cat}</button>)}</div>
        <div className={styles.options}>
          <label><input type="checkbox" checked={vegOnly} onChange={(event) => { setVegOnly(event.target.checked);setLimit(PAGE_SIZE); }} />{hi ? "केवल शाकाहारी" : "Vegetarian only"}</label>
          <button type="button" aria-pressed={savedOnly} onClick={() => {setSavedOverride({query:searchKey,enabled:!savedOnly});setLimit(PAGE_SIZE);}}>{hi ? "सहेजे गए व्यंजन" : "Saved on this device"} ({favorites.length})</button>
          <label className={styles.sort}><span>{hi ? "क्रम" : "Sort"}</span><select value={sort} onChange={(event) => { setSort(event.target.value);setLimit(PAGE_SIZE); }}><option value="popular">{t("menu.mostPopular")}</option><option value="price-low">{t("menu.priceLowToHigh")}</option><option value="price-high">{t("menu.priceHighToLow")}</option></select></label>
        </div>
      </section>
      <div className={styles.results}><div><p aria-live="polite">{dishes.length} {hi ? "व्यंजन" : (dishes.length === 1 ? "dish" : "dishes")}</p>{dishes.some((dish) => getDishPhoto(dish.id)) && <p>{hi ? "चित्र केवल व्यंजन दिखाने के लिए हैं।" : "Dish images are illustrative."}</p>}</div>{count > 0 && <Link href="/cart"><ShoppingBagOutlined fontSize="small" /> {hi ? "कार्ट देखें" : "View cart"} ({count})</Link>}</div>
      {dishes.length === 0 ? <section className={styles.empty}><p role="status">{hi ? "कोई व्यंजन नहीं मिला।" : "No dishes match these filters."}</p><button className="sw-outline" type="button" onClick={reset}>{hi ? "फ़िल्टर हटाएँ" : "Reset filters"}</button></section> :
        <div className={styles.grid}>{dishes.slice(0,limit).map((dish,index) => {
          const saved = favorites.includes(dish.id);
          const name = dish.name;
          const photo = getDishPhoto(dish.id);
          return <article className={`${styles.card} ${photo ? styles.withPhoto : styles.textCard}`} key={dish.id} data-dish-id={dish.id}>
            {photo && <div className={styles.photo}><FoodPhoto src={photo} alt="" eager={index < 3} sizes="(max-width: 575px) 35vw, (max-width: 990px) 50vw, 32vw" /></div>}
            <button type="button" className={styles.save} aria-pressed={saved} disabled={!savedReady} aria-label={`${saved ? (hi ? "हटाएँ" : "Unsave") : (hi ? "सहेजें" : "Save")} ${name}`} onClick={() => setFavorites((current) => toggleSaved(current,dish.id))}>{saved ? <Favorite fontSize="small" /> : <FavoriteBorder fontSize="small" />}</button>
            <div className={styles.cardBody}>
              <p className={styles.tags}><span className={dish.isVeg ? styles.veg : styles.nonVeg}>{dish.isVeg ? t("menu.veg") : t("menu.nonVeg")}</span>{dish.isBestseller && <span>{t("menu.bestseller")}</span>}</p>
              <h2><button type="button" onClick={() => setSelected(dish)}>{name}</button></h2>
              <p className={styles.desc}>{dish.description}</p>
              <div className={styles.cardFoot}><strong>₹{dish.price}</strong><button type="button" aria-label={t("common.addToCart")} disabled={Boolean(adding)} onClick={() => void addDish(dish)}>{adding === dish.id ? "…" : <><span aria-hidden="true">＋</span> {hi ? "जोड़ें" : "Add"}</>}</button></div>
            </div>
          </article>;
        })}</div>}
      {limit < dishes.length && <div className={styles.more}><button className="sw-outline" type="button" onClick={() => setLimit((value) => value + PAGE_SIZE)}>{hi ? "और व्यंजन देखें" : "Show more dishes"}</button></div>}
      {feedback && <div role={feedback.error ? "alert" : "status"} className={styles.toast}><span>{feedback.text}</span><button type="button" aria-label="Dismiss message" onClick={() => setFeedback(null)}><Close fontSize="small" /></button></div>}
    </div>
    <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} fullWidth maxWidth="sm" aria-labelledby="dish-title">
      {selected && <>{selectedPhoto && <div className={styles.dialogPhoto}><FoodPhoto src={selectedPhoto} alt={hi ? selected.name : `Illustration of ${selected.name}`} sizes="600px" /></div>}
        <DialogContent className={`${styles.dialogBody} ${selectedPhoto ? "" : styles.dialogText}`}>
          <IconButton aria-label="Close dish details" className={styles.dialogClose} onClick={() => setSelected(null)}><Close /></IconButton>
          <p className={styles.eyebrow}>{selected.category}</p><h2 id="dish-title">{selected.name}</h2><p>{selected.description}</p>
          <p className={styles.detailFacts}>{selected.isVeg ? t("menu.veg") : t("menu.nonVeg")} · {selected.prepTime} · {hi ? "सर्विंग" : "Serves"} {selected.servings} · {selected.spiceLevel} · ★ {selected.rating}</p>
          {selected.story && <details><summary>{t("recipe.story")}</summary><p>{getDishTranslation(selected.id,"story") || selected.story}</p></details>}
          {selected.ingredients?.length ? <details><summary>{t("recipe.ingredients")}</summary><ul>{((getDishTranslation(selected.id,"ingredients") as string[]) || selected.ingredients).map((item,i) => <li key={i}>{item}</li>)}</ul></details> : null}
          {selected.instructions?.length ? <details><summary>{t("recipe.instructions")}</summary><ol>{((getDishTranslation(selected.id,"instructions") as string[]) || selected.instructions).map((item,i) => <li key={i}>{item}</li>)}</ol></details> : null}
          {selected.nutrition && <details><summary>{t("recipe.nutrition")}</summary><p>{selected.nutrition.calories} kcal · {t("recipe.protein")}: {selected.nutrition.protein} · {t("recipe.carbs")}: {selected.nutrition.carbs} · {t("recipe.fat")}: {selected.nutrition.fat}</p></details>}
          {(selected.origin || selected.traditionalServing || selected.pairing?.length) && <details><summary>{hi ? "परंपरा और परोसने का तरीका" : "Origins & pairings"}</summary><p>{[selected.origin,selected.traditionalServing,selected.pairing?.join(", ")].filter(Boolean).join(" · ")}</p></details>}
          {feedback?.error && <p role="alert">{feedback.text}</p>}
          <button type="button" className={styles.dialogAdd} disabled={Boolean(adding)} onClick={() => void addDish(selected)}>{adding ? "…" : `${t("common.addToCart")} · ₹${selected.price}`}</button>
        </DialogContent></>}
    </Dialog>
  </main>;
}

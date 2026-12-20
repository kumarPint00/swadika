"use client";

import FoodPhoto from "@/components/FoodPhoto";
import { getDishPhoto } from "@/lib/domain/dishPhotos";
import Link from "next/link";
import { useLocale } from "@/context/LocaleContext";
import { menuData } from "@/lib/menuData";
import styles from "./page.module.css";
import DeliveryCheck from "@/components/DeliveryCheck";

const picks = [
  { id: "litti-chokha-meal", name: "Litti Chokha", hindi: "लिट्टी चोखा", note: "Roasted, smoky, unmistakably Bihari.", noteHi: "भुना हुआ, धुएँदार, बिल्कुल बिहारी।" },
  { id: "thali-veg", name: "Vegetarian Thali", hindi: "शाकाहारी थाली", note: "A little of everything you want for lunch.", noteHi: "दोपहर के खाने के लिए सब कुछ थोड़ा-थोड़ा।" },
  { id: "gulab-jamun", name: "Gulab Jamun", hindi: "गुलाब जामुन", note: "Something sweet to finish.", noteHi: "खाने के बाद कुछ मीठा।" },
];

export default function HomePage() {
  const { locale, t } = useLocale();
  const hi = locale === "hi";
  const heroPhoto = getDishPhoto("litti-chokha-meal");
  return (
    <main className={styles.home} id="main-content">
      <section className={styles.hero} aria-labelledby="home-title">
        <div className={styles.copy}>
          <p className={styles.kicker}><span aria-hidden="true">✳</span> {hi ? "खोड़ा कॉलोनी की रसोई" : "An independent kitchen in Khora Colony"}</p>
          <h1 id="home-title">{hi ? <>बिहार का स्वाद।<br /><em>घर जैसा खाना।</em></> : <>From Bihar.<br /><em>Like home.</em></>}</h1>
          <p className={styles.intro}>{hi ? "भुनी लिट्टी, चोखा और पूरी थाली। घर के खाने की याद दिलाने वाले बिहारी और उत्तर भारतीय व्यंजन।" : "Roasted litti, smoky chokha and full thalis. Bihari and North Indian cooking for the days you miss food from home."}</p>
          <div className={styles.actions}>
            <Link className={styles.primary} href="/menu">{hi ? "मेन्यू देखें" : "Explore the menu"} <span aria-hidden="true">↗</span></Link>
            <Link className={styles.secondary} href="/orders">{hi ? "अपना ऑर्डर देखें" : "Track your order"}</Link>
          </div>
        </div>
        <figure className={styles.heroImage}>
          {heroPhoto && <FoodPhoto src={heroPhoto} alt={hi ? "लिट्टी और चोखे की थाली" : "Illustration of litti with chokha and accompaniments"} sizes="(max-width: 680px) 100vw, 53vw" hero />}
          <figcaption><span>{hi ? "बिहार की पहचान" : "The Bihar classic"}</span><strong>{hi ? "लिट्टी चोखा" : "Litti & chokha"}</strong></figcaption>
        </figure>
      </section>
      <div className={styles.band}><span>{hi ? "बिहारी व्यंजन" : "Bihari cooking"}</span><span aria-hidden="true">✦</span><span>{hi ? "उत्तर भारतीय पसंद" : "North Indian favourites"}</span><span aria-hidden="true">✦</span><span>{hi ? "नोएडा और गाज़ियाबाद" : "Noida & Ghaziabad"}</span></div>
      <DeliveryCheck />
      <section className={styles.collection} aria-labelledby="picks-title">
        <header className={styles.sectionHead}><div><p className={styles.kicker}>{hi ? "आज क्या खाएँ?" : "A place to start"}</p><h2 id="picks-title">{hi ? "रसोई की पसंद" : "Kitchen favourites"}</h2></div><Link className={styles.secondary} href="/menu">{hi ? "पूरा मेन्यू" : "See the full menu"} <span aria-hidden="true">↗</span></Link></header>
        <div className={styles.cards}>
          {picks.map((pick) => {
            const dish = menuData.find((item) => item.id === pick.id);
            const photo = getDishPhoto(pick.id);
            return <article className={styles.card} key={pick.id}>
              {photo && <div className={styles.dishPhoto}><FoodPhoto src={photo} alt="" sizes="(max-width: 680px) 42vw, 32vw" /></div>}
              <div className={styles.dishCopy}><h3>{hi ? pick.hindi : pick.name}</h3>{dish && <span className={styles.price}>₹{dish.price}</span>}<p>{hi ? pick.noteHi : pick.note}</p><Link className={styles.secondary} href={`/menu?q=${encodeURIComponent(dish?.name ?? pick.name)}`}>{hi ? "मेन्यू में देखें" : "View on menu"} <span aria-hidden="true">↗</span></Link></div>
            </article>;
          })}
        </div>
      </section>
      <section className={styles.story} aria-labelledby="story-title">
        <div><p className={styles.kicker}>{hi ? "हमारी रसोई" : "Behind the menu"}</p><h2 id="story-title">{hi ? "हर व्यंजन की एक कहानी।" : "Every dish has a story."}</h2></div>
        <div><p>{hi ? "बिहार की रोज़मर्रा की रसोई से त्योहारों की मिठाइयों तक। जानिए इन स्वादों की कहानी।" : "From everyday Bihari meals to sweets made for festivals, explore the recipes and traditions behind the food."}</p><Link className={styles.secondary} href="/blog">{t("header.recipes")} ↗</Link><Link className={styles.storyLink} href="/about">{t("header.about")} ↗</Link></div>
      </section>
      <section className={styles.faq} id="faq" aria-labelledby="faq-title">
        <p className={styles.kicker}>{hi ? "ऑर्डर की जानकारी" : "Before your first order"}</p>
        <h2 id="faq-title">{hi ? "सामान्य सवाल" : "Good to know"}</h2>
        <details><summary>{hi ? "मेरे यहाँ डिलीवरी होगी?" : "Do you deliver to my address?"}</summary><p>{hi ? "ऊपर अपना पिनकोड जाँचें। डिलीवरी स्लॉट और अंतिम शुल्क चेकआउट पर दिखेंगे।" : "Check your PIN code above. Delivery slots and the final fee are shown at checkout."}</p></details>
        <details><summary>{hi ? "मैं अपना ऑर्डर कहाँ देखूँ?" : "Where can I track an order?"}</summary><p><Link className={styles.secondary} href="/orders">{hi ? "मेरे ऑर्डर" : "Open My Orders"}</Link></p></details>
        <details><summary>{hi ? "बड़े ऑर्डर के लिए?" : "Ordering for a group?"}</summary><p><Link className={styles.secondary} href="/catering">{hi ? "कैटरिंग देखें" : "See catering options"}</Link></p></details>
      </section>
    </main>
  );
}

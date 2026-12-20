"use client";

import Link from "next/link";
import FoodPhoto from "@/components/FoodPhoto";
import { useLocale } from "@/context/LocaleContext";
import styles from "../page.module.css";

const team = [
  { initials:"PD", name:"Poonam Devi", role:"Head Chef", hi:"मुख्य शेफ़", detail:"Traditional regional cooking", detailHi:"पारंपरिक क्षेत्रीय खाना" },
  { initials:"PK", name:"Priyanka Kumari", role:"Kitchen Manager", hi:"रसोई प्रबंधक", detail:"Kitchen operations", detailHi:"रसोई संचालन" },
  { initials:"MK", name:"Mukesh Kumar", role:"Quality Assurance", hi:"गुणवत्ता देखरेख", detail:"Quality and food safety", detailHi:"गुणवत्ता और खाद्य सुरक्षा" },
];

export default function AboutPage() {
  const { locale } = useLocale();
  const hi = locale === "hi";
  return <main className={styles.home}>
    <section className={styles.hero} aria-labelledby="about-title">
      <div className={styles.copy}>
        <p className={styles.kicker}><span aria-hidden="true">✳</span>{hi ? "स्वादिका की कहानी" : "The Swadika story"}</p>
        <h1 id="about-title">{hi ? <>खोड़ा में रसोई।<br /><em>बिहार का स्वाद।</em></> : <>Rooted in <em>home cooking.</em></>}</h1>
        <p className={styles.intro}>{hi ? "बिहार और उत्तर भारत के जाने-पहचाने स्वाद, खोड़ा कॉलोनी की हमारी रसोई से।" : "Swadika is a kitchen in Khora Colony cooking the Bihari and North Indian meals we grew up with."}</p>
        <div className={styles.actions}><Link href="/menu" className={styles.primary}>{hi ? "मेन्यू देखें" : "Explore the menu"} ↗</Link><Link href="/contact" className={styles.secondary}>{hi ? "संपर्क" : "Contact the kitchen"}</Link></div>
      </div>
      <figure className={styles.heroImage}><FoodPhoto src="/vegthali.png" alt={hi ? "शाकाहारी थाली" : "A Swadika vegetarian thali"} sizes="(max-width:680px) 100vw, 53vw" hero /></figure>
    </section>
    <section className={styles.collection} aria-labelledby="team-title">
      <header className={styles.sectionHead}><div><p className={styles.kicker}>{hi ? "स्वादिका परिवार" : "The people behind the food"}</p><h2 id="team-title">{hi ? "हमारी टीम" : "Meet the kitchen team"}</h2></div></header>
      <div className={styles.cards}>{team.map((person) => <article key={person.name} className={styles.teamCard}>
        <span className={styles.teamInitials} aria-hidden="true">{person.initials}</span><div><h3>{person.name}</h3><strong>{hi ? person.hi : person.role}</strong><p>{hi ? person.detailHi : person.detail}</p></div>
      </article>)}</div>
    </section>
    <section className={`${styles.story} ${styles.aboutEnd}`} aria-labelledby="about-recipes">
      <div><p className={styles.kicker}>{hi ? "रेसिपी और परंपरा" : "Recipes and traditions"}</p><h2 id="about-recipes">{hi ? "खाना कैसे बनता है?" : "What goes into the food?"}</h2></div>
      <div><p>{hi ? "लिट्टी, चोखा, थाली और मिठाइयों की रेसिपी पढ़ें।" : "Read the stories, ingredients and cooking steps behind familiar dishes."}</p><Link href="/blog" className={styles.secondary}>{hi ? "रेसिपी पढ़ें" : "Read the recipes"} ↗</Link></div>
    </section>
  </main>;
}

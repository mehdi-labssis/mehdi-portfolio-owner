"use client";

import { useState } from "react";
import Link from "next/link";
import SupportForm from "./SupportForm";
import styles from "../atelier-edit.module.css";

const copy = {
  en: {
    title: "Theme support",
    intro: "Need help with Atelier Edit? Send us your store details and describe the issue.",
    docs: "Read documentation",
    before: "BEFORE SUBMITTING",
    context: "Include enough context",
    guide: "Describe the affected page and the steps needed to reproduce the issue.",
    cards: [
      ["Store URL", "Provide your Shopify store URL."],
      ["Theme version", "Find the version in Online Store > Themes."],
      ["Reproduction steps", "Explain how the issue occurs."],
      ["Screenshot", "Attach an image when helpful."]
    ],
    response: "Response time",
    responseText: "Replies are sent to your email address. Complex issues may require additional investigation.",
    request: "SUPPORT REQUEST",
    heading: "Tell us what happened",
    required: "Fields marked with * are required."
  },
  fr: {
    title: "Assistance du thème",
    intro: "Besoin d'aide avec Atelier Edit ? Envoyez les informations de votre boutique et décrivez le problème.",
    docs: "Lire la documentation",
    before: "AVANT L'ENVOI",
    context: "Fournissez suffisamment de détails",
    guide: "Décrivez la page concernée et les étapes pour reproduire le problème.",
    cards: [
      ["URL de la boutique", "Indiquez l'URL de votre boutique Shopify."],
      ["Version du thème", "Consultez la version dans Boutique en ligne > Thèmes."],
      ["Étapes de reproduction", "Expliquez comment le problème apparaît."],
      ["Capture d'écran", "Joignez une image si nécessaire."]
    ],
    response: "Délai de réponse",
    responseText: "Les réponses sont envoyées par e-mail. Les problèmes complexes peuvent nécessiter une analyse supplémentaire.",
    request: "DEMANDE D'ASSISTANCE",
    heading: "Décrivez votre problème",
    required: "Les champs marqués d'un * sont obligatoires."
  },
  ar: {
    title: "دعم القالب",
    intro: "هل تحتاج إلى مساعدة بشأن Atelier Edit؟ أرسل معلومات متجرك واشرح المشكلة.",
    docs: "قراءة دليل الاستخدام",
    before: "قبل إرسال الطلب",
    context: "قدم معلومات كافية",
    guide: "حدد الصفحة المتأثرة واشرح الخطوات اللازمة لإعادة ظهور المشكلة.",
    cards: [
      ["رابط المتجر", "أدخل رابط متجرك على شوبيفاي."],
      ["إصدار القالب", "يمكنك معرفة الإصدار من قسم قوالب المتجر الإلكتروني."],
      ["خطوات إعادة المشكلة", "اشرح كيفية ظهور المشكلة."],
      ["لقطة شاشة", "أرفق صورة توضيحية عند الحاجة."]
    ],
    response: "مدة الاستجابة",
    responseText: "تُرسل الردود إلى بريدك الإلكتروني. قد تتطلب المشكلات المعقدة وقتاً إضافياً للتحقق.",
    request: "طلب الدعم",
    heading: "أخبرنا بما حدث",
    required: "الحقول المشار إليها بعلامة * إلزامية."
  }
};

export default function SupportPage() {
  const [language, setLanguage] =
    useState<keyof typeof copy>("en");

  const t = copy[language];

  return (
    <main
      className={styles.page}
      lang={language}
      dir={language === "ar" ? "rtl" : "ltr"}
    >
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <div>
            <p className={styles.kicker}>ATELIER EDIT</p>
            <h1 className={styles.heroTitle}>{t.title}</h1>
            <p className={styles.heroText}>{t.intro}</p>
          </div>

          <div className={styles.heroActions}>
            <Link
              className={styles.secondaryButton}
              href="/atelier-edit/docs"
            >
              {t.docs}
            </Link>
          </div>
        </div>
      </section>

      <div className={styles.supportShell}>
        <section className={styles.supportInfo}>
          <div>
            <p className={styles.sectionEyebrow}>{t.before}</p>
            <h2>{t.context}</h2>
            <p>{t.guide}</p>
          </div>

          <div className={styles.infoGrid}>
            {t.cards.map(([title, description], index) => (
              <div className={styles.infoCard} key={index}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            ))}
          </div>

          <div className={styles.responseNote}>
            <strong>{t.response}</strong>
            <p>{t.responseText}</p>
          </div>
        </section>

        <section className={styles.formCard}>
          <div className={styles.formHeading}>
            <p className={styles.sectionEyebrow}>{t.request}</p>
            <h2>{t.heading}</h2>
            <p>{t.required}</p>
          </div>

          <SupportForm
            language={language}
            setLanguage={setLanguage}
          />
        </section>
      </div>
    </main>
  );
}
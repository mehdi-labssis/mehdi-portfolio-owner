"use client";

import { FormEvent, useState } from "react";
import Script from "next/script";
import styles from "../atelier-edit.module.css";

const translations = {
  en: {
    name: "Name",
    email: "Email",
    store: "Shopify store URL",
    version: "Theme version",
    subject: "Subject",
    description: "What happened?",
    placeholder: "Describe the issue and the steps to reproduce it.",
    attachment: "Screenshot or attachment",
    optional: "Optional. Maximum file size: 2 MB.",
    privacy: "Cloudflare Turnstile helps prevent spam. Do not include passwords or private customer data.",
    sending: "Sending...",
    submit: "Submit request",
    security: "Please complete the security verification.",
    success: "Your request has been submitted. Replies will be sent to your email address.",
    error: "Unable to send the request. Please check your details and try again.",
    example: "Example: 1.0.0",
    large: "The attachment must be 2 MB or smaller."
  },
  fr: {
    name: "Nom",
    email: "Adresse e-mail",
    store: "URL de la boutique Shopify",
    version: "Version du theme",
    subject: "Objet",
    description: "Que s'est-il passe ?",
    placeholder: "Decrivez le probleme et les etapes pour le reproduire.",
    attachment: "Capture d'ecran ou piece jointe",
    optional: "Facultatif. Taille maximale : 2 Mo.",
    privacy: "Cloudflare Turnstile protege ce formulaire contre le spam. Ne partagez aucun mot de passe ni aucune donnee privee.",
    sending: "Envoi en cours...",
    submit: "Envoyer la demande",
    security: "Veuillez effectuer la verification de securite.",
    success: "Votre demande a ete envoyee. Vous recevrez une reponse par e-mail.",
    error: "Impossible d'envoyer la demande. Verifiez vos informations et reessayez.",
    example: "Exemple : 1.0.0",
    large: "La piece jointe ne doit pas depasser 2 Mo."
  },
  ar: {
    name: "الاسم",
    email: "البريد الإلكتروني",
    store: "رابط متجر شوبيفاي",
    version: "إصدار القالب",
    subject: "الموضوع",
    description: "ماذا حدث؟",
    placeholder: "اشرح المشكلة والخطوات اللازمة لإعادة ظهورها.",
    attachment: "لقطة شاشة أو مرفق",
    optional: "اختياري. الحد الأقصى لحجم الملف: 2 ميغابايت.",
    privacy: "تساعد خدمة Cloudflare Turnstile في منع الرسائل المزعجة. لا ترسل كلمات المرور أو بيانات العملاء الخاصة.",
    sending: "جارٍ الإرسال...",
    submit: "إرسال الطلب",
    security: "يرجى إكمال التحقق الأمني.",
    success: "تم إرسال طلبك. سيصلك الرد عبر بريدك الإلكتروني.",
    error: "تعذر إرسال الطلب. يرجى مراجعة المعلومات والمحاولة مجدداً.",
    example: "مثال: 1.0.0",
    large: "يجب ألا يتجاوز حجم المرفق 2 ميغابايت."
  }
};

type Language = keyof typeof translations;
type Status = "idle" | "sending" | "success" | "error";

export default function SupportForm({
  language,
  setLanguage,
}: {
  language: Language;
  setLanguage: (language: Language) => void;
}) {
  const t = translations[language];
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setMessage("");

    const form = event.currentTarget;
    const data = new FormData(form);
    const attachment = data.get("attachment");

    if (attachment instanceof File && attachment.size > 2 * 1024 * 1024) {
      setStatus("error");
      setMessage(t.large);
      return;
    }

    if (!data.get("cf-turnstile-response")) {
      setStatus("error");
      setMessage(t.security);
      return;
    }

    try {
      const response = await fetch("/api/atelier-edit-support", {
        method: "POST",
        body: data,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result?.message || "Unable to send the request.");
      }

      form.reset();
      setStatus("success");
      setMessage(
        t.success
      );
    } catch (error) {
      setStatus("error");
      setMessage(t.error);
    } finally {
      const security = window as Window & {
        turnstile?: { reset: () => void };
      };
      security.turnstile?.reset();
    }
  }

  return (
    <form
      className={styles.supportForm}
      onSubmit={handleSubmit}
      lang={language}
      dir={language === "ar" ? "rtl" : "ltr"}
    >
      <div style={{display:"flex", gap:8, flexWrap:"wrap", marginBottom:16}}>
        {(["en", "fr", "ar"] as Language[]).map((item) => (
          <button
            key={item}
            type="button"
            disabled={status === "sending"}
            aria-pressed={language === item}
            onClick={() => {
              setLanguage(item);
              setMessage("");
              setStatus("idle");
            }}
            style={{
              padding:"10px 16px",
              border:"1px solid #aaa",
              borderRadius:6,
              cursor:"pointer",
              background:language === item ? "#222" : "#fff",
              color:language === item ? "#fff" : "#222"
            }}
          >
            {item === "en" ? "English" : item === "fr" ? "Français" : "العربية"}
          </button>
        ))}
      </div>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js"
        strategy="afterInteractive"
      />
      <div className={styles.formGrid}>
        <label>
          <span>{t.name} *</span>
          <input name="name" type="text" autoComplete="name" required />
        </label>

        <label>
          <span>{t.email} *</span>
          <input name="email" type="email" autoComplete="email" required />
        </label>
      </div>

      <div className={styles.formGrid}>
        <label>
          <span>{t.store} *</span>
          <input
            name="storeUrl"
            type="url"
            placeholder="https://your-store.myshopify.com"
            required
          />
        </label>

        <label>
          <span>{t.version} *</span>
          <input
            name="themeVersion"
            type="text"
            placeholder={t.example}
            required
          />
        </label>
      </div>

      <label>
        <span>{t.subject} *</span>
        <input name="subject" type="text" required />
      </label>

      <label>
        <span>{t.description} *</span>
        <textarea
          name="description"
          rows={8}
          placeholder={t.placeholder}
          required
        />
      </label>

      <label>
        <span>{t.attachment}</span>
        <input
          name="attachment"
          type="file"
          accept=".png,.jpg,.jpeg,.webp,.pdf,.txt"
        />
        <small>{t.optional}</small>
      </label>

      <label className={styles.honeypot} aria-hidden="true">
        <span>Website</span>
        <input name="website" type="text" tabIndex={-1} autoComplete="off" />
      </label>

      <p>
        {t.privacy}
      </p>

      <div
        className="cf-turnstile"
        data-sitekey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
        data-action="atelier_support"
        data-theme="auto"
      />

      <button
        className={styles.submitButton}
        type="submit"
        disabled={status === "sending"}
      >
        {status === "sending" ? t.sending : t.submit}
      </button>

      {message && (
        <p
          className={
            status === "success" ? styles.formSuccess : styles.formError
          }
          role="status"
        >
          {message}
        </p>
      )}
    </form>
  );
}

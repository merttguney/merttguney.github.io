/** The assistant's texts and static markup. No browser APIs, so the build can prerender the question box. */
import type { Lang } from "./parts.ts";
import { esc } from "./parts.ts";

export const T = {
  title: { tr: "Asistanıma sor", en: "Ask my assistant" },
  placeholder: { tr: "Ne öğrenmek istersin?", en: "What would you like to know?" },
  send: { tr: "Sor", en: "Ask" },
  close: { tr: "Kapat", en: "Close" },
  reset: { tr: "Yeni sohbet", en: "New chat" },
  thinking: { tr: "Cevap hazırlanıyor…", en: "Preparing an answer…" },
  sources: { tr: "Kaynak", en: "Source" },
  copy: { tr: "Kopyala", en: "Copy" },
  copied: { tr: "Kopyalandı", en: "Copied" },
  helpful: { tr: "Faydalı", en: "Helpful" },
  notHelpful: { tr: "Faydalı değil", en: "Not helpful" },
  thanks: { tr: "Teşekkürler", en: "Thanks" },
  cv: { tr: "CV'yi indir", en: "Download CV" },
  email: { tr: "E-posta", en: "Email" },
  how: { tr: "Nasıl çalışıyor?", en: "How does this work?" },
  notice: {
    tr: "Cevapları yapay zekâ yazıyor, hata yapabilir. Sorular Google Gemini'ye gidiyor, kişisel bilgi yazma.",
    en: "Answers are written by AI and can be wrong. Questions go to Google Gemini, so don't share personal data."
  },
  howBody: {
    tr: [
      "Asistan yalnızca bu sitedeki bilgilerle cevap veriyor. Bilmediği bir şeyi uydurmuyor, bana yönlendiriyor. Cevabın altındaki kaynağa tıklayınca sayfadaki o bölüme gidiyorsun.",
      "Modeli Google Gemini 3.1 Flash-Lite. Her soruda sitenin tamamını (yaklaşık 4 bin token) modele gönderiyorum. İçerik bu kadar küçükken bu yol, parça seçmekten daha eksiksiz cevap veriyor.",
      "Neon Functions ve Postgres üzerinde çalışıyor. Aynı soruların cevabı önbellekten geliyor. Ücretsiz kotayı aşmamak için kişi başı ve günlük sınır var.",
      "IP adresini saklamıyorum. Sorular, e-posta ve telefon numaraları silinerek 90 gün tutuluyor. Ücretsiz planda Google soruları kendi ürünlerini geliştirmek için kullanabilir."
    ],
    en: [
      "The assistant answers only from this site. If something isn't here, it says so and points you to me. Click the source under an answer to go to that part of the page.",
      "The model is Google Gemini 3.1 Flash-Lite. Every question goes out with the whole site (about 4k tokens). With content this small, that gives more complete answers than picking a few chunks.",
      "It runs on Neon Functions and Postgres. Repeated questions are answered from a cache, and per-visitor and daily limits keep it within the free quota.",
      "I don't store IP addresses. Questions are kept for 90 days with emails and phone numbers removed. On the free plan, Google may use them to improve its products."
    ]
  },
  suggestions: {
    tr: ["Hangi projelerin kullanılıyor?", "IC Holding'de ne yaptın?"],
    en: ["Which of your projects are in use?", "What did you do at IC Holding?"]
  },
  errors: {
    not_configured: { tr: "Asistan şu an kapalı.", en: "The assistant is offline right now." },
    limit: {
      tr: "Bugünlük soru sınırına ulaşıldı. Sorunu bana e-postayla yazabilirsin.",
      en: "Today's question limit is reached. You can email me your question."
    },
    length: { tr: "Soru 3 ile 300 karakter arasında olmalı.", en: "Questions must be 3 to 300 characters long." },
    blocked: { tr: "Bu soruya cevap veremiyorum. Başka bir şekilde sorar mısın?", en: "I can't answer that one. Could you rephrase it?" },
    server: { tr: "Bir şeyler ters gitti, birazdan tekrar dene.", en: "Something went wrong, try again shortly." }
  }
} as const;
export type ErrorKey = keyof typeof T.errors;

export const suggestionButtons = (l: Lang): string =>
  T.suggestions[l].map((s) => `<button type="button" data-suggest>${esc(s)}</button>`).join("");
export const howParagraphs = (l: Lang): string => T.howBody[l].map((p) => `<p>${esc(p)}</p>`).join("");

export const chatMarkup = (l: Lang): string => `
  <div class="chat" data-chat>
    <form class="chat__form">
      <label for="ask-input" data-t="title">${T.title[l]}</label>
      <div class="chat__box">
        <input id="ask-input" type="text" minlength="3" maxlength="300" required autocomplete="off" enterkeyhint="send" placeholder="${T.placeholder[l]}" />
        <button type="submit" data-t="send">${T.send[l]}</button>
      </div>
    </form>
    <div class="chat__try">${suggestionButtons(l)}</div>
    <div class="chat__log" role="log" aria-live="polite" tabindex="-1" hidden></div>
    <div class="chat__foot">
      <p data-t="notice">${T.notice[l]}</p>
      <button type="button" class="chat__how-btn" aria-expanded="false" aria-controls="ask-how" data-t="how">${T.how[l]}</button>
      <button type="button" class="chat__reset" data-t="reset" hidden>${T.reset[l]}</button>
    </div>
    <div class="chat__how" id="ask-how" hidden>${howParagraphs(l)}</div>
  </div>`;

# İlerleme kaydı

Bu portfolyo sitesinde şimdiye kadar yapılan işler, kurulan servisler ve işletme notları.
Sıradaki işler [ROADMAP.md](ROADMAP.md) dosyasında. Bir iş bittiğinde ikisini birden güncelle.

Son güncelleme: 22 Aralık 2026

## Özet

| | |
|---|---|
| Site | https://mertguney.dev (GitHub Pages, repo `merttguney/merttguney.github.io`) |
| Admin paneli | https://merttguney-admin.netlify.app (Netlify, e-posta linkiyle giriş) |
| İçerik veritabanı | Neon Postgres, proje `portfolio` (`young-hall-52283017`), ücretsiz plan |
| Asistan | Neon Function `ask`, Gemini 3.1 Flash-Lite (ücretsiz katman) |
| Yayın butonu | Neon Function `publish`, GitHub Actions'taki senkronu başlatır |
| Analitik | GoatCounter, çerezsiz: https://mertguney.goatcounter.com |
| Arama | Google Search Console, alan adı mülkü `mertguney.dev`, doğrulandı |
| Alan adı | Name.com, yenileme 17 Aralık 2027 (yaklaşık ₺1.215) |
| Aylık maliyet | 0 (alan adı yıllık ücreti hariç) |

## Zaman çizelgesi

### Haziran 2026: ilk sürüm

- İlk portfolyo: Docker'lı API + React denemesi, sonra sade HTML/CSS/JS'e geçiş.
- GitHub Pages'e otomatik deploy, proje ve kullanıcı repoları için base path düzeltmeleri.
- Herkese açık sitedeki admin linki kaldırıldı.

### 13–14 Aralık 2026: yeniden tasarım ve içerik

- Birkaç tasarım denemesinden sonra yapay zekâ ajanları ve MCP odaklı, bento düzenli, iki dilli (TR/EN) tasarıma geçildi.
- İçerik ve CV PDF'i güncel CV'ye göre yenilendi; unvan "AI Engineer Intern", LinkedIn ve GitHub butonları eklendi.
- Proje adları netleştirildi: "Newtech DMO Kârlılık Yönetim Sistemi" resmi adıyla eklendi, Avize stack'ine OpenAI eklendi.
- Yeteneklere veri analizi ve bilgisayar bilimi temelleri (Java, veri yapıları, algoritmalar) eklendi.
- LinkedIn profilindeki web sitesi linki portfolyoya yönlendirildi.

### 17 Aralık 2026: mimari ve altyapı

- **Geçişler:** tema ve dil değişimi View Transitions ile yumuşatıldı (tema için butondan dairesel açılma).
- **Aşama 1, tipli statik site:** Vite + katı TypeScript, zod ile doğrulanan iki dilli içerik şeması.
  CI kalite kapısı: tip kontrolü → içerik doğrulama → build → link kontrolü (lychee) → Lighthouse bütçesi → deploy.
  Karar kaydı: [ADR 0001](adr/0001-static-site.md).
- **Aşama 2, Neon'da içerik + admin:** içerik tek bir Postgres satırında; RLS ile yalnızca sahibi yazabiliyor.
  Admin paneli içeriğin şeklinden otomatik form üretiyor, zod ile doğruluyor, iyimser kilitle kaydediyor, revizyon geçmişi tutuyor.
  Giriş, Neon Auth ile e-posta linki (şifre yok). Zamanlanmış GitHub Actions senkronu içeriği çekip siteyi yeniden yayınlıyor.
  Karar kaydı: [ADR 0002](adr/0002-cms-on-neon.md).
- **Aşama 3, "Bana sor" asistanı:** sitenin içeriğinden cevap veren bir Neon Function; ilk sürüm RAG (pgvector, top-k).
  Karar kaydı: [ADR 0003](adr/0003-ask-assistant.md).
- **Alan adı:** `mertguney.dev` alındı ve bağlandı (A, AAAA, `www` CNAME). HTTPS zorunlu; `www` ve eski
  `merttguney.github.io` adresi ana alan adına yönleniyor.
- Gemini API anahtarı fonksiyona gizli değişken olarak eklendi (anahtar macOS Keychain'de, repoda değil).

### 18 Aralık 2026: asistan v2, sayfalar, yayın, görünürlük

- **Asistan v2:**
  - Retrieval kaldırıldı; tüm portfolyo (yaklaşık 4,8k token) her soruda bağlam olarak gidiyor.
    Sebep: 17 notun 9'unda "RAG" geçtiği için liste sorularında projeler atlanıyordu.
  - Model, 18 soruluk değerlendirme setiyle seçildi: Gemini 3.1 Flash-Lite, 36/36, ortalama yaklaşık 1,2 sn.
  - Cevaplar kullandığı bölümleri kaynak gösteriyor; kaynağa tıklayınca sayfada o bölüme gidiliyor
    (proje veya blog sayfasındayken ilgili sayfaya link).
  - İşe alım ya da iletişim sorularında CV, e-posta ve LinkedIn butonları çıkıyor; takip soruları çalışıyor; kopyala ve 👍/👎 oy var.
  - Kota disiplini: ilk sorular için cevap önbelleği, kişi başı 15 ve günlük toplam 200 soru limiti, model çağrısından önce kontrol ediliyor.
  - Gizlilik: sorulardaki e-posta ve telefonlar maskeleniyor, kayıtlar 90 gün tutuluyor, IP saklanmıyor (günlük değişen tuzlu özet).
    Ziyaretçi IP'si yalnızca Neon'un üzerine yazdığı `x-forwarded-for` başlığından okunuyor.
  - Şeffaflık: AB Yapay Zekâ Yasası Madde 50'ye uygun "yapay zekâ cevabıdır" notu ve "Nasıl çalışıyor?" paneli.
  - Erişilebilirlik: Esc ile kapanma, odak tuzağı, ekran okuyucu bildirimleri.
  - Test akışı: önce yerel değerlendirme (`npm run ask:eval`) ve `askdev` test fonksiyonu, sonra tek seferde canlıya.
- **Proje detay sayfaları:** `slug` ve `detail` alanı olan her projenin kendi sayfası var (`/projects/<slug>/`):
  Problem, Ne yaptım, Mimari, Sonuç, önceki/sonraki proje. 4 proje için metinler sadece mevcut bilgilerden yazıldı.
  Yeni proje kartı: "mertguney.dev ve Bana sor asistanı".
- **Blog altyapısı:** `/blog/` ve `/blog/<slug>/`; sadece `published` işaretli yazılar yayınlanıyor, nav'daki "Yazılar"
  linki ilk yazı yayınlanınca çıkıyor. İlk yazı taslak: "Portfolyo asistanımdan retrieval'ı neden kaldırdım".
- **Ön işleme (prerender):** proje ve blog sayfaları build sonrası gerçek HTML olarak yazılıyor; `sitemap.xml` ve `robots.txt` üretiliyor.
  Güvenli bir Markdown alt kümesi (`md.ts`) hem build'de hem tarayıcıda kullanılıyor. Lighthouse: erişilebilirlik, SEO, best practices 100; performans 99.
- **Admin:** Blog sekmesi, "+ Detay sayfası ekle" butonu, Markdown alanları için büyük metin kutuları.
- **"Şimdi yayınla" butonu:** `publish` fonksiyonu, isteği yapanın oturum token'ını veritabanındaki `am_i_admin()` ile doğruluyor,
  sonra GitHub'daki senkron iş akışını başlatıyor. Aynı anda tek yayın. Uçtan uca denendi.
  GitHub token'ı yalnızca bu repoya, yalnızca Actions izniyle; bitiş tarihi **17 Aralık 2027**.
- **Analitik:** GoatCounter sayacı tüm sayfalarda, çerez yok, onay banner'ı gerekmiyor. Sayım doğrulandı.
- **Google'da görünürlük:**
  - Ana sayfaya kişi bilgisi (schema.org `Person`) eklendi: ad, "Mert Guney" yazımı, unvan, konum, LinkedIn ve GitHub.
  - Search Console'da alan adı DNS TXT kaydıyla doğrulandı (Name.com'daki bu kayıt silinmemeli).
  - Sitemap gönderildi (5 sayfa, "Başarılı"); ana sayfa için yeniden tarama istendi.
  - GitHub profilindeki web sitesi alanına `https://mertguney.dev` yazıldı.
- **Dokümantasyon:** README güncellendi, [ROADMAP.md](ROADMAP.md) ve bu dosya eklendi.
- **Sıradaki adımın belirlenmesi:** üç bağımsız inceleme yapıldı (İK uzmanı, teknik işe alımcı, SEO).
  Ortak sonuç: site teknik olarak güçlü ama hedef rol, müsaitlik ve ölçülmüş sonuçlar yeterince net değil.
  Sıradaki sprint "netlik ve kanıt" olarak ROADMAP'e yazıldı.
- **SEO düzeltmesi:** ana sayfa artık build sırasında gerçek HTML olarak üretiliyor (başlık, açıklama, projeler,
  deneyim; önceden sadece JS dolduruyordu). Her sayfada tam Open Graph/Twitter etiketleri (tam adresli görsel,
  sayfa tipi, adres) ve yapılandırılmış veri: ana sayfada WebSite + ProfilePage + Person, projelerde
  BreadcrumbList + CreativeWork, yazılarda BlogPosting. İngilizce okuyanlarda Türkçe metin bir anlığına bile
  görünmüyor. Lighthouse 99/100/100/100.
- **Site denetimi (5 bağımsız inceleme) ve ilk düzeltmeler:** bulgular kaynağından doğrulandı. Bilgi gerektirmeyenler
  yapıldı: ilk ekran animasyonsuz ve fotoğraf öncelikli (telefonda LCP 3,7 → 2,4 sn, performans 87 → 96),
  projeler ve deneyim hero'nun hemen arkasında (telefonda projeler 4,5 → 1,6 ekran), açık temada kontrast
  düzeltildi, arayüz etiketleri iki dilli, asistan bildirimindeki "anonim" ifadesi düzeltildi.
  Bekleyenler (Mert'in cevabına bağlı): Microsoft unvanı, müsaitlik satırı, Pi Mask metni, Foundry reposundaki
  staj özeti dosyası (mentor isimleri), proje kanıtları, görsel sadeleştirme, /en/ adresi.

### 22 Aralık 2026: sistem ve güvenlik denetimi, düzeltmeler

Kod hazır ve yerelde test edildi (dal `audit-hardening`). Yayına alma sırası, atlanmadan:

1. `0004_published_content.sql` veritabanına uygulanır (yalnızca ekleme yapar).
2. Dal main'e birleşir; "Sync content" elle bir kez çalıştırılır ve yeşil olduğu görülür.
3. `0005_private_drafts.sql` uygulanır (tabloyu anonim okumaya kapatır).
4. `ask` ve `publish` fonksiyonları, ardından admin deploy edilir.

- **Asistan:** görünmez karakterler temizleniyor, önbellek anahtarı modelin gördüğü metinle aynı; önbellekten gelen
  cevapların kaydı sınırlı; bir IPv6 ağı tek ziyaretçi; bozuk, büyük ve izinsiz kaynaktan gelen istekler reddediliyor.
- **Yayın hattı:** "Şimdi yayınla" her zaman yeniden yayınlar; commit'ten önce tam doğrulama; dış link kırılması
  yayını durdurmaz; eski derleme yenisinin üstüne çıkamaz; GitHub action'ları commit'e sabit, ayda bir güncelleme önerilir.
- **Taslaklar gizli:** yayınlanmamış yazılar repoya, site paketine ve anonim API'ye çıkmaz. `DRAFTS=1` kaldırıldı.
  Eski taslak git geçmişinde duruyor.
- **İnceleme akışı:** her değişiklik önce hangi ihtiyacı çözdüğünü yazar; bağımsız Claude incelemesi önce ihtiyacın
  karşılanıp karşılanmadığına, sonra hatalara bakar. Kurallar [CLAUDE.md](../CLAUDE.md) dosyasında.
- **Admin:** boş bırakılan isteğe bağlı alanlar kaydı engellemiyor; yanlış "15 dakika" metinleri düzeltildi.
- **Diğer:** birim testleri (`npm test`), içerik güvenlik politikası (CSP), paket güncellemeleri (npm audit: 0),
  özel yedek betiği (`scripts/backup-db.sh`).

## İşletme notları

- **İçerik değiştirmek:** admin panelinden kaydet, sonra "Şimdi yayınla". Butona basılmazsa otomatik senkron
  birkaç saatte bir çalışır (15 dakikaya ayarlı ama GitHub geciktirir). `content.json` elle düzenlenmez; veritabanından gelir.
- **Blog yazısı yayınlamak:** admin → Blog → `published` işaretle → Kaydet → Şimdi yayınla.
- **Asistanı değiştirmek:** `npm run ask:eval` geçmeden canlıya çıkılmaz. Kod deploy'u:
  `npm run fn:build` ve `neonctl functions deploy ask …` (README'de). Prompt değişince `PROMPT_REV` artırılır ki önbellek temizlensin.
- **Yayın fonksiyonunu deploy etmek:** `bash scripts/deploy-publish.sh` (token'ı Keychain'deki `portfolio-github-dispatch` kaydından okur).
- **Gizli bilgiler:** hiçbiri repoda yok. Gemini anahtarı Keychain'de `portfolio-gemini-key`, GitHub token'ı `portfolio-github-dispatch`;
  ikisi de Neon Functions'ta yazılabilir ama okunamaz gizli değişken olarak duruyor.
- **Yedek:** ayda bir `bash scripts/backup-db.sh`; dosya `~/Backups/portfolio` altında, ziyaretçi soruları içerir, paylaşılmaz.
- **Kontrol:** `npm run check` (tip kontrolü, testler, içerik doğrulama, site ve admin build'i).

## Tarihli hatırlatmalar

- **Şubat 2027 ortası:** repoda 60 gün hiç commit olmazsa GitHub zamanlanmış senkronu kapatır; Actions sayfasından yeniden açılır.
- **17 Aralık 2027:** GitHub token'ının süresi doluyor, yenisi oluşturulup `scripts/deploy-publish.sh` ile yüklenmeli.
- **17 Aralık 2027:** alan adı yenilemesi; öncesinde daha ucuz bir kayıt firmasına transfer düşünülüyor.

## Bilinen açık işler

- İlk blog yazısının yayınlanması (Mert yapacak).
- "Netlik ve kanıt" sprinti: müsaitlik satırı ve iletişim bloğu (Mert'ten bilgi bekleniyor), GitHub profili, Foundry eval sonuçları, rakamlar (ROADMAP'te).
- `askdev` test fonksiyonu duruyor; kullanılmayacaksa silinebilir.

# Yeni tasarımın yayın planı

23 Aralık 2026. Kod `redesign` dalında, yalnızca bu bilgisayarda. mertguney.dev eski haliyle duruyor.

## Kısaca

1. Asistanı düzelt ve test et.
2. Siteye son kez birlikte bak.
3. Kodu GitHub'a gönder. Site bu adımda değişmez.
4. Senin onayınla yayınla: yedek, yönetim paneli, metinler, asistan, site.
5. Yayındaki siteyi kontrol et.

Site yalnızca 4. adımın sonunda değişir.

## 1. Asistan (yayından önce şart)

**Durum: bitti, yalnızca bu bilgisayarda.** Yayındaki asistan 4. adımda değişecek.

**Sorun:** Gemini bazen hiç cevap vermiyor. Bugün yeni metinlerle bilgisayarda sorduğum 28 sorunun 3'ü 25 saniyede cevapsız kaldı.
Aynı soruları tekrar sorunca cevap geldi. Bu, yayındaki sitede de oluyor.

- [x] Cevap birkaç saniyede gelmezse beklemeyi bırakıp yeniden sorsun.
- [x] Türkçesi sadeleşsin: "canlı olarak kullanılmaktadır" yerine "bugün kullanılıyor". "-mektedir" dili bitsin.
- [x] Kendini "Bana sor / Ask me" diye değil, "Mert'in asistanı" diye tanısın.
- [x] Test setine sadelik kontrolü ve projelerin altındaki dört soru eklensin.
- [x] 27 soru iki tur soruldu: 53/54, ortalama 1,26 saniye. Tek hatada Gemini üç denemede de cevap vermedi. (Önceki 24 soruluk ölçüm 48/48 idi.)
- [x] Sitedeki cümle yeni ölçüme göre değişti: "54 sorunun 53'ü", "çoğunlukla 1-2 saniyede".

## 2. Son bakış

- [ ] Gerçek telefonda aç: menü, asistan, klavye açılınca görünüm.
- [ ] Metinleri oku. İlk ekrandaki ve arama sonuçlarındaki unvan "AI Engineer Intern" yerine
      "Bilgisayar mühendisliği öğrencisi" oluyor.
- [ ] Eğitim bölümünde yalnızca üniversite kalıyor. İki Siliconmade eğitimi zaten Sertifikalar'da yazıyor.

## 3. Kodu GitHub'a gönder (onay ister)

- [ ] `redesign` dalını gönder, main'e birleştirme isteği aç.
- [ ] GitHub'daki kontroller geçsin: testler, bağlantılar, Lighthouse.

## 4. Yayın (tek onay, sıra değişmez)

| Sıra | İş | Site değişir mi? |
| --- | --- | --- |
| 1 | Veritabanını yedekle | Hayır |
| 2 | Yönetim panelini güncelle (Netlify `merttguney-admin`) | Hayır |
| 3 | Yeni metinleri veritabanına yaz | Hayır, ama asistan yeni metinlerle cevap vermeye başlar |
| 4 | Yeni asistanı yükle (Neon `ask`) | Hayır, yalnızca cevaplar değişir |
| 5 | GitHub kontrollerini yeni metinlerle tekrar çalıştır | Hayır |
| 6 | main'e birleştir | **Evet**, kontroller bitince. Son kontrol 3,5 dakika sürmüştü |

**Sıra neden böyle?** Denedim:

- Yeni kod eski metinlerle de çalışıyor.
- Eski kod yeni metinleri kabul etmiyor, çünkü yeni alanları tanımıyor. Bu yüzden 3 ile 6 arasında otomatik
  güncelleme çalışırsa hata verir, ama siteyi bozmaz. Bu arada panelden kayıt ve yayın yapma.
- Metinler birleştirmeden önce yazıldığı için ziyaretçi yeni tasarımı eski metinlerle görmez.

## 5. Yayından sonra

- [ ] Ana sayfa, dört proje sayfası, blog; Türkçe, İngilizce, açık ve koyu tema.
- [ ] Yeni metinler gerçekten gelmiş mi? Veritabanına ulaşılamazsa site eski metinlerle derlenir.
- [ ] Asistana iki dilde birkaç soru.
- [ ] Yönetim panelinde giriş yap ve formun açıldığını gör (bunu sen yaparsın).
- [ ] "Şimdi yayınla" ile yeni metinlerin kopyası repoya da yazılsın.

## Bir şey ters giderse

1. Önce eski metinleri geri yükle. Veritabanı her kayıtta önceki hali saklıyor, yedek de var.
2. Sonra birleştirmeyi geri al. Site eski haline döner.
3. Asistanın ve panelin eski sürümünü geri yükle.

Bu sıra da önemli: metinler yeniyken kod geri alınırsa kontroller hata verir ve eski site yayına çıkamaz.

## Bu yayına girmeyenler

Yedi içerik sorusu, `askdev` fonksiyonunun silinmesi, GitHub güvenlik ayarları, paket güncellemesi. Hiçbiri yayını engellemiyor.

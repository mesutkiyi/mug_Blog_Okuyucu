# BSM447 Dönem Ödevi — Blog Okuyucu (K32 - Love Varyantı)

## Öğrenci Bilgileri
* **Ad Soyad:** Mesut Kıyı
* **Öğrenci Numarası:** B221210007
* **Ders:** BSM447 — Mobil Uygulama Geliştirme
* **Konu / Varyant:** K32 — Blog Okuyucu (`love` etiketli yazılar)
* **Ek Kural:** Ek Kural 10 — Kaydedilenler alt sekmesinde anlık kayıt sayısını gösteren sekme rozeti (`tabBarBadge`)
* **Video ve APK Linki:** https://drive.google.com/drive/folders/1ptZuyg4auESyiBJoINJpEs4GpQgnkfJ8?usp=sharing

## Uygulama Özellikleri
* **API Entegrasyonu:** DummyJSON üzerinden `https://dummyjson.com/posts/tag/love` verileri çekilir; detay ekranındaki etiket çiplerine dokunulduğunda `https://dummyjson.com/posts/tag/{etiket}` isteği ile ilgili etiketin yazıları listelenir.
* **Arama ve Filtreleme:** Liste ekranında başlık üzerinde büyük/küçük harfe duyarsız anlık arama (`TextInput`) bulunur. Üst çubuktaki **LOVE** düğmesi ile ana listeye tek dokunuşla dönülür.
* **Liste ve Detay Bilgileri:** Her yazıda görüntülenme, beğeni, beğeni oranı (`%`) ve dakikada 200 kelimeye göre hesaplanan tahmini okuma süresi gösterilir.(DummyJSON üzerinden çektiğimiz metinler kısa olduğu için sn bazında gösterim yapıldı.) Detay ekranında tam metin, görüntülenme, beğeni, beğenmeme sayısı ve tıklanabilir etiket çipleri yer alır.
* **Navigasyon:** `Liste` ve `Kaydedilenler` ekranları alt sekmelerde (`Bottom Tab Navigator`), `Detay` ekranı bunların üstünde (`Native Stack Navigator`) çalışır.
* **Kalıcı Depolama ve Ek Kural 10:** Detay ekranından kaydedilen yazılar `AsyncStorage` üzerinde saklanır; uygulama kapatılıp açıldığında korunur ve `Kaydedilenler` sekmesindeki rozet (`tabBarBadge`) anlık güncellenir.

## Kurulum ve Çalıştırma
```bash
npm install
npx expo start

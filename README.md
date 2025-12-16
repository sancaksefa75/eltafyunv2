# 🍎 Online Meyve Bulmaca Oyunu

Gerçek zamanlı multiplayer meyve bulmaca oyunu! İki oyuncu aynı anda oynayabilir veya yerel modda arkadaşınızla oynayabilirsiniz.

## 🚀 Nasıl Çalıştırılır

### Gereksinimler
- Node.js (v14 veya üzeri)
- Modern bir web tarayıcısı

### Kurulum
```bash
# Bağımlılıkları yükle
npm install

# Server'ı başlat
npm start
```

### Oyun Açma
Server başladıktan sonra tarayıcınızda `http://localhost:3000` adresini açın.

## 🎮 Nasıl Oynanır

### Oyun Kuralları
- **30 adet gizli kutu** - Her biri farklı bir meyve içeriyor
- **10 çeşit meyve** - Her meyveden 3 adet (🍎 🍌 🍊 🍇 🍓 🍑 🥝 🍍 🥭 🍒)
- **Amaç**: En çok "set" (3 aynı meyve) toplayan kazanır
- **Sıra sistemi**: Oyuncular sırayla birer kutu açar

### Oyun Modları

#### 1. Yerel Oyun (Local Game)
- Aynı cihazda 2 oyuncu oynayabilir
- Sırayla kutulara tıklayarak meyveleri açın
- İlk oyuncu "Oyuncu 1", ikinci oyuncu "Oyuncu 2"

#### 2. Online Oyun Modları

##### Hızlı Eşleştirme
- Rastgele oyuncu eşleştirme sistemi
- Otomatik olarak rakip bulur
- Hızlı oyun için ideal

##### Özel Oda Sistemi
- **Oda Oluştur**: Kendi odanızı oluşturun, arkadaşınızı davet edin
- **Şifre Koruması**: Odayı şifre ile koruyun
- **Kalıcı Oda ID**: Aynı odayı tekrar kullanabilirsiniz
- **2 Oyuncu Sınırlaması**: Güvenli ve özel oyun ortamı

###### Özel Oda Nasıl Oynanır:
1. **Oda Oluştur** seçeneği ile yeni oda oluşturun
2. Oda ID'si ve şifresini arkadaşınıza verin
3. Arkadaşınız **Odaya Katıl** ile odaya girsin
4. İki oyuncu hazır olduğunda **Oyunu Başlat**'a tıklayın
5. Keyifli oyunlar! 🎮

### Özel Özellikler

#### 🌈 **Gelişmiş Meyve Skor Sistemi**
- **Meyve isimleri** yazılı olarak gösterilir
- **Sağ tarafta alt alta** sıralanır
- **Adet bazlı renk kodlaması:**
  - 🟡 **Sarı**: 1 adet
  - 🔴 **Kırmızı**: 2 adet
  - 🟢 **Yeşil**: 3+ adet (SET)
- **Meyve emoji + isim + adet** formatında

#### 🎉 **Set Tamamlanma Kutlaması**
- 3 aynı meyve toplandığında büyük kutlama animasyonu
- Ekranı kaplayan özel efekt
- "SET TAMAMLANDI!" mesajı
- **Ses efekti** (desteklenen tarayıcılarda)
- Meyve dönme animasyonu ve parlama efekti

#### 🎵 **Ses ve Müzik Efektleri**
- **Kutu tıklama sesi** (pop sesi)
- **Set tamamlanma sesi** (melodi)
- **Arka plan müziği** (basit melodi, sayfa tıklandığında başlar)

#### 🎨 **Görsel İyileştirmeler**
- **Daha büyük meyve emoji'leri** (3em)
- **3D kutu efekti** (hover ile eğilme)
- **Poppins font** (daha modern görünüm)
- **Meyve açılma animasyonu** (büyüyerek küçülerek)
- **Gelişmiş kutlama animasyonları**

### 🤖 **AI Bilgisayar Modu**

#### **🎯 Akıllı AI Sistemi**
- **Stratejik hamleler**: Kendi setlerini tamamlamaya öncelik verir
- **Rakip analizi**: İnsanın 2'li meyvelerini hedefler
- **Joker kullanımı**: Akıllı joker kararları
- **Gerçek zamanlı düşünme**: AI düşünüyor animasyonu
- **Sıra yönetimi**: AI ikinci oyuncu olarak doğru sıra alıyor
- **Zorluk seviyesi**: Orta seviye strateji
- **Hata düzeltmeleri**: Syntax hataları giderildi, oyun akıcı çalışıyor

#### **🎮 Oyun Modları**
- **👥 2 Oyuncu**: Klasik yerel multiplayer
- **🤖 Bilgisayar**: AI karşı oynama
- **🎭 Joker sistemi**: Her iki modda aktif

### 🎮 **Yeni Bitiş Ekranı Özellikleri**

#### **🏆 Özel Kazanma Animasyonu**
- **Kazanana özel kart animasyonu** (pulsing + parlama)
- **Kazanan rozeti** (🏆) kazananda görünür
- **Kart rengi değişimi** (altın gradient)

#### **📊 Detaylı Final Skorları**
- **Oyuncu isimleri** (özelleştirilebilir)
- **Set sayıları** ve **toplam meyve** gösterimi
- **İki oyuncu karşılaştırması**
- **Profesyonel kart tasarımı**

#### **🎯 Aksiyon Butonları**
- **"Tekrar Oyna"** - Aynı isimlerle yeni oyun
- **"İsimleri Değiştir"** - Ana menüye dönüp isim değiştir

### 🎭 **JOKER SİSTEMİ - SÜPER GÜÇLER!**

#### **Kart Bilgileri:**
- **Toplam 35 kutu**: 30 meyve + 5 joker
- **Joker'lar rastgele dağıtılır**
- **Her joker benzersiz güç verir**
- **Bir kez kullanılır, sonra kaybolur**

#### **🔥 Joker Türleri:**

##### **1. 🤏 Meyve Çalma**
- **Güç**: Rakibin istediğin meyvesini al
- **Nasıl**: Joker açılınca rakibin meyvelerini göster, birini seç
- **Etki**: Seçilen meyve senin eline geçer

##### **2. 👐 Meyve Çalma 2**
- **Güç**: Rakibin istediğin meyvesini al (2. çalma jokeri)
- **Nasıl**: Joker açılınca rakibin meyvelerini göster, birini seç
- **Etki**: Seçilen meyve senin eline geçer

##### **3. 🔄 Sıfırlama**
- **Güç**: Rakibin meyvesini kutuya geri çevir
- **Nasıl**: Rakibin istediğin meyve türünü seç
- **Etki**: Rakibin o meyvelerden hepsi kaybolur

##### **4. 👀 Kutu Görme**
- **Güç**: Tercih ettiğin meyvenin tüm yerlerini 5 saniye gör
- **Nasıl**: İstediğin meyveyi seç
- **Etki**: O meyvenin tüm kapalı kutuları 5 saniye görünür olur

##### **5. ✨ Tamamlama**
- **Güç**: 2 adetli meyveni 3 yap
- **Nasıl**: 2 adetli meyvelerinden birini seç
- **Etki**: Rakipte yoksa otomatik 3 olur + rastgele kutu açılır

#### **🎨 Görsel Efektler:**
- **Joker kutuları**: Pembe gradient, özel border
- **Joker animasyonu**: Dönme + parlama efekti
- **Joker menüsü**: İnteraktif seçim arayüzü
- **Ses efektleri**: Özel joker sesleri
- **Sonuç mesajları**: Başarı animasyonları

#### **⚡ Joker Kuralları:**
- **Her joker kullanıldıktan sonra sıra geçer**
- **Joker kutuları gizli** - normal kutular gibi görünür
- **Joker menüsü açıkken oyun durur** - kutu tıklanamaz
- **Tamamlama**: Rakipte meyve varsa çalışmaz
- **AI joker'ları akıllı kullanır**
- **İki çalma jokeri** var
- **Kutu görme**: 5 saniye tüm kutular görünür
- **Otomatik kutu açılma**: Tamamlama sonrası

### Nasıl Kazanılır
- Her 3 aynı meyve bir "set" oluşturur
- Set tamamlandığında kutlama gösterilir
- Oyun sonunda en çok set toplayan kazanır
- Beraberlik durumunda toplam meyve sayısı kullanılır

### 👥 **Özelleştirilebilir Oyuncu İsimleri**
- Oyun başlamadan önce isimleri değiştirin
- Özel karakter adları kullanın
- Maksimum 15 karakter

## 🛠 Teknik Detaylar

### Backend
- **Node.js** + **Express.js**
- **Socket.IO** - Gerçek zamanlı iletişim
- Otomatik oda yönetimi ve oyuncu eşleştirme

### Frontend
- **HTML5**, **CSS3**, **JavaScript**
- **Socket.IO Client** - Server bağlantısı
- Responsive tasarım (mobil uyumlu)

### Özellikler
- ✅ Gerçek zamanlı multiplayer
- ✅ Otomatik oyuncu eşleştirme
- ✅ Responsive tasarım
- ✅ Modern UI/UX
- ✅ Güvenli bağlantı
- ✅ Oda temizleme (30 dakikalık timeout)

## 📱 Mobil Uyumluluk
Oyun tüm cihazlarda çalışır:
- Desktop bilgisayarlar
- Tabletler
- Akıllı telefonlar

## 🔧 Geliştirme

### Dosya Yapısı
```
├── index.html      # Ana HTML dosyası
├── style.css       # CSS stilleri
├── script.js       # Client-side JavaScript
├── server.js       # Node.js server
├── package.json    # Node.js bağımlılıkları
└── README.md       # Bu dosya
```

### Server Portu
Server varsayılan olarak 3000 portunda çalışır. Farklı port kullanmak için:
```bash
PORT=8080 npm start
```

## 🎯 Gelecek Özellikler
- [ ] Özel oda oluşturma
- [ ] Oyun geçmişi
- [ ] İstatistikler
- [ ] Ses efektleri
- [ ] Tema seçenekleri

---

**Mutlu oyunlar! 🍎🍌🍊**

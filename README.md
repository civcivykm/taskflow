# TaskFlow — Görev ve Proje Yönetim Sistemi API

Bir yazılım ekibinin görevlerini oluşturmasını, çalışanlara atamasını, durum ve önceliklerini takip etmesini sağlayan REST API. Node.js ve Express.js ile geliştirilmiştir; veriler JSON dosyasında saklanır.

> Node.js ile Backend Programlama eğitimi bitirme projesidir.

## Özellikler

**Zorunlu kapsam**
- Görev ekleme, listeleme, detay, güncelleme (PUT / PATCH) ve silme (CRUD)
- Router ile modüler routing yapısı
- Logger middleware: her isteğin metodu, adresi, zaman damgası, durum kodu ve süresi konsola ve `logs/requests.log` dosyasına yazılır

**İsteğe bağlı kapsam**
- Duruma, önceliğe ve kişiye göre filtreleme, anahtar kelimeyle arama, sayfalama ve sıralama
- Validation middleware: `title`, `description`, `priority`, `assignee` ve `status` alanları doğrulanır; hatalı istekte `400 Bad Request` döner
- Raporlama servisleri: tamamlanan, bekleyen görevler ve genel özet
- Merkezi hata yakalayıcı ve 404 yakalayıcı
- Dosyaya güvenli yazma (geçici dosya + yedek + `renameSync`)

## Gereksinimler

- [Node.js](https://nodejs.org) 18 veya üzeri (geliştirme Node.js 26 ile yapıldı)
- npm (Node.js ile birlikte gelir)
- Testler için [Postman](https://www.postman.com/downloads/)

## Kurulum

```bash
# 1. Repoyu indir
git clone https://github.com/civcivykm/taskflow.git
cd taskflow

# 2. Bağımlılıkları kur (express, dotenv)
npm install

# 3. Ortam değişkenleri dosyasını oluştur
#    Windows (Komut İstemi):  copy .env.example .env
#    macOS / Linux:           cp .env.example .env
```

`.env` dosyasında yalnızca port ayarı vardır:

```
PORT=3000
```

## Çalıştırma

```bash
npm start      # sunucuyu başlatır
npm run dev    # kod değiştikçe kendini yeniden başlatır (geliştirme için)
```

Konsolda `TaskFlow API http://localhost:3000 adresinde çalışıyor` yazısı görünür. Tarayıcıda veya Postman'de `http://localhost:3000/` adresi açılarak kontrol edilebilir.

> **Windows notu:** PowerShell'de `npm` komutu "running scripts is disabled" hatası verirse terminali **Komut İstemi (cmd)** olarak açın.

## Klasör Yapısı

```
taskflow/
├── app.js                 # Uygulamanın giriş noktası
├── .env.example           # Örnek ortam değişkenleri
├── routes/
│   ├── tasks.js           # /tasks endpoint'leri (CRUD, filtre, arama)
│   └── reports.js         # /reports endpoint'leri
├── middleware/
│   ├── logger.js          # İstek kaydı (konsol + logs/requests.log)
│   ├── dogrula.js         # Görev doğrulama (validation)
│   └── hataYakala.js      # 404 ve merkezi hata yakalayıcı
├── utils/
│   └── dosya.js           # JSON okuma ve güvenli yazma
├── data/
│   └── tasks.json         # Görev verileri (8 örnek görevle gelir)
├── docs/
│   ├── PROJE_TANITIM.md   # Proje tanıtım dokümanı
│   └── screenshots/       # Postman test ekran görüntüleri
└── postman/
    └── TaskFlow.postman_collection.json
```

## Veri Modeli

| Alan | Tür | Açıklama |
|---|---|---|
| `id` | sayı | Otomatik verilir |
| `title` | metin | Zorunlu, en az 3 karakter |
| `description` | metin | İsteğe bağlı, en fazla 500 karakter |
| `status` | metin | `todo` (varsayılan), `in-progress`, `completed` |
| `priority` | metin | `low`, `medium` (varsayılan), `high` |
| `assignee` | metin | Zorunlu, görevin atandığı çalışan (ör. `musa`) |
| `createdAt` / `updatedAt` | tarih | Otomatik verilir (ISO 8601) |

## Endpoint'ler

| Metot | Adres | Açıklama | Başarılı |
|---|---|---|---|
| GET | `/` | Sağlık kontrolü | 200 |
| GET | `/tasks` | Tüm görevler (filtre, sıralama, sayfalama destekli) | 200 |
| GET | `/tasks/:id` | Görev detayı | 200 / 404 |
| POST | `/tasks` | Yeni görev oluşturur | 201 / 400 |
| PUT | `/tasks/:id` | Görevi tamamen günceller | 200 / 400 / 404 |
| PATCH | `/tasks/:id` | Görevi kısmen günceller (ör. sadece `status`) | 200 / 400 / 404 |
| DELETE | `/tasks/:id` | Görevi siler | 204 / 404 |
| GET | `/tasks/search?keyword=backend` | Başlık ve açıklamada arama | 200 / 400 |
| GET | `/tasks/assignee/:name` | Bir çalışanın görevleri | 200 |
| GET | `/reports/completed` | Tamamlanan görevler ve sayısı | 200 |
| GET | `/reports/pending` | Bekleyen görevler ve sayısı | 200 |
| GET | `/reports/summary` | Duruma, önceliğe ve kişiye göre özet | 200 |

**`/tasks` sorgu parametreleri**

| Parametre | Örnek | Açıklama |
|---|---|---|
| `status` | `?status=completed` | Duruma göre filtre |
| `priority` | `?priority=high` | Önceliğe göre filtre |
| `assignee` | `?assignee=musa` | Kişiye göre filtre |
| `sort` | `?sort=createdAt`, `?sort=-createdAt`, `?sort=priority` | Sıralama (`-` = yeniden eskiye) |
| `page`, `limit` | `?page=1&limit=10` | Sayfalama (varsayılan: 1. sayfa, 10 kayıt) |

Liste cevapları şu biçimdedir:

```json
{ "total": 8, "page": 1, "totalPages": 1, "data": [ ... ] }
```

### Örnek istek: görev oluşturma

```http
POST /tasks
Content-Type: application/json

{
  "title": "Postman testlerini tamamla",
  "description": "CRUD endpoint'lerinin ekran görüntülerini al",
  "priority": "high",
  "assignee": "oykum"
}
```

Cevap (`201 Created`):

```json
{
  "id": 9,
  "title": "Postman testlerini tamamla",
  "description": "CRUD endpoint'lerinin ekran görüntülerini al",
  "status": "todo",
  "priority": "high",
  "assignee": "oykum",
  "createdAt": "2026-12-06T10:00:00.000Z",
  "updatedAt": "2026-12-06T10:00:00.000Z"
}
```

Hatalı istek (`400 Bad Request`):

```json
{
  "basarili": false,
  "hatalar": ["title en az 3 karakter olmalı", "priority şunlardan biri olmalı: low, medium, high"]
}
```

## Postman ile Test

1. Postman'de **Import** → `postman/TaskFlow.postman_collection.json` dosyasını seçin.
2. Sunucu çalışırken koleksiyondaki istekleri sırayla gönderin.
3. Koleksiyon `baseUrl` değişkenini kullanır (varsayılan `http://localhost:3000`).

Test ekran görüntüleri `docs/screenshots/` klasöründedir.

## Kullanılan Teknolojiler

- Node.js
- Express.js 5
- dotenv
- Postman

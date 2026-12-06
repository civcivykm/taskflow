# TaskFlow — Proje Tanıtım Dokümanı

**Proje:** Görev ve Proje Yönetim Sistemi API
**Eğitim:** Software Persona — Node.js ile Backend Programlama (Bitirme Projesi)
**Hazırlayan:** Öyküm Çoban
**Tarih:** Aralık 2026

## 1. Amaç

TaskFlow, bir yazılım ekibinin görevlerini tek bir yerden yönetmesini sağlayan bir REST API'dir. Projenin amacı, eğitimde öğrenilen Node.js, Express.js, routing, middleware, CRUD ve JSON veri yönetimi konularını gerçek hayatta kullanılabilecek bir sistemde uygulamaktır.

## 2. Senaryo

Bir yazılım şirketi; ekip içindeki görevleri, projeleri ve çalışanların sorumluluklarını takip etmek istemektedir. Bugün bu bilgiler dağınık mesajlarda ve tablolarda tutulduğu için kimin hangi işle ilgilendiği, hangi işlerin geciktiği ve hangilerinin öncelikli olduğu kolayca görülememektedir.

TaskFlow bu ihtiyaca şu şekilde cevap verir:

- Ekip lideri yeni bir görev oluşturur ve bir çalışana atar.
- Çalışan, görevin durumunu `todo` → `in-progress` → `completed` olarak günceller.
- Her görevin bir önceliği vardır (`low`, `medium`, `high`); acil işler kolayca ayırt edilir.
- Yönetici; duruma, önceliğe ya da kişiye göre görevleri filtreler ve özet raporlarla ekibin genel durumunu görür.

Sistem tamamen REST API mantığında geliştirilmiştir. Herhangi bir web ya da mobil arayüz bu API'ye bağlanarak kullanılabilir.

## 3. Sistem Özeti

### Mimari

İstek, aşağıdaki katmanlardan sırayla geçer:

```
İstemci (Postman / arayüz)
   → Express uygulaması (app.js)
   → Logger middleware        (her isteği kaydeder)
   → Router (/tasks, /reports)
   → Validation middleware    (POST / PUT için)
   → Route işleyicisi         (iş mantığı)
   → Dosya katmanı (utils/dosya.js) → data/tasks.json
   → JSON cevap
```

Eşleşmeyen adresler 404 yakalayıcısına, beklenmeyen hatalar ise merkezi hata yakalayıcıya düşer. Böylece API her durumda JSON cevap verir.

### Veri Modeli (Görev)

| Alan | Açıklama |
|---|---|
| `id` | Otomatik artan kimlik |
| `title` | Görev başlığı (zorunlu) |
| `description` | Açıklama |
| `status` | `todo`, `in-progress`, `completed` |
| `priority` | `low`, `medium`, `high` |
| `assignee` | Görevin atandığı çalışan |
| `createdAt`, `updatedAt` | Oluşturulma ve son güncellenme zamanı |

### Temel Özellikler

| Özellik | Endpoint | Kapsam |
|---|---|---|
| Görev ekleme | `POST /tasks` | Zorunlu |
| Görev listeleme | `GET /tasks` | Zorunlu |
| Görev detayı | `GET /tasks/:id` | Zorunlu |
| Görev güncelleme | `PUT /tasks/:id`, `PATCH /tasks/:id` | Zorunlu |
| Görev silme | `DELETE /tasks/:id` | Zorunlu |
| Logger middleware | Tüm istekler | Zorunlu |
| Filtreleme, arama, sayfalama, sıralama | `GET /tasks?...`, `/tasks/search`, `/tasks/assignee/:name` | İsteğe bağlı |
| Validation middleware | `POST`, `PUT`, `PATCH` | İsteğe bağlı |
| Raporlama | `/reports/completed`, `/reports/pending`, `/reports/summary` | İsteğe bağlı |

### Kullanılan Teknolojiler

- **Node.js:** JavaScript çalışma ortamı
- **Express.js 5:** Sunucu, routing ve middleware altyapısı
- **dotenv:** Ortam değişkenleri (port)
- **JSON dosyası:** Veri saklama
- **Postman:** API testleri

## 4. Teknik Notlar

- **Güvenli dosya yazma:** Veri önce geçici bir dosyaya yazılır, eski dosyanın yedeği alınır ve geçici dosya `renameSync` ile asıl dosyanın yerine konur. Yazma sırasında bir kesinti olsa bile veri dosyası bozulmaz.
- **Doğrulama:** Hatalı veride API, eksik veya geçersiz tüm alanları tek seferde listeleyen `400 Bad Request` cevabı döner.
- **Loglama:** Her istek `[zaman] METOT /adres → durum (süre)` biçiminde hem konsola hem `logs/requests.log` dosyasına yazılır.

## 5. Testler

Tüm CRUD endpoint'leri Postman ile test edilmiştir. Test koleksiyonu `postman/` klasöründe, ekran görüntüleri `docs/screenshots/` klasöründedir.

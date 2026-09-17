# Texty - The Pragmatic Text Expander

Texty adalah ekstensi Chrome yang memungkinkan Anda menyimpan dan memperluas snippet teks dengan cepat. Dirancang khusus untuk solo workers, freelancers, customer support, dan virtual assistants.

## 📚 Dokumentasi

Dokumen konsep dan rencana pengembangan tersedia di folder `docs/`.

## 🚀 Fitur Utama

- **Text Expansion**: Ketik `;;harga` dan otomatis berubah menjadi teks panjang
- **Inline Search**: Ketik `;;` untuk melihat daftar snippet yang tersedia
- **Local-First**: Data disimpan di browser, super cepat dan offline-ready
- **Context Menu**: Highlight teks → klik kanan → "Save to Texty"
- **Undo Support**: Ctrl+Z untuk membatalkan ekspansi (dalam 5 detik)
- **Custom Prefix**: Ubah `;;` menjadi prefix apapun yang Anda suka

## 📦 Struktur Proyek

```
Texty/
├── app/                    # Chrome Extension (Plasmo)
│   ├── src/
│   │   ├── background/     # Service worker
│   │   ├── contents/       # Content scripts (expander, inline-search, save-modal)
│   │   ├── services/       # License & storage services
│   │   ├── tabs/           # Onboarding page
│   │   ├── popup.tsx       # Extension popup
│   │   └── options.tsx     # Options/dashboard page
│   ├── assets/             # Icons
│   └── package.json
│
├── web/                    # Next.js Website
│   ├── src/
│   │   ├── app/            # App router pages
│   │   │   ├── [lang]/     # i18n routes
│   │   │   ├── api/        # API routes (webhooks, health)
│   │   │   ├── privacy-policy/
│   │   │   └── terms/
│   │   ├── components/     # React components
│   │   ├── lib/            # Utilities (license, supabase, rate-limit)
│   │   └── dictionaries/   # i18n translations
│   └── package.json
│
├── docs/                   # Konsep & rencana pengembangan
│   └── planning/
└── .github/
    └── workflows/          # CI/CD pipelines
```

## 🛠️ Setup Development

### Prerequisites

- Node.js 20+
- npm atau pnpm
- Chrome browser

### Extension (app)

```bash
cd app
npm install
cp .env.example .env
# Edit .env dan isi PLASMO_PUBLIC_API_BASE

# Development
npm run dev

# Build untuk production
npm run build

# Package untuk Chrome Web Store
npm run package
```

### Website (web)

```bash
cd web
npm install
cp .env.example .env.local
# Edit .env.local dan isi semua environment variables

# Development
npm run dev

# Build untuk production
npm run build

# Start production server
npm start
```

## 🔐 Environment Variables

### Extension (app/.env)

```env
PLASMO_PUBLIC_API_BASE=https://texty.app
```

### Website (web/.env.local)

```env
# Supabase
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# LemonSqueezy
LEMONSQUEEZY_WEBHOOK_SECRET=your_webhook_secret
LEMONSQUEEZY_API_KEY=your_api_key
NEXT_PUBLIC_LS_LIFETIME_URL=your_lifetime_product_url

# Chrome Web Store
NEXT_PUBLIC_CWS_URL=your_extension_url

# Extension API Base
NEXT_PUBLIC_API_BASE=https://texty.app

# Resend (Email)
RESEND_API_KEY=your_resend_api_key
RESEND_FROM_EMAIL=noreply@texty.app
```

## 🧪 Testing

### Manual Testing Extension

1. Buka Chrome → `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Pilih folder `app/build/chrome-mv3-dev`
5. Test fitur:
   - Buat snippet di popup
   - Test ekspansi di textarea/input
   - Test inline search dengan `;;`
   - Test context menu "Save to Texty"
   - Test undo dengan Ctrl+Z

### Testing Website

```bash
cd web
npm run dev
# Buka http://localhost:3000
```

## 📝 License Activation Flow

1. User membeli di LemonSqueezy
2. Webhook diterima di `/api/webhooks/lemonsqueezy`
3. License key di-generate dan disimpan di Supabase
4. Email dikirim ke user dengan license key
5. User aktivasi di extension options page
6. Extension validasi license dengan API `/api/license/activate`

## 🚀 Deployment

### Extension

1. Build production: `npm run build`
2. Package: `npm run package`
3. Upload `build/chrome-mv3-prod.zip` ke Chrome Web Store Developer Dashboard

### Website

Deploy ke Vercel:

```bash
cd web
vercel --prod
```

Atau gunakan GitHub integration untuk auto-deploy.

## 📋 Chrome Web Store Checklist

- [x] Manifest V3 compliant
- [x] Minimal permissions (storage, contextMenus, alarms)
- [x] Host permissions terbatas ke texty.app
- [x] Content Security Policy configured
- [x] Privacy Policy tersedia di `/privacy-policy`
- [x] Terms of Service tersedia di `/terms`
- [ ] Icons 16x16, 32x32, 48x48, 128x128
- [ ] Screenshots 1280x800 atau 640x400
- [ ] Video demo (optional, max 30 detik)
- [ ] Deskripsi listing yang jelas
- [ ] Test credentials untuk reviewer (jika diperlukan)

## 🔒 Security

- Rate limiting pada webhook endpoint (20 req/min per IP)
- Webhook signature verification
- Environment variables untuk sensitive data
- License validation dengan grace period
- Structured logging dengan prefix "Texty:"

## 🐛 Troubleshooting

### Extension tidak load

- Pastikan sudah build: `npm run build`
- Reload extension di `chrome://extensions/`
- Check console untuk error

### Ekspansi tidak bekerja

- Pastikan prefix benar (default: `;;`)
- Pastikan ada spasi setelah shortcut
- Check apakah snippet sudah tersimpan di options page

### License activation gagal

- Check API_BASE di .env
- Pastikan backend running
- Check network tab untuk error response

## 📚 Resources

- [Plasmo Documentation](https://docs.plasmo.com/)
- [Chrome Extension Manifest V3](https://developer.chrome.com/docs/extensions/mv3/)
- [Next.js Documentation](https://nextjs.org/docs)
- [Supabase Documentation](https://supabase.com/docs)

## 🤝 Contributing

Saat ini project ini dikembangkan secara internal. Untuk bug reports atau feature requests, silakan hubungi support@algorhytme.site.

## 📄 License

Proprietary - All rights reserved.

---

Made with ❤️ by a solo-developer, for solo-workers.

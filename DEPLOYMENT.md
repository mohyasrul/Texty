# Deployment Runbook - Texty

## Pre-Deployment Checklist

### Extension (Chrome)
- [ ] Version number updated in `app/package.json`
- [ ] All tests passing: `npm run typecheck && npm run lint && npm test`
- [ ] Build successful: `npm run build`
- [ ] Package successful: `npm run package`
- [ ] Environment variables set for production
- [ ] Icons all sizes available (16, 32, 48, 128)
- [ ] Screenshots and promotional images ready

### Website (Next.js)
- [ ] Version number updated in `web/package.json`
- [ ] Environment variables set in Vercel
- [ ] Database migrations applied
- [ ] Build successful: `npm run build`
- [ ] Lint passing: `npm run lint`

## Deployment Steps

### 1. Deploy Website to Vercel

```bash
cd web

# Ensure all changes committed
git status

# Push to main branch
git push origin main

# Vercel will auto-deploy via GitHub integration
# Or manual deploy:
vercel --prod
```

**Verification:**
- Open https://textysnippets.vercel.app
- Check health endpoint: https://textysnippets.vercel.app/api/health
- Test webhook endpoint (use LemonSqueezy test mode)
- Verify privacy policy: https://textysnippets.vercel.app/privacy-policy
- Verify terms: https://textysnippets.vercel.app/terms

### 2. Deploy Extension to Chrome Web Store

#### Build Production

```bash
cd app

# Set production environment in CI or .env:
# PLASMO_PUBLIC_API_BASE=https://textysnippets.vercel.app

# Build
npm run build

# Package
npm run package

# Output: build/chrome-mv3-prod.zip
```

#### Upload to Chrome Web Store

1. Open [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole)
2. Sign in with developer account
3. Select "Texty" or "New Item" if first time
4. Upload `build/chrome-mv3-prod.zip`
5. Fill in listing information:
   - **Name**: Texty
   - **Summary**: The Pragmatic Text Expander for Solo Workers
   - **Description**: (see STORE_LISTING.md)
   - **Category**: Productivity
   - **Language**: English (and Indonesian if available)
6. Upload assets:
   - Icon 128x128
   - Screenshots (minimum 1, maximum 5)
   - Promotional images (optional)
7. Privacy practices:
   - Link to privacy policy: https://textysnippets.vercel.app/privacy-policy
8. Submit for review

### 3. Post-Deployment Verification

#### Extension
- [ ] Install from Chrome Web Store
- [ ] Test onboarding flow
- [ ] Test snippet creation
- [ ] Test text expansion
- [ ] Test inline search
- [ ] Test context menu save
- [ ] Test undo (Ctrl+Z)
- [ ] Test license activation (with test license key)
- [ ] Test options page

#### Website
- [ ] Homepage loads correctly
- [ ] i18n switching works (EN/ID)
- [ ] Pricing links work
- [ ] Privacy policy accessible
- [ ] Terms accessible
- [ ] Health endpoint responds
- [ ] Webhook receives test events from LemonSqueezy

### 4. Monitoring

#### Immediate (First 24 hours)
- Monitor error logs in Vercel
- Check Supabase logs for database errors
- Monitor LemonSqueezy webhook delivery
- Monitor Chrome Web Store reviews

## Rollback Procedure

### Website Rollback
```bash
# Via Vercel dashboard:
# 1. Go to Deployments
# 2. Find previous working deployment
# 3. Click "..." → "Promote to Production"

# Via CLI:
vercel rollback
```

### Extension Rollback
1. Open Chrome Web Store Developer Dashboard
2. Select "Texty"
3. Upload previous version (from Git tag)
4. Submit for review

## Emergency Contacts

- **Developer**: [Your contact]
- **Supabase Support**: support@supabase.com
- **LemonSqueezy Support**: support@lemonsqueezy.com
- **Vercel Support**: support@vercel.com

## Common Issues

### Issue: License activation fails
**Solution:**
1. Check PLASMO_PUBLIC_API_BASE environment variable
2. Verify Supabase connection
3. Check license key format
4. Review activation logs

### Issue: Extension doesn't load after update
**Solution:**
1. Check manifest.json validity
2. Verify all permissions declared
3. Check CSP configuration
4. Review Chrome Web Store rejection reason

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2026-05-14 | Chrome Web Store submission readiness: dedup manifest, tighten permissions, update privacy policy |
| 0.1.0 | 2026-05-14 | Pre-submission security audit fixes |

---

**Last Updated**: 2026-05-14
**Maintained by**: Texty Development Team
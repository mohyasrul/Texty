/**
 * Test webhook — generate license key via LemonSqueezy webhook simulation.
 * Usage: node scripts/test-webhook.js
 * 
 * Requires LEMONSQUEEZY_WEBHOOK_SECRET in .env.local or environment.
 */
const crypto = require('crypto');

const secret = process.env.LEMONSQUEEZY_WEBHOOK_SECRET || '3f1ad5b94efb7569b678e1b08d0b87990ab3d960';
const endpoint = process.env.WEBHOOK_ENDPOINT || 'https://texty.algorhytme.site/api/webhooks/lemonsqueezy';

const testId = 'test-' + Date.now();
const email = process.env.TEST_EMAIL || 'test@example.com';

const payload = JSON.stringify({
  meta: { event_name: "order_created" },
  data: {
    id: testId,
    attributes: {
      user_email: email,
      identifier: testId,
      total: 29,
      currency: "USD",
      customer_id: "cust-test-123"
    }
  }
});

const signature = crypto.createHmac('sha256', secret).update(payload).digest('hex');

console.log('Sending webhook to:', endpoint);
console.log('Payload:', payload);
console.log('Signature:', signature);
console.log('');

fetch(endpoint, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-Signature': signature
  },
  body: payload
})
.then(async res => {
  const text = await res.text();
  console.log('Status:', res.status);
  console.log('Response:', text);

  if (res.ok) {
    console.log('\n✅ Webhook berhasil! License key baru sudah dibuat.');
    console.log('   Cek email:', email);
    console.log('   Atau cek Supabase: SELECT * FROM licenses ORDER BY created_at DESC LIMIT 1;');
  } else {
    console.log('\n❌ Gagal. Cek LEMONSQUEEZY_WEBHOOK_SECRET di Vercel.');
  }
})
.catch(err => {
  console.error('Error:', err.message);
});
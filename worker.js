export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const { pathname, searchParams } = url;

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(request) });
    }

    try {
      if (pathname === '/webhooks/paymongo') {
        if (request.method !== 'POST') return jsonErr('Method Not Allowed', 405);
        return await handlePayMongoWebhook(request, env, ctx);
      }

      if (pathname === '/webhooks/paddle') {
        if (request.method !== 'POST') return jsonErr('Method Not Allowed', 405);
        return await handlePaddleWebhook(request, env, ctx);
      }

      if (pathname === '/download') {
        if (request.method !== 'GET') return jsonErr('Method Not Allowed', 405);
        return await handleDownload(searchParams, env);
      }

      return jsonErr('Not Found', 404);
    } catch (err) {
      return jsonErr(err && err.message ? err.message : 'Internal Worker Error', 500);
    }
  }
};

function corsHeaders(request) {
  const origin = request.headers.get('Origin') || '*';
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Paymongo-Signature, Paddle-Signature',
    'Vary': 'Origin'
  };
}

function jsonOk(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' }
  });
}

function jsonErr(message, status = 400) {
  return new Response(JSON.stringify({ ok: false, error: message }), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' }
  });
}

function timingSafeEqualHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const ah = a.trim().toLowerCase();
  const bh = b.trim().toLowerCase();
  if (ah.length === 0 || ah.length !== bh.length) return false;
  let diff = 0;
  for (let i = 0; i < ah.length; i++) {
    diff |= ah.charCodeAt(i) ^ bh.charCodeAt(i);
  }
  return diff === 0;
}

async function hmacSha256Hex(secret, payload) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sigBuf = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
  return [...new Uint8Array(sigBuf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function verifyPayMongoSignature(rawBody, sigHeader, secret) {
  if (!sigHeader || !secret) return false;
  // Format: t=<timestamp>,te=<test_sig>,li=<live_sig>
  const parts = {};
  for (const item of sigHeader.split(',')) {
    const [k, v] = item.split('=');
    if (k && v) parts[k.trim()] = v.trim();
  }
  const ts = parts.t;
  const candidate = parts.li || parts.te;
  if (!ts || !candidate) return false;
  const ageSec = Math.abs(Math.floor(Date.now() / 1000) - Number(ts));
  if (!Number.isFinite(ageSec) || ageSec > 300) return false;
  const signedPayload = `${ts}.${rawBody}`;
  const expected = await hmacSha256Hex(secret, signedPayload);
  return timingSafeEqualHex(expected, candidate);
}

async function verifyPaddleSignature(rawBody, sigHeader, secret) {
  if (!sigHeader || !secret) return false;
  // Format: ts=<timestamp>;h1=<hex_hmac_sha256>
  const parts = {};
  for (const item of sigHeader.split(';')) {
    const idx = item.indexOf('=');
    if (idx > 0) {
      parts[item.slice(0, idx).trim()] = item.slice(idx + 1).trim();
    }
  }
  const ts = parts.ts;
  const h1 = parts.h1;
  if (!ts || !h1) return false;
  const ageSec = Math.abs(Math.floor(Date.now() / 1000) - Number(ts));
  if (!Number.isFinite(ageSec) || ageSec > 300) return false;
  const signedPayload = `${ts}:${rawBody}`;
  const expected = await hmacSha256Hex(secret, signedPayload);
  return timingSafeEqualHex(expected, h1);
}

function sanitizeFileKey(rawKey) {
  if (!rawKey || typeof rawKey !== 'string') return '';
  const cleaned = rawKey.replace(/^\/+/, '').replace(/\.\./g, '');
  if (!/^[a-zA-Z0-9._/-]+$/.test(cleaned)) return '';
  return cleaned;
}

async function signDownloadToken(payloadObj, secret) {
  const bodyB64 = btoa(JSON.stringify(payloadObj))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  const sigHex = await hmacSha256Hex(secret, bodyB64);
  return `${bodyB64}.${sigHex}`;
}

async function verifyDownloadToken(token, secret) {
  if (!token || !secret || !token.includes('.')) return null;
  const [bodyB64, sigHex] = token.split('.');
  if (!bodyB64 || !sigHex) return null;
  const expectedHex = await hmacSha256Hex(secret, bodyB64);
  if (!timingSafeEqualHex(expectedHex, sigHex)) return null;
  const padded = bodyB64.replace(/-/g, '+').replace(/_/g, '/');
  const jsonText = atob(padded);
  const data = JSON.parse(jsonText);
  if (!data || typeof data.exp !== 'number' || Date.now() > data.exp) return null;
  if (!data.fileKey || !data.email) return null;
  return data;
}

async function sendDeliveryEmail(env, { to, appName, fileKey, downloadUrl }) {
  if (!env.RESEND_API_KEY || !to) return { sent: false, reason: 'missing_key_or_recipient' };
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: 'ConvRank Delivery <delivery@convrank.com>',
      to: [to],
      subject: `Your ConvRank Download: ${appName || fileKey}`,
      html: `<p>Thanks for your purchase from <strong>ConvRank</strong>.</p><p>Download <code>${escapeHtml(fileKey)}</code> using your 24-hour link:</p><p><a href="${escapeHtml(downloadUrl)}">${escapeHtml(downloadUrl)}</a></p>`
    })
  });
  return { sent: res.ok, status: res.status };
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function fulfillOrder(orderRecord, env, ctx) {
  const { eventId, provider, email, fileKey, appName, amount, currency, baseUrl } = orderRecord;

  if (env.WEBHOOK_KV) {
    const existing = await env.WEBHOOK_KV.get(`evt:${eventId}`);
    if (existing) {
      return jsonOk({ ok: true, deduplicated: true, eventId });
    }
    await env.WEBHOOK_KV.put(
      `evt:${eventId}`,
      JSON.stringify({ provider, email, fileKey, amount, currency, processedAt: new Date().toISOString() }),
      { expirationTtl: 60 * 60 * 24 * 30 }
    );
  }

  let downloadUrl = null;
  if (fileKey && env.DOWNLOAD_SIGNING_SECRET && email) {
    const token = await signDownloadToken(
      { fileKey, email, exp: Date.now() + 1000 * 60 * 60 * 24 },
      env.DOWNLOAD_SIGNING_SECRET
    );
    downloadUrl = `${baseUrl}/download?token=${encodeURIComponent(token)}`;
    if (env.WEBHOOK_KV) {
      await env.WEBHOOK_KV.put(
        `dl:${token.slice(0, 32)}`,
        JSON.stringify({ fileKey, email, createdAt: new Date().toISOString() }),
        { expirationTtl: 60 * 60 * 24 }
      );
    }
    if (ctx && typeof ctx.waitUntil === 'function') {
      ctx.waitUntil(sendDeliveryEmail(env, { to: email, appName, fileKey, downloadUrl }));
    } else {
      await sendDeliveryEmail(env, { to: email, appName, fileKey, downloadUrl });
    }
  }

  return jsonOk({ ok: true, eventId, provider, fileKey, downloadUrl });
}

async function handlePayMongoWebhook(request, env, ctx) {
  const rawBody = await request.text();
  const sigHeader = request.headers.get('Paymongo-Signature') || request.headers.get('paymongo-signature') || '';
  const valid = await verifyPayMongoSignature(rawBody, sigHeader, env.PAYMONGO_WEBHOOK_SECRET);
  if (!valid) return jsonErr('Invalid PayMongo signature', 401);

  const body = JSON.parse(rawBody);
  const data = body.data || {};
  const attrs = data.attributes || {};
  const eventId = data.id || attrs.id || `pm_${Date.now()}`;
  const eventType = attrs.type || body.type || 'payment.paid';

  if (!eventType.includes('paid') && !eventType.includes('succeeded')) {
    return jsonOk({ ok: true, ignored: true, eventType });
  }

  const innerAttrs = (attrs.data && attrs.data.attributes) || attrs;
  const meta = innerAttrs.metadata || attrs.metadata || {};
  const billing = innerAttrs.billing || {};
  const email = billing.email || meta.email || meta.customer_email || '';
  const fileKey = sanitizeFileKey(meta.file_key || meta.fileKey || meta.product_file || '');
  const appName = meta.app_name || meta.product_name || fileKey || 'ConvRank Standalone App';
  const amount = innerAttrs.amount || 0;
  const currency = innerAttrs.currency || 'PHP';

  const origin = new URL(request.url).origin;
  return await fulfillOrder(
    { eventId, provider: 'paymongo', email, fileKey, appName, amount, currency, baseUrl: origin },
    env,
    ctx
  );
}

async function handlePaddleWebhook(request, env, ctx) {
  const rawBody = await request.text();
  const sigHeader = request.headers.get('Paddle-Signature') || request.headers.get('paddle-signature') || '';
  const valid = await verifyPaddleSignature(rawBody, sigHeader, env.PADDLE_WEBHOOK_SECRET);
  if (!valid) return jsonErr('Invalid Paddle signature', 401);

  const body = JSON.parse(rawBody);
  const eventId = body.event_id || body.notification_id || `pd_${Date.now()}`;
  const eventType = body.event_type || '';

  if (eventType && !eventType.includes('completed') && !eventType.includes('paid')) {
    return jsonOk({ ok: true, ignored: true, eventType });
  }

  const payload = body.data || {};
  const customData = payload.custom_data || {};
  const customer = payload.customer || {};
  const email = customer.email || customData.email || '';
  const fileKey = sanitizeFileKey(customData.file_key || customData.fileKey || '');
  const appName = customData.app_name || fileKey || 'ConvRank Standalone App';
  const amount = (payload.details && payload.details.totals && payload.details.totals.total) || 0;
  const currency = payload.currency_code || 'USD';

  const origin = new URL(request.url).origin;
  return await fulfillOrder(
    { eventId, provider: 'paddle', email, fileKey, appName, amount, currency, baseUrl: origin },
    env,
    ctx
  );
}

async function handleDownload(searchParams, env) {
  const token = searchParams.get('token') || '';
  const claims = await verifyDownloadToken(token, env.DOWNLOAD_SIGNING_SECRET);
  if (!claims) {
    return jsonErr('Invalid or expired download token', 403);
  }

  if (!env.PAID_APPS_BUCKET) {
    return jsonErr('Storage bucket not configured', 500);
  }

  const objectKey = sanitizeFileKey(claims.fileKey);
  if (!objectKey) return jsonErr('Invalid file key', 400);

  const obj = await env.PAID_APPS_BUCKET.get(objectKey);
  if (!obj) return jsonErr('File not found in bucket', 404);

  const filename = objectKey.split('/').pop() || 'download.html';
  const headers = new Headers();
  obj.writeHttpMetadata(headers);
  headers.set('Content-Disposition', `attachment; filename="${filename.replace(/"/g, '')}"`);
  headers.set('Cache-Control', 'private, no-store, max-age=0');

  return new Response(obj.body, { status: 200, headers });
}
import fs from 'node:fs';
import path from 'node:path';

function loadDotenv() {
  const envPath = path.resolve(process.cwd(), '.env');
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf-8').split('\n');
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const idx = trimmed.indexOf('=');
      if (idx !== -1) {
        const key = trimmed.slice(0, idx).trim();
        const val = trimmed.slice(idx + 1).trim();
        if (!process.env[key]) {
          process.env[key] = val;
        }
      }
    }
  }
}

export function devApiPlugin() {
  loadDotenv();
  return {
    name: 'bhavna-dev-api-middleware',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url) return next();

        // 0. Quotation Lead API: /api/quote
        const parsedUrl = req.url.split('?')[0];
        if (parsedUrl === '/api/quote' && req.method === 'POST') {
          try {
            const chunks = [];
            for await (const chunk of req) {
              chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
            }
            const bodyBuffer = Buffer.concat(chunks);
            const payload = JSON.parse(bodyBuffer.toString('utf-8') || '{}');

            // Honeypot check
            if (payload.website) {
              res.statusCode = 200;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ ok: true }));
              return;
            }

            const allowedTypes = new Set(['1 BHK', '2 BHK', '3 BHK', '3 BHK+']);
            const name = String(payload.name || '').trim();
            const email = String(payload.email || '').trim();
            const location = String(payload.location || '').trim();
            const propertyType = String(payload.propertyType || payload.bhk || '').trim();

            if (!name || name.length < 2 || name.length > 80) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: 'Please enter your full name.' }));
              return;
            }
            if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 160) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: 'Please enter a valid email address.' }));
              return;
            }
            if (!location || location.length < 2 || location.length > 120) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: 'Please enter your city or location.' }));
              return;
            }
            if (!allowedTypes.has(propertyType)) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: 'Please select a valid property type.' }));
              return;
            }

            const submittedAt = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
            const escapeStr = (s) => String(s).replace(/[&<>'"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[c] || c);

            const html = `
              <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #FCF9EA; border: 1px solid #E3DCC4; padding: 32px; border-radius: 2px; color: #2B2A26;">
                <div style="border-bottom: 2px solid #DB9558; padding-bottom: 16px; margin-bottom: 24px;">
                  <span style="font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: #8A5420; font-weight: bold; display: block; margin-bottom: 4px;">Bhavna Space — Free Quotation Request</span>
                  <h2 style="font-size: 24px; margin: 0; color: #2B2A26; font-weight: 500;">New Free Quotation Lead</h2>
                </div>
                <table style="width: 100%; border-collapse: collapse; margin: 20px 0; background: #FFFFFF; border: 1px solid #E3DCC4;">
                  <tbody>
                    <tr style="border-bottom: 1px solid #E3DCC4;">
                      <td style="padding: 12px 16px; font-weight: bold; width: 150px; background: #F8F5E4;">Name</td>
                      <td style="padding: 12px 16px;">${escapeStr(name)}</td>
                    </tr>
                    <tr style="border-bottom: 1px solid #E3DCC4;">
                      <td style="padding: 12px 16px; font-weight: bold; background: #F8F5E4;">Email</td>
                      <td style="padding: 12px 16px;"><a href="mailto:${escapeStr(email)}">${escapeStr(email)}</a></td>
                    </tr>
                    <tr style="border-bottom: 1px solid #E3DCC4;">
                      <td style="padding: 12px 16px; font-weight: bold; background: #F8F5E4;">Location</td>
                      <td style="padding: 12px 16px;">${escapeStr(location)}</td>
                    </tr>
                    <tr style="border-bottom: 1px solid #E3DCC4;">
                      <td style="padding: 12px 16px; font-weight: bold; background: #F8F5E4;">Property Type</td>
                      <td style="padding: 12px 16px; font-weight: bold; color: #8A5420;">${escapeStr(propertyType)}</td>
                    </tr>
                    <tr>
                      <td style="padding: 12px 16px; font-weight: bold; background: #F8F5E4;">Received At</td>
                      <td style="padding: 12px 16px; color: #5E5B52; font-size: 13px;">${escapeStr(submittedAt)} IST</td>
                    </tr>
                  </tbody>
                </table>
                <p style="font-size: 12px; color: #5E5B52; margin-top: 24px; text-align: center;">
                  Sent automatically from bhavnaspace.com quotation system (dev)
                </p>
              </div>
            `;

            const recipients = [
              process.env.ADMIN_EMAIL,
              ...(process.env.QUOTE_NOTIFY_EMAIL || '')
                .split(',')
                .map((e) => e.trim())
                .filter(Boolean),
            ].filter(Boolean);
            const resendApiKey = process.env.RESEND_API_KEY;
            const fromEmail = process.env.CONTACT_FROM_EMAIL || 'Bhavna Space <connect@bhavnaspace.com>';

            if (resendApiKey && recipients.length) {
              const resendRes = await fetch('https://api.resend.com/emails', {
                method: 'POST',
                headers: {
                  Authorization: `Bearer ${resendApiKey}`,
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  from: fromEmail,
                  to: recipients,
                  reply_to: email,
                  subject: `Free Quotation Request: ${propertyType} in ${location} — ${name}`,
                  html,
                }),
              });

              if (!resendRes.ok) {
                const errText = await resendRes.text();
                console.warn('[Dev Resend API Error]', errText);
                res.statusCode = 502;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ error: 'Could not send quotation email right now.' }));
                return;
              }
              console.log('[Dev Resend Success] Quotation email sent to', recipients);
            } else {
              // Dev fallback: accept without email so UI can be tested
              console.log('[Dev Lead - email not configured]', { name, email, location, propertyType, recipients });
            }

            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: true, message: 'Quotation request submitted successfully.' }));
            return;
          } catch (err) {
            console.error('[Dev API Quote Error]', err);
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Server error processing quotation.', details: String(err) }));
            return;
          }
        }

        // 1. API Handlers: /api/admin/*
        if (req.url.startsWith('/api/admin/')) {
          try {
            const { handleAdminApi } = await server.ssrLoadModule('/src/server/admin-api.ts');

            const host = req.headers.host || 'localhost:4321';
            const fullUrl = `http://${host}${req.url}`;

            const chunks = [];
            for await (const chunk of req) {
              chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
            }
            const bodyBuffer = Buffer.concat(chunks);

            const webHeaders = new Headers();
            for (const [key, val] of Object.entries(req.headers)) {
              if (val !== undefined) {
                if (Array.isArray(val)) {
                  val.forEach((v) => webHeaders.append(key, v));
                } else {
                  webHeaders.set(key, val);
                }
              }
            }

            const webRequest = new Request(fullUrl, {
              method: req.method,
              headers: webHeaders,
              body: bodyBuffer.length > 0 ? bodyBuffer : undefined,
              duplex: 'half',
            });

            const env = {
              RESEND_API_KEY: process.env.RESEND_API_KEY,
              CONTACT_FROM_EMAIL: process.env.CONTACT_FROM_EMAIL,
              ADMIN_EMAIL: process.env.ADMIN_EMAIL,
              ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
              ADMIN_SESSION_SECRET: process.env.ADMIN_SESSION_SECRET,
              ADMIN_ROUTE_OVERRIDE: process.env.ADMIN_ROUTE_OVERRIDE,
            };

            const webResponse = await handleAdminApi(webRequest, env);
            if (!webResponse) {
              return next();
            }

            res.statusCode = webResponse.status;
            webResponse.headers.forEach((value, header) => {
              res.setHeader(header, value);
            });

            const responseText = await webResponse.text();
            res.end(responseText);
            return;
          } catch (err) {
            console.error('[Dev API Middleware Error]', err);
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Internal dev server error', details: String(err) }));
            return;
          }
        }

        // 2. Dynamic admin link: domain/ddmmyyyy/login and domain/ddmmyyyy/
        const dynamicAdminMatch = req.url.match(/^\/(\d{8})(\/login|\/)?(\?.*)?$/);
        if (dynamicAdminMatch) {
          const dateSlug = dynamicAdminMatch[1];
          const subPath = dynamicAdminMatch[2] || '';
          const query = dynamicAdminMatch[3] || '';

          try {
            const { isValidAdminDateSlug } = await server.ssrLoadModule('/src/server/admin-path.ts');
            if (!isValidAdminDateSlug(dateSlug, new Date(), process.env.ADMIN_ROUTE_OVERRIDE)) {
              res.statusCode = 404;
              res.setHeader('Content-Type', 'text/html; charset=utf-8');
              res.end('<h1>404 Not Found</h1>');
              return;
            }

            // Mark request as authorized internal rewrite
            req.headers['x-admin-authorized-rewrite'] = 'true';
            if (subPath.startsWith('/login')) {
              req.url = `/admin/login/${query}`;
            } else {
              req.url = `/admin/${query}`;
            }
            return next();
          } catch (err) {
            console.error('[Dev Date Routing Error]', err);
          }
        }

        // 3. Block direct public access to /admin or /admin/* without dynamic date slug
        if (
          (req.url === '/admin' || req.url.startsWith('/admin/') || req.url.startsWith('/admin?')) &&
          req.headers['x-admin-authorized-rewrite'] !== 'true'
        ) {
          res.statusCode = 404;
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end('<h1>404 Not Found</h1>');
          return;
        }

        return next();
      });
    },
  };
}

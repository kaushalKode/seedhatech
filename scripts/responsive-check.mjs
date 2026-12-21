// Local browser audit. Creates temporary tagged fixtures and removes them on exit.
import { spawn } from 'node:child_process';
import { mkdir, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
require('@next/env').loadEnvConfig(process.cwd(), true);
const { PrismaClient } = require('@prisma/client');
const { SignJWT } = await import('jose');
const db = new PrismaClient();
const base = 'http://localhost:3000';
const tag = `responsive-audit-${Date.now()}`;
const out = path.resolve('artifacts/responsive');
await mkdir(out, { recursive: true });
const profile = await mkdtemp(path.join(tmpdir(), 'seedhatech-browser-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--remote-debugging-port=9337', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--disable-background-networking', 'about:blank'], { windowsHide: true, stdio: 'ignore' });
let ws, session, sequence = 0;
const pending = new Map();
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const command = (method, params = {}, browser = false) => new Promise((resolve, reject) => {
  const id = ++sequence;
  const timeout = setTimeout(() => { pending.delete(id); reject(new Error(`Timeout: ${method}`)); }, 60000);
  pending.set(id, { resolve, reject, timeout });
  ws.send(JSON.stringify({ id, method, params, ...(!browser && session ? { sessionId: session } : {}) }));
});
const evaluate = async expression => {
  const result = await command('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
  return result.result.value;
};
const results = [];
const issues = [];
try {
  let version;
  for (let n = 0; n < 10; n++) { try { version = await (await fetch('http://127.0.0.1:9337/json/version', { signal: AbortSignal.timeout(1000) })).json(); break; } catch { await pause(200); } }
  if (!version) throw new Error('Headless Chrome did not start');
  ws = new WebSocket(version.webSocketDebuggerUrl);
  await new Promise(resolve => ws.addEventListener('open', resolve, { once: true }));
  ws.addEventListener('message', ({ data }) => { const message = JSON.parse(data); const item = pending.get(message.id); if (!item) return; clearTimeout(item.timeout); pending.delete(message.id); message.error ? item.reject(new Error(message.error.message)) : item.resolve(message.result); });
  const target = await command('Target.createTarget', { url: 'about:blank' }, true);
  session = (await command('Target.attachToTarget', { targetId: target.targetId, flatten: true }, true)).sessionId;
  await command('Page.enable');
  await command('Network.enable');
  const users = {};
  for (const role of ['admin', 'vendor', 'staff']) users[role] = await db.user.create({ data: { id: `${tag}-${role}`, name: `Responsive check ${role}`, email: `${tag}-${role}@example.invalid`, passwordHash: 'no-login-audit-fixture', role, businessName: 'Mobile Layout Review' } });
  await db.category.create({ data: { id: tag, name: 'Responsive audit devices', slug: tag } });
  await db.brand.create({ data: { id: tag, name: 'Audit brand', slug: tag } });
  await db.vendorProduct.create({ data: { id: tag, vendorId: users.vendor.id, categoryId: tag, brandId: tag, expectedPrice: 34999, status: 'submitted', images: ['/assets/transparent_logo.png'], dynamicValues: { storage: '256 GB', notes: 'Long specification content to check wrapping on small screens.' } } });
  await db.product.create({ data: { id: tag, vendorProductId: tag, vendorId: users.vendor.id, categoryId: tag, brandId: tag, name: 'Inspected smartphone with extended model name and storage', slug: tag, sellingPrice: 49999, expectedPrice: 34999, condition: 'good', images: ['/assets/transparent_logo.png'], dynamicValues: { storage: '256 GB' } } });
  await db.order.create({ data: { id: tag, buyerName: 'Responsive layout check', buyerEmail: 'long.customer.address.for.layout@example.invalid', buyerPhone: '+91 98765 43210', buyerAddress: 'Long street address, building and delivery instructions, Delhi NCR', totalAmount: 49999, items: { create: [{ productId: tag, price: 49999, quantity: 1 }] } } });
  await db.task.create({ data: { id: tag, title: 'Review inspected smartphone inventory and write a clear action report', description: 'Check long task descriptions, status controls and report submission at every mobile width.', createdById: users.admin.id, assignedToId: users.staff.id } });
  const tokens = {};
  for (const [role, user] of Object.entries(users)) tokens[role] = await new SignJWT({ id: user.id, name: user.name, email: user.email, role }).setProtectedHeader({ alg: 'HS256' }).setIssuedAt().setExpirationTime('1h').sign(new TextEncoder().encode(process.env.JWT_SECRET || 'fallback-secret-for-jwt-signing-12345'));
  const routes = ['/', '/about', '/contact', '/products', `/products/${tag}`, '/auth/login', '/auth/register', '/admin', '/admin/pim', '/admin/vendor-submissions', '/admin/products', '/admin/orders', '/admin/cms', '/admin/users', '/admin/tasks', '/admin/settings', '/vendor', '/vendor/submit', '/vendor/submissions', '/vendor/profile', '/staff', '/responsive-audit-not-found'];
  const widths = (process.env.AUDIT_WIDTHS || '320,390,768,1024,1440').split(',').map(Number);
  for (const width of widths) {
    await command('Emulation.setDeviceMetricsOverride', { width, height: 844, deviceScaleFactor: 1, mobile: false });
    for (const route of routes) {
      const role = route.startsWith('/admin') ? 'admin' : route.startsWith('/vendor') ? 'vendor' : route.startsWith('/staff') ? 'staff' : null;
      await command('Network.clearBrowserCookies');
      if (role) await command('Network.setCookie', { name: 'token', value: tokens[role], url: base, httpOnly: true });
      await command('Page.navigate', { url: base + route });
      for (let n = 0; n < 120; n++) { await pause(200); if (await evaluate(`location.pathname === ${JSON.stringify(route)} && document.readyState === 'complete'`)) break; }
      await pause(400);
      const snapshot = await evaluate(`(() => {
        const outside = [...document.querySelectorAll('body *')].filter(el => {
          if (el.closest('nextjs-portal')) return false;
          const r = el.getBoundingClientRect(), s = getComputedStyle(el);
          if (!r.width || !r.height || r.right <= 0 || s.visibility === 'hidden' || s.display === 'none' || s.position === 'fixed' && r.left < 0) return false;
          if (r.left >= -1 && r.right <= innerWidth + 1) return false;
          for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) if (['hidden','auto','scroll','clip'].includes(getComputedStyle(p).overflowX)) return false;
          return true;
        }).map(el => ({ tag: el.tagName, classes: typeof el.className === 'string' ? el.className : '', text: el.textContent?.trim().slice(0, 70) })).slice(0, 12);
        return { url: location.pathname, width: innerWidth, documentWidth: document.documentElement.scrollWidth, outside, error: /Application error:|PrismaClientValidationError|Internal Server Error/.test(document.body.innerText) };
      })()`);
      const row = { route: route.replace(tag, 'audit-product'), width, ...snapshot };
      results.push(row);
      if (snapshot.outside.length || snapshot.error || snapshot.url !== route) { issues.push(row); console.log('ISSUE', width, row.route, JSON.stringify(snapshot.outside), snapshot.error); }
      if (width === 390 && ['/', '/admin/orders', '/admin/cms', '/staff', '/products', `/products/${tag}`].includes(route)) {
        const shot = await command('Page.captureScreenshot', { format: 'png' });
        await writeFile(path.join(out, `${route.replace(tag, 'audit-product').replaceAll('/', '_') || 'home'}-${width}.png`), Buffer.from(shot.data, 'base64'));
      }
    }
    console.log(`Completed ${routes.length} routes at ${width}px`);
  }
  await writeFile(path.join(out, 'results.json'), JSON.stringify({ results, issues }, null, 2));
  console.log(`Audit complete: ${results.length} route/viewport checks, ${issues.length} with issues.`);
} finally {
  await db.task.deleteMany({ where: { id: tag } });
  await db.order.deleteMany({ where: { id: tag } });
  await db.product.deleteMany({ where: { id: tag } });
  await db.vendorProduct.deleteMany({ where: { id: tag } });
  await db.brand.deleteMany({ where: { id: tag } });
  await db.category.deleteMany({ where: { id: tag } });
  await db.user.deleteMany({ where: { id: { startsWith: tag } } });
  await db.$disconnect();
  if (ws?.readyState === 1) { await command('Browser.close', {}, true).catch(() => {}); ws.close(); }
  chrome.kill();
  // Only the temporary browser profile created above is removed.
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }).catch(() => {});
}

import assert from 'node:assert/strict';
import type { AddressInfo } from 'net';
import test from 'node:test';
import { createExpressApp } from '../server/app.js';
import {
  SupabaseBucketBlobStorage,
  SupabaseKvDataRepository,
} from '../server/storage/cloudAdapters.js';
import type { MultiTenantStoreData } from '../types/saas.js';

function createMockSupabaseFetch() {
  let kvRow: MultiTenantStoreData | null = null;
  const uploadedObjects = new Map<string, { contentType: string; size: number }>();
  let forceFail = false;

  const mockFetch = (async (input: string | URL | Request, init?: RequestInit) => {
    if (forceFail) {
      return new Response('Upstream error', { status: 500 });
    }
    const url = String(input);
    const method = (init?.method || 'GET').toUpperCase();

    if (url.includes('/rest/v1/')) {
      if (method === 'GET') {
        return new Response(JSON.stringify(kvRow ? [{ value: kvRow }] : []), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      if (method === 'POST') {
        const parsed = JSON.parse(String(init?.body || '{}')) as { value?: MultiTenantStoreData };
        kvRow = parsed.value ?? null;
        return new Response(JSON.stringify([{ ok: true }]), {
          status: 201,
          headers: { 'Content-Type': 'application/json' },
        });
      }
    }

    if (url.includes('/storage/v1/object/') && method === 'POST') {
      const headers = (init?.headers || {}) as Record<string, string>;
      const body = init?.body as Uint8Array | undefined;
      uploadedObjects.set(url, {
        contentType: headers['Content-Type'] || 'application/octet-stream',
        size: body ? body.byteLength : 0,
      });
      return new Response(JSON.stringify({ Key: url }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response('Not Found', { status: 404 });
  }) as typeof fetch;

  return {
    mockFetch,
    getKvRow: () => kvRow,
    uploadedObjects,
    setForceFail: (v: boolean) => {
      forceFail = v;
    },
  };
}

test('Vercel/Supabase cloud mode auto-seeds christmas-2026 & Super Admin idempotently, sets Secure cookies behind HTTPS proxy, and uploads to Supabase Storage', async () => {
  const prevEmail = process.env.SUPER_ADMIN_EMAIL;
  const prevPass = process.env.SUPER_ADMIN_PASSWORD;
  const prevVercel = process.env.VERCEL;
  process.env.SUPER_ADMIN_EMAIL = 'superadmin@vercel.test';
  process.env.SUPER_ADMIN_PASSWORD = 'TestAdminPass123!';
  process.env.VERCEL = '1';

  const mock = createMockSupabaseFetch();
  const repository = new SupabaseKvDataRepository(
    'https://demo-project.supabase.co',
    'service-role-test-key',
    'saas_kv_store',
    mock.mockFetch
  );
  const blobStorage = new SupabaseBucketBlobStorage(
    'https://demo-project.supabase.co',
    'service-role-test-key',
    'undangan-uploads',
    mock.mockFetch
  );

  // Cold start #1
  const app1 = createExpressApp({ repository, blobStorage });
  const server1 = app1.listen(0);
  const port1 = (server1.address() as AddressInfo).port;
  const base1 = `http://127.0.0.1:${port1}`;

  try {
    // 1. /api/health confirms cloud persistence & seeded christmas-2026
    const healthRes = await fetch(`${base1}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = (await healthRes.json()) as {
      ok: boolean;
      runtime: string;
      storageDriver: string;
      blobDriver: string;
      cloudPersistent: boolean;
      hasDefaultChristmas: boolean;
    };
    assert.equal(health.ok, true);
    assert.equal(health.runtime, 'vercel-serverless');
    assert.equal(health.storageDriver, 'supabase-rest');
    assert.equal(health.blobDriver, 'supabase-storage');
    assert.equal(health.cloudPersistent, true);
    assert.equal(health.hasDefaultChristmas, true);

    // 2. Public /api/u/christmas-2026 resolves from seeded Supabase store with default hero notice
    const xmasRes = await fetch(`${base1}/api/u/christmas-2026`);
    assert.equal(xmasRes.status, 200);
    const xmas = (await xmasRes.json()) as {
      slug: string;
      id: string;
      event: { showHeroNotice?: boolean; heroNoticeText?: string };
    };
    assert.equal(xmas.slug, 'christmas-2026');
    assert.equal(xmas.event.showHeroNotice, true);
    assert.ok(xmas.event.heroNoticeText?.includes('✨ Doorprize Menarik!'));
    assert.ok(xmas.event.heroNoticeText?.includes('🎁 Tukar Kado'));

    // 3. Login as Super Admin behind simulated Vercel HTTPS proxy (X-Forwarded-Proto: https)
    const loginRes = await fetch(`${base1}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Forwarded-Proto': 'https',
        Host: 'undangan-saas.vercel.app',
      },
      body: JSON.stringify({
        email: 'superadmin@vercel.test',
        password: 'TestAdminPass123!',
      }),
    });
    assert.equal(loginRes.status, 200);
    const setCookie = loginRes.headers.get('set-cookie') || '';
    assert.ok(setCookie.includes('HttpOnly'), `Expected HttpOnly cookie, got: ${setCookie}`);
    assert.ok(setCookie.includes('SameSite=Lax'), `Expected SameSite=Lax cookie, got: ${setCookie}`);
    assert.ok(setCookie.includes('Secure'), `Expected Secure cookie behind Vercel HTTPS proxy, got: ${setCookie}`);

    const loginData = (await loginRes.json()) as { user: { role: string }; token: string };
    assert.equal(loginData.user.role, 'super_admin');

    // 4. Upload PNG image routes to Supabase Storage bucket (no local filesystem writes)
    const tinyPng = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
      'base64'
    );
    const uploadRes = await fetch(`${base1}/api/invitations/${xmas.id}/upload/image`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${loginData.token}`,
        'Content-Type': 'image/png',
        'x-file-name': 'logo.png',
      },
      body: tinyPng,
    });
    assert.equal(uploadRes.status, 201);
    const uploadJson = (await uploadRes.json()) as { ok: boolean; url: string };
    assert.equal(uploadJson.ok, true);
    assert.ok(
      uploadJson.url.startsWith(
        'https://demo-project.supabase.co/storage/v1/object/public/undangan-uploads/'
      )
    );
    assert.equal(mock.uploadedObjects.size, 1);

    // 4b. Super Admin updates hero notice via PUT and change persists in Supabase KV store
    const updateNoticeRes = await fetch(`${base1}/api/invitations/${xmas.id}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${loginData.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        showHeroNotice: true,
        heroNoticeText: '✨ Info Update\n- Poin 1\n- Poin 2',
      }),
    });
    assert.equal(updateNoticeRes.status, 200);
    const refreshedXmasRes = await fetch(`${base1}/api/u/christmas-2026`);
    const refreshedXmas = (await refreshedXmasRes.json()) as {
      event: { showHeroNotice?: boolean; heroNoticeText?: string };
    };
    assert.equal(refreshedXmas.event.showHeroNotice, true);
    assert.equal(refreshedXmas.event.heroNoticeText, '✨ Info Update\n- Poin 1\n- Poin 2');

    // 5. Simulated cold start #2 against same Supabase row is idempotent (no duplicate Super Admin or christmas-2026)
    const app2 = createExpressApp({ repository, blobStorage });
    const server2 = app2.listen(0);
    const port2 = (server2.address() as AddressInfo).port;
    try {
      const h2 = await fetch(`http://127.0.0.1:${port2}/api/health`);
      assert.equal(h2.status, 200);
      const store = mock.getKvRow();
      assert.ok(store);
      assert.equal(store.users.filter((u) => u.email === 'superadmin@vercel.test').length, 1);
      assert.equal(store.invitations.filter((i) => i.slug === 'christmas-2026').length, 1);
    } finally {
      server2.close();
    }

    // 6. Upstream Supabase failure returns clean JSON error (no unhandled rejection crash / no raw HTML)
    mock.setForceFail(true);
    const errRes = await fetch(`${base1}/api/platform`);
    assert.equal(errRes.status, 500);
    const errJson = (await errRes.json()) as { ok: boolean; error: string };
    assert.equal(errJson.ok, false);
    assert.ok(errJson.error.length > 0);
  } finally {
    server1.close();
    if (prevEmail === undefined) delete process.env.SUPER_ADMIN_EMAIL;
    else process.env.SUPER_ADMIN_EMAIL = prevEmail;
    if (prevPass === undefined) delete process.env.SUPER_ADMIN_PASSWORD;
    else process.env.SUPER_ADMIN_PASSWORD = prevPass;
    if (prevVercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = prevVercel;
  }
});

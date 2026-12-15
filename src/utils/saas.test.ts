import assert from 'node:assert/strict';
import fs from 'fs';
import os from 'os';
import path from 'path';
import type { AddressInfo } from 'net';
import test from 'node:test';
import {
  applyCopywritingToEvent,
  createFreshInvitationEvent,
  generateCopywritingPreset,
} from '../data/contentPresets';
import { createExpressApp } from '../server/app';
import {
  ensureConfiguredSuperAdmin,
  hashPassword,
  signSessionToken,
  validateInvitationSlug,
  verifyPassword,
  verifySessionToken,
} from '../server/auth';
import { LocalDiskBlobStorage } from '../server/storage/localBlobStorage';
import { LocalFileDataRepository } from '../server/storage/localFileRepository';
import { buildPersonalizedInviteUrl } from './invitation';

test('auth utilities hash/verify passwords, sign session tokens, and validate invitation slugs', () => {
  const { salt, hash } = hashPassword('SecretPass123!');
  assert.equal(verifyPassword('SecretPass123!', salt, hash), true);
  assert.equal(verifyPassword('WrongPass', salt, hash), false);

  const token = signSessionToken({ id: 'usr-1', role: 'super_admin' });
  const verified = verifySessionToken(token);
  assert.ok(verified);
  assert.equal(verified?.uid, 'usr-1');
  assert.equal(verified?.role, 'super_admin');
  assert.equal(verifySessionToken(`${token}tampered`), null);

  assert.deepEqual(validateInvitationSlug('Pernikahan-Budi-Ani'), {
    ok: true,
    slug: 'pernikahan-budi-ani',
  });
  assert.equal(validateInvitationSlug('admin').ok, false);
  assert.equal(validateInvitationSlug('super-admin').ok, false);
  assert.equal(validateInvitationSlug('ab').ok, false);

  assert.equal(
    buildPersonalizedInviteUrl('https://undangan.id', 'Budi', 'Keluarga', 'pernikahan-budi-ani'),
    'https://undangan.id/u/pernikahan-budi-ani?to=Budi&dept=Keluarga'
  );
});

test('auto-generate copywriting adapts to event category and cultural theme with zero Christmas text leakage', () => {
  const jawaWedding = createFreshInvitationEvent('wedding', 'jawa_klasik_gebyok', 'Keluarga Budi');
  assert.equal(jawaWedding.eventCategory, 'wedding');
  assert.equal(jawaWedding.theme.presetId, 'jawa_klasik_gebyok');
  assert.ok(jawaWedding.greetingHeading.toLowerCase().includes('rahayu'));
  assert.ok(!jawaWedding.greetingBody.toLowerCase().includes('natal'));
  assert.ok(!jawaWedding.eventTitle.toLowerCase().includes('christmas'));
  assert.equal(jawaWedding.weddingProfile?.ceremonyTitle, 'Akad Nikah & Panggih');

  const baliWedding = generateCopywritingPreset('wedding', 'bali_dewata_prada');
  assert.ok(baliWedding.greetingHeading.includes('Om Swastyastu'));
  assert.ok(baliWedding.ceremonyTitle.includes('Pawiwahan'));

  const batakWedding = generateCopywritingPreset('wedding', 'batak_ulos_gorga');
  assert.ok(batakWedding.greetingHeading.includes('Horas'));

  const kidsBirthday = createFreshInvitationEvent('birthday', 'kids_story_safari', 'Keluarga Rania');
  assert.equal(kidsBirthday.eventCategory, 'birthday');
  assert.ok(!kidsBirthday.greetingBody.toLowerCase().includes('natal'));

  const updatedToSunda = applyCopywritingToEvent(jawaWedding, 'wedding', 'sunda_asri_priangan');
  assert.ok(updatedToSunda.greetingHeading.includes('Sampurasun'));
});

test('multi-tenant API enforces role separation, customer ownership isolation, and per-slug RSVP isolation', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ud-saas-test-'));
  const prevSuperAdmin = process.env.SUPER_ADMIN_EMAIL;
  process.env.SUPER_ADMIN_EMAIL = 'owner@saas.test';

  const repository = new LocalFileDataRepository(tmpDir);
  const blobStorage = new LocalDiskBlobStorage(path.join(tmpDir, 'uploads'));
  const app = createExpressApp({ repository, blobStorage });

  const server = app.listen(0);
  const port = (server.address() as AddressInfo).port;
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // 1. Register Super Admin
    const regAdmin = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Platform Owner',
        email: 'owner@saas.test',
        password: 'SuperPassword123!',
      }),
    });
    assert.equal(regAdmin.status, 201);
    const adminData = (await regAdmin.json()) as { user: { role: string }; token: string };
    assert.equal(adminData.user.role, 'super_admin');

    // 2. Register Customer A & Customer B
    const regA = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Budi Customer',
        email: 'budi@customer.test',
        password: 'CustomerPass123!',
      }),
    });
    assert.equal(regA.status, 201);
    const custA = (await regA.json()) as { user: { id: string; role: string }; token: string };
    assert.equal(custA.user.role, 'customer');

    const regB = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Ani Customer',
        email: 'ani@customer.test',
        password: 'CustomerPass123!',
      }),
    });
    assert.equal(regB.status, 201);
    const custB = (await regB.json()) as { user: { id: string; role: string }; token: string };

    // 3. Customer A creates isolated invitation /u/pernikahan-budi-ani
    const createRes = await fetch(`${baseUrl}/api/invitations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${custA.token}`,
      },
      body: JSON.stringify({
        slug: 'pernikahan-budi-ani',
        eventCategory: 'wedding',
        presetId: 'jawa_klasik_gebyok',
        eventTitle: 'Pernikahan Budi & Ani',
      }),
    });
    assert.equal(createRes.status, 201);
    const created = (await createRes.json()) as { invitation: { id: string; slug: string } };
    assert.equal(created.invitation.slug, 'pernikahan-budi-ani');

    // 4. Customer B cannot access or edit Customer A's invitation (IDOR blocked)
    const idorGet = await fetch(`${baseUrl}/api/invitations/${created.invitation.id}`, {
      headers: { Authorization: `Bearer ${custB.token}` },
    });
    assert.equal(idorGet.status, 403);

    const idorListB = await fetch(`${baseUrl}/api/invitations`, {
      headers: { Authorization: `Bearer ${custB.token}` },
    });
    const listBData = (await idorListB.json()) as { invitations: unknown[] };
    assert.equal(listBData.invitations.length, 0);

    // 5. Public RSVP posted to /u/pernikahan-budi-ani stays isolated from /u/christmas-2026
    const rsvpPost = await fetch(`${baseUrl}/api/u/pernikahan-budi-ani/rsvps`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Tamu Pernikahan',
        department: 'Keluarga',
        status: 'hadir',
        guestCount: 2,
        message: 'Selamat menempuh hidup baru!',
      }),
    });
    assert.equal(rsvpPost.status, 201);

    const weddingRsvps = (await (
      await fetch(`${baseUrl}/api/u/pernikahan-budi-ani/rsvps`)
    ).json()) as Array<{ name: string }>;
    assert.equal(weddingRsvps.length, 1);
    assert.equal(weddingRsvps[0].name, 'Tamu Pernikahan');

    const christmasRsvps = (await (
      await fetch(`${baseUrl}/api/u/christmas-2026/rsvps`)
    ).json()) as Array<{ name: string }>;
    assert.equal(
      christmasRsvps.some((r) => r.name === 'Tamu Pernikahan'),
      false
    );

    // 6. Customer cannot access /api/super-admin/overview (403)
    const custSuper = await fetch(`${baseUrl}/api/super-admin/overview`, {
      headers: { Authorization: `Bearer ${custA.token}` },
    });
    assert.equal(custSuper.status, 403);

    // 7. Super Admin suspends Customer B -> Customer B gets 403 on creating new invitation
    const suspendRes = await fetch(`${baseUrl}/api/super-admin/users/${custB.user.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminData.token}`,
      },
      body: JSON.stringify({ planStatus: 'suspended' }),
    });
    assert.equal(suspendRes.status, 200);

    const blockedCreate = await fetch(`${baseUrl}/api/invitations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${custB.token}`,
      },
      body: JSON.stringify({
        slug: 'acara-suspended',
        eventCategory: 'birthday',
        presetId: 'festive_confetti_balloons',
      }),
    });
    assert.equal(blockedCreate.status, 403);
  } finally {
    server.close();
    if (prevSuperAdmin === undefined) delete process.env.SUPER_ADMIN_EMAIL;
    else process.env.SUPER_ADMIN_EMAIL = prevSuperAdmin;
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('ensureConfiguredSuperAdmin seeds idempotently without duplicating accounts or wiping invitations', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ud-super-seed-'));
  const repository = new LocalFileDataRepository(tmpDir);

  try {
    const first = await ensureConfiguredSuperAdmin(repository, {
      email: 'seed-owner@example.test',
      password: 'seedpass1',
    });
    assert.ok(first);
    assert.equal(first?.role, 'super_admin');
    assert.equal(first?.planStatus, 'pro');

    // Second invocation must be idempotent (no duplicate user)
    const second = await ensureConfiguredSuperAdmin(repository, {
      email: 'seed-owner@example.test',
      password: 'seedpass1',
    });
    assert.equal(second?.id, first?.id);

    const users = await repository.listUsers();
    assert.equal(users.length, 1);
    assert.equal(verifyPassword('seedpass1', users[0].passwordSalt!, users[0].passwordHash!), true);

    // Default christmas-2026 invitation must remain intact
    const christmas = await repository.findInvitationBySlug('christmas-2026');
    assert.ok(christmas);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

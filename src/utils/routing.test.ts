import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveAppRoute } from './routing';

test('resolveAppRoute separates Platform Landing, Auth, Customer Workspace, Super Admin, Preview, and /u/:slug routes cleanly', () => {
  const landing = resolveAppRoute('/', '');
  assert.equal(landing.mode, 'dashboard');

  const customerDashboard = resolveAppRoute('/dashboard', '');
  assert.equal(customerDashboard.mode, 'admin');
  assert.equal(customerDashboard.invitationSlug, null);

  const adminWithSlug = resolveAppRoute('/admin/pernikahan-budi-ani', '?tab=theme');
  assert.equal(adminWithSlug.mode, 'admin');
  assert.equal(adminWithSlug.invitationSlug, 'pernikahan-budi-ani');
  assert.equal(adminWithSlug.adminInitialTab, 'theme');

  const superAdmin = resolveAppRoute('/super-admin', '');
  assert.equal(superAdmin.mode, 'super_admin');

  const loginRoute = resolveAppRoute('/login', '');
  assert.equal(loginRoute.mode, 'auth');
  assert.equal(loginRoute.authMode, 'login');

  const registerRoute = resolveAppRoute('/register', '');
  assert.equal(registerRoute.mode, 'auth');
  assert.equal(registerRoute.authMode, 'register');

  const tenantGuest = resolveAppRoute('/u/pernikahan-budi-ani', '?to=Sinta&dept=Keluarga');
  assert.equal(tenantGuest.mode, 'invitation');
  assert.equal(tenantGuest.invitationSlug, 'pernikahan-budi-ani');

  const guestWithParams = resolveAppRoute('/', '?to=Budi+Santoso&dept=Finance');
  assert.equal(guestWithParams.mode, 'invitation');

  const guestAutostart = resolveAppRoute('/', '?autostart=1');
  assert.equal(guestAutostart.mode, 'invitation');

  const guestDirectRoute = resolveAppRoute('/undangan', '');
  assert.equal(guestDirectRoute.mode, 'invitation');

  const previewDefault = resolveAppRoute('/preview', '');
  assert.equal(previewDefault.mode, 'preview');
  assert.equal(previewDefault.previewDevice, 'desktop');
  assert.equal(previewDefault.previewTemplateCategory, null);

  const previewSlugTheme = resolveAppRoute('/preview/christmas-2026', '?theme=jawa_klasik_gebyok&device=mobile');
  assert.equal(previewSlugTheme.mode, 'preview');
  assert.equal(previewSlugTheme.invitationSlug, 'christmas-2026');
  assert.equal(previewSlugTheme.previewThemePreset, 'jawa_klasik_gebyok');
  assert.equal(previewSlugTheme.previewDevice, 'mobile');

  const previewInvalidTheme = resolveAppRoute('/preview', '?theme=does_not_exist');
  assert.equal(previewInvalidTheme.mode, 'preview');
  assert.equal(previewInvalidTheme.previewThemePreset, null);
});

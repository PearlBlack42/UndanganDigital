import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, KeyRound, Mail, ShieldCheck, UserPlus } from 'lucide-react';
import type { PublicAuthConfig, PublicUser } from '../types/saas';

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (opts: {
            client_id: string;
            callback: (resp: { credential?: string }) => void;
          }) => void;
          renderButton: (el: HTMLElement, opts: Record<string, unknown>) => void;
        };
      };
    };
  }
}

interface AuthScreenProps {
  authConfig: PublicAuthConfig | null;
  initialMode?: 'login' | 'register';
  title?: string;
  subtitle?: string;
  onAuthenticated: (user: PublicUser, token: string) => void;
  onBackHome: () => void;
}

export function AuthScreen({
  authConfig,
  initialMode = 'login',
  title = 'Masuk ke Ruang Kerja Undangan',
  subtitle = 'Kelola proyek undangan digital Anda secara terpisah dengan tautan /u/:slug khusus.',
  onAuthenticated,
  onBackHome,
}: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const googleBtnRef = useRef<HTMLDivElement | null>(null);

  const googleEnabled = Boolean(authConfig?.googleEnabled && authConfig?.googleClientId);
  const allowPublicSignup = authConfig ? authConfig.allowPublicSignup : true;

  useEffect(() => {
    if (!googleEnabled || !authConfig?.googleClientId || !googleBtnRef.current) return;

    const handleCredential = async (resp: { credential?: string }) => {
      if (!resp.credential) return;
      setError(null);
      setLoading(true);
      try {
        const res = await fetch('/api/auth/google', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ credential: resp.credential }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Gagal login menggunakan Google.');
          return;
        }
        onAuthenticated(data.user as PublicUser, String(data.token || ''));
      } catch {
        setError('Gagal menghubungi server untuk verifikasi Google.');
      } finally {
        setLoading(false);
      }
    };

    const renderGoogleButton = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return;
      googleBtnRef.current.innerHTML = '';
      window.google.accounts.id.initialize({
        client_id: authConfig.googleClientId,
        callback: (resp) => {
          void handleCredential(resp);
        },
      });
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        width: 340,
        text: mode === 'register' ? 'signup_with' : 'signin_with',
      });
    };

    if (window.google?.accounts?.id) {
      renderGoogleButton();
      return;
    }

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]'
    );
    if (existingScript) {
      existingScript.addEventListener('load', renderGoogleButton);
      return () => existingScript.removeEventListener('load', renderGoogleButton);
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = renderGoogleButton;
    document.head.appendChild(script);
  }, [googleEnabled, authConfig?.googleClientId, mode, onAuthenticated]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setError('Masukkan alamat email Anda.');
      return;
    }

    if (mode === 'register') {
      if (name.trim().length < 2) {
        setError('Nama lengkap minimal 2 karakter.');
        return;
      }
      if (password.length < 8) {
        setError('Password minimal 8 karakter.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Konfirmasi password tidak cocok.');
        return;
      }
    } else if (!password) {
      setError('Masukkan password akun Anda.');
      return;
    }

    setLoading(true);
    try {
      const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const body =
        mode === 'register'
          ? { name: name.trim(), email: cleanEmail, password }
          : { email: cleanEmail, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Autentikasi gagal. Periksa kembali data Anda.');
        return;
      }
      onAuthenticated(data.user as PublicUser, String(data.token || ''));
    } catch {
      setError('Gagal terhubung ke server autentikasi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] px-4 py-10 text-[#1D2420] sm:px-6">
      <div className="mx-auto max-w-md">
        <button
          type="button"
          onClick={onBackHome}
          className="mb-6 inline-flex min-h-[40px] cursor-pointer items-center gap-2 text-xs font-semibold text-[#13382C] hover:underline underline-offset-4"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Beranda Platform</span>
        </button>

        <div className="border border-[#E5DEC9] bg-white p-6 shadow-xs sm:p-8">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-widest text-[#7E632E] uppercase">
            <ShieldCheck className="h-4 w-4" />
            <span>{authConfig?.platform?.platformName || 'UndanganDigital SaaS'}</span>
          </div>
          <h1 className="mt-2 font-serif text-2xl font-semibold text-[#13382C] sm:text-3xl">
            {title}
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-[#5A665F] sm:text-sm">
            {subtitle}
          </p>

          {/* Login / Register Toggle */}
          <div className="mt-6 grid grid-cols-2 border border-[#E5DEC9] bg-[#FAF7F2] p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`min-h-[38px] cursor-pointer text-xs font-semibold transition-colors ${
                mode === 'login' ? 'bg-[#13382C] text-[#FAF7F2]' : 'text-[#5A665F]'
              }`}
            >
              Masuk (Login)
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={`min-h-[38px] cursor-pointer text-xs font-semibold transition-colors ${
                mode === 'register' ? 'bg-[#13382C] text-[#FAF7F2]' : 'text-[#5A665F]'
              }`}
            >
              Daftar Akun Baru
            </button>
          </div>

          {/* Google Identity Services Button */}
          {googleEnabled ? (
            <div className="mt-5">
              <div ref={googleBtnRef} className="flex justify-center" />
              <div className="my-5 flex items-center gap-3">
                <span className="h-px flex-1 bg-[#E5DEC9]" />
                <span className="text-[11px] font-medium text-[#6A756E] uppercase">
                  atau dengan email
                </span>
                <span className="h-px flex-1 bg-[#E5DEC9]" />
              </div>
            </div>
          ) : (
            <p className="mt-4 border border-[#E5DEC9] bg-[#FAF7F2] px-3 py-2 text-[11px] text-[#5A665F]">
              Login Google aktif otomatis bila <code>GOOGLE_CLIENT_ID</code> diisi di <code>.env</code>. Saat ini Anda dapat masuk/daftar menggunakan Email &amp; Password.
            </p>
          )}

          {mode === 'register' && !allowPublicSignup ? (
            <p className="mt-4 border border-[#9B2C2C]/35 bg-[#FDF2F2] px-3.5 py-2.5 text-xs text-[#9B2C2C]">
              Pendaftaran publik sedang dinonaktifkan oleh Super Admin. Hanya akun Super Admin yang dapat mendaftar.
            </p>
          ) : null}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {mode === 'register' ? (
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-xs font-semibold tracking-wider text-[#2F3A34] uppercase"
                >
                  Nama Lengkap / Penyelenggara
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Budi Santoso"
                  className="mt-1.5 min-h-[44px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3.5 text-sm text-[#1D2420] focus:border-[#13382C] focus:bg-white focus:outline-none"
                />
              </div>
            ) : null}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-semibold tracking-wider text-[#2F3A34] uppercase"
              >
                Alamat Email
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6A756E]" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@domain.com"
                  className="min-h-[44px] w-full border border-[#D4CCB8] bg-[#FAF7F2] pr-3.5 pl-10 text-sm text-[#1D2420] focus:border-[#13382C] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-semibold tracking-wider text-[#2F3A34] uppercase"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6A756E]" />
                <input
                  id="auth-password"
                  type="password"
                  required
                  autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? 'Minimal 8 karakter' : 'Masukkan password'}
                  className="min-h-[44px] w-full border border-[#D4CCB8] bg-[#FAF7F2] pr-3.5 pl-10 text-sm text-[#1D2420] focus:border-[#13382C] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {mode === 'register' ? (
              <div>
                <label
                  htmlFor="auth-password-confirm"
                  className="block text-xs font-semibold tracking-wider text-[#2F3A34] uppercase"
                >
                  Konfirmasi Password
                </label>
                <input
                  id="auth-password-confirm"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ketik ulang password"
                  className="mt-1.5 min-h-[44px] w-full border border-[#D4CCB8] bg-[#FAF7F2] px-3.5 text-sm text-[#1D2420] focus:border-[#13382C] focus:bg-white focus:outline-none"
                />
              </div>
            ) : null}

            {error ? (
              <p
                role="alert"
                className="border border-[#9B2C2C]/35 bg-[#FDF2F2] px-3.5 py-2.5 text-xs font-medium text-[#9B2C2C]"
              >
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={loading}
              data-testid="auth-submit-btn"
              className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 bg-[#13382C] px-5 py-3 text-sm font-semibold text-[#FAF7F2] hover:bg-[#1C4D3D] disabled:opacity-60"
            >
              {mode === 'register' ? (
                <UserPlus className="h-4 w-4" />
              ) : (
                <KeyRound className="h-4 w-4" />
              )}
              <span>
                {loading
                  ? 'Memproses...'
                  : mode === 'register'
                    ? 'Daftar & Masuk ke Dashboard'
                    : 'Masuk ke Dashboard'}
              </span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../api/auth';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
            const data = await authAPI.login(email, password);
            authAPI.saveSession(data.access_token, data.user);
            // Redirect based on role
            if (data.user.role === 'admin') {
              navigate('/admin', { replace: true });
            } else {
              navigate('/dashboard', { replace: true });
            }
    } catch (err) {
      const detail = err.response?.data?.detail;
      if (typeof detail === 'string') setError(detail);
      else if (Array.isArray(detail)) setError(detail[0]?.msg || 'Login failed');
      else setError('Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className='h-screen w-screen flex items-center justify-center p-4 overflow-hidden'
      style={{ backgroundColor: '#e8ede2' }}
    >
      <div
        className='w-full max-w-4xl h-[90vh] flex rounded-3xl overflow-hidden shadow-2xl'
        style={{ backgroundColor: '#ffffff' }}
      >
        {/* LEFT: Dark green branding panel */}
        <div
          className='hidden lg:flex lg:w-1/2 flex-col justify-between p-10 relative overflow-hidden'
          style={{ backgroundColor: '#1a3a2a' }}
        >
          {/* Decorative glow */}
          <div
            className='absolute rounded-full blur-3xl pointer-events-none'
            style={{
              width: '400px',
              height: '400px',
              backgroundColor: '#7f9d5c',
              opacity: 0.15,
              top: '-100px',
              right: '-100px',
            }}
          ></div>

          {/* Top: empty (badge is bottom) */}

          {/* Middle: Badge + Tagline */}
          <div className='relative z-10 flex flex-col justify-center flex-1 min-h-0 py-6'>
            <div className='mb-6'>
              <TrustBadge size={80} bg='#7f9d5c' ring='#e0a82e' ringWidth={3} />
            </div>
            <h1 className='text-4xl xl:text-5xl font-bold text-white leading-tight mb-4'>
              Zero-
              <br />
              knowledge.
              <br />
              Zero
              <br />
              compromise.
            </h1>
            <p
              className='text-sm max-w-sm'
              style={{ color: '#8a9c7a' }}
            >
              Your files stay encrypted, private, and entirely yours — from
              upload to share.
            </p>
          </div>

          {/* Bottom: Trust indicators */}
          <div className='relative z-10 flex items-center gap-4'>
            <div className='flex items-center gap-2 text-xs' style={{ color: '#8a9c7a' }}>
              <svg className='w-4 h-4' fill='none' stroke='#e0a82e' strokeWidth='2' viewBox='0 0 24 24'>
                <path strokeLinecap='round' strokeLinejoin='round' d='M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z' />
              </svg>
              AES-256 Encrypted
            </div>
            <div className='flex items-center gap-2 text-xs' style={{ color: '#8a9c7a' }}>
              <svg className='w-4 h-4' fill='none' stroke='#e0a82e' strokeWidth='2' viewBox='0 0 24 24'>
                <path strokeLinecap='round' strokeLinejoin='round' d='M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z' />
              </svg>
              Zero-knowledge
            </div>
          </div>
        </div>

        {/* RIGHT: Form */}
        <div
          className='w-full lg:w-1/2 flex items-center justify-center p-8 overflow-y-auto'
          style={{ backgroundColor: '#f5f3ee' }}
        >
          <div className='w-full max-w-sm'>
            {/* Mobile logo */}
            <div className='lg:hidden text-center mb-6'>
              <Link to='/' className='inline-flex items-center gap-2'>
                <TrustBadge size={36} bg='#7f9d5c' ring='#e0a82e' ringWidth={2} />
                <span className='text-xl font-bold' style={{ color: '#1a3a2a' }}>
                  TrustShare
                </span>
              </Link>
            </div>

            <h1 className='text-3xl font-bold mb-1' style={{ color: '#0f172a' }}>
              Welcome back
            </h1>
            <p className='text-sm mb-6' style={{ color: '#64748b' }}>
              Log in to your secure files
            </p>

            {error && (
              <div
                className='mb-4 px-4 py-2.5 rounded-lg text-sm'
                style={{
                  backgroundColor: '#fee2e2',
                  color: '#991b1b',
                  border: '1px solid #fecaca',
                }}
              >
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className='space-y-4'>
              <div>
                <label className='block text-sm font-medium mb-1.5' style={{ color: '#0f172a' }}>
                  Email
                </label>
                <input
                  type='email'
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder='you@company.com'
                  className='w-full px-4 py-2.5 rounded-lg focus:outline-none transition text-sm'
                  style={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e8e4dc',
                    color: '#0f172a',
                  }}
                  onFocus={(e) => (e.target.style.borderColor = '#7f9d5c')}
                  onBlur={(e) => (e.target.style.borderColor = '#e8e4dc')}
                />
              </div>

              <div>
                <label className='block text-sm font-medium mb-1.5' style={{ color: '#0f172a' }}>
                  Password
                </label>
                <div className='relative'>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder='••••••••'
                    className='w-full px-4 py-2.5 pr-10 rounded-lg focus:outline-none transition text-sm'
                    style={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #e8e4dc',
                      color: '#0f172a',
                    }}
                    onFocus={(e) => (e.target.style.borderColor = '#7f9d5c')}
                    onBlur={(e) => (e.target.style.borderColor = '#e8e4dc')}
                  />
                  <button
                    type='button'
                    onClick={() => setShowPassword(!showPassword)}
                    className='absolute right-3 top-1/2 -translate-y-1/2 transition'
                    style={{ color: '#94a3b8' }}
                  >
                    {showPassword ? (
                      <svg className='w-5 h-5' fill='none' stroke='currentColor' strokeWidth='2' viewBox='0 0 24 24'>
                        <path strokeLinecap='round' strokeLinejoin='round' d='M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21' />
                      </svg>
                    ) : (
                      <svg className='w-5 h-5' fill='none' stroke='currentColor' strokeWidth='2' viewBox='0 0 24 24'>
                        <path strokeLinecap='round' strokeLinejoin='round' d='M15 12a3 3 0 11-6 0 3 3 0 016 0z' />
                        <path strokeLinecap='round' strokeLinejoin='round' d='M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z' />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <div className='flex items-center justify-between'>
                <label className='flex items-center gap-2 cursor-pointer'>
                  <input
                    type='checkbox'
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className='w-4 h-4 rounded cursor-pointer'
                    style={{ accentColor: '#7f9d5c' }}
                  />
                  <span className='text-sm' style={{ color: '#64748b' }}>
                    Remember me
                  </span>
                </label>
                <Link
                  to='/forgot-password'
                  className='text-sm font-medium hover:underline'
                  style={{ color: '#7f9d5c' }}
                >
                  Forgot password?
                </Link>
              </div>

              <button
                type='submit'
                disabled={loading}
                className='w-full py-2.5 rounded-lg font-semibold transition hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed text-sm'
                style={{ backgroundColor: '#1a3a2a', color: '#ffffff' }}
              >
                {loading ? 'Logging in...' : 'Log in'}
              </button>
            </form>

            {/* Divider */}
            <div className='flex items-center my-5'>
              <div className='flex-1 h-px' style={{ backgroundColor: '#e8e4dc' }}></div>
              <span className='px-4 text-xs' style={{ color: '#94a3b8' }}>
                or
              </span>
              <div className='flex-1 h-px' style={{ backgroundColor: '#e8e4dc' }}></div>
            </div>

            {/* Google button */}
            <button
              type='button'
              className='w-full py-2.5 rounded-lg font-medium text-sm transition hover:bg-gray-50 flex items-center justify-center gap-2'
              style={{ border: '1px solid #e8e4dc', color: '#0f172a', backgroundColor: '#ffffff' }}
            >
              <svg className='w-4 h-4' viewBox='0 0 24 24'>
                <path fill='#4285F4' d='M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z' />
                <path fill='#34A853' d='M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z' />
                <path fill='#FBBC05' d='M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z' />
                <path fill='#EA4335' d='M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z' />
              </svg>
              Continue with Google
            </button>

            <p className='text-center text-sm mt-5' style={{ color: '#64748b' }}>
              New here?{' '}
              <Link to='/register' className='font-medium hover:underline' style={{ color: '#7f9d5c' }}>
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ===== TRUSTSHARE BADGE =====
function TrustBadge({ size = 32, bg = '#7f9d5c', ring = '#e0a82e', ringWidth = 2 }) {
  return (
    <div
      className='flex items-center justify-center rounded-lg'
      style={{
        width: size,
        height: size,
        backgroundColor: bg,
        border: `${ringWidth}px solid ${ring}`,
        boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
      }}
    >
      <svg
        width={size * 0.55}
        height={size * 0.55}
        viewBox='0 0 24 24'
        fill='none'
        stroke='#ffffff'
        strokeWidth='2.5'
        strokeLinecap='round'
        strokeLinejoin='round'
      >
        <path d='M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' />
        <path d='M9 12l2 2 4-4' />
      </svg>
    </div>
  );
}

export default Login;
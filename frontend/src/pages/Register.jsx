import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../api/auth';

function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Password strength
  const getStrength = () => {
    if (password.length === 0) return { label: '', color: '#e8e4dc', width: '0%' };
    if (password.length < 6) return { label: 'Weak', color: '#ef4444', width: '33%' };
    if (password.length < 10) return { label: 'Good', color: '#e0a82e', width: '66%' };
    return { label: 'Strong', color: '#7f9d5c', width: '100%' };
  };
  const strength = getStrength();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    if (!agreeTerms) {
      setError('Please accept the Terms & Conditions');
      return;
    }

    setLoading(true);
    try {
      await authAPI.register(name, email, password);
      navigate('/login', { replace: true });
    } catch (err) {
      const detail = err.response?.data?.detail;
      if (typeof detail === 'string') setError(detail);
      else if (Array.isArray(detail)) setError(detail[0]?.msg || 'Registration failed');
      else setError('Registration failed. Please try again.');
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
        {/* LEFT: Form */}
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

            <h1 className='text-3xl font-bold mb-6' style={{ color: '#0f172a' }}>
              Create your account
            </h1>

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

            <form onSubmit={handleRegister} className='space-y-4'>
              <div>
                <label className='block text-sm font-medium mb-1.5' style={{ color: '#0f172a' }}>
                  Full name
                </label>
                <input
                  type='text'
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder='Your full name'
                  className='w-full px-4 py-2.5 rounded-lg focus:outline-none transition text-sm'
                  style={{ backgroundColor: '#ffffff', border: '1px solid #e8e4dc', color: '#0f172a' }}
                  onFocus={(e) => (e.target.style.borderColor = '#7f9d5c')}
                  onBlur={(e) => (e.target.style.borderColor = '#e8e4dc')}
                />
              </div>

              <div>
                <label className='block text-sm font-medium mb-1.5' style={{ color: '#0f172a' }}>
                  Work email
                </label>
                <input
                  type='email'
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder='you@company.com'
                  className='w-full px-4 py-2.5 rounded-lg focus:outline-none transition text-sm'
                  style={{ backgroundColor: '#ffffff', border: '1px solid #e8e4dc', color: '#0f172a' }}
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
                    style={{ backgroundColor: '#ffffff', border: '1px solid #e8e4dc', color: '#0f172a' }}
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
                {/* Strength bar */}
                {password.length > 0 && (
                  <div className='mt-2'>
                    <div className='w-full h-1 rounded-full overflow-hidden' style={{ backgroundColor: '#e8e4dc' }}>
                      <div
                        className='h-full transition-all duration-300'
                        style={{ width: strength.width, backgroundColor: strength.color }}
                      ></div>
                    </div>
                    <p className='text-xs mt-1' style={{ color: strength.color }}>
                      Strength: {strength.label}
                    </p>
                  </div>
                )}
              </div>

              <div>
                <label className='block text-sm font-medium mb-1.5' style={{ color: '#0f172a' }}>
                  Confirm password
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  placeholder='Re-enter password'
                  className='w-full px-4 py-2.5 rounded-lg focus:outline-none transition text-sm'
                  style={{ backgroundColor: '#ffffff', border: '1px solid #e8e4dc', color: '#0f172a' }}
                  onFocus={(e) => (e.target.style.borderColor = '#7f9d5c')}
                  onBlur={(e) => (e.target.style.borderColor = '#e8e4dc')}
                />
                {confirmPassword.length > 0 && password !== confirmPassword && (
                  <p className='text-xs mt-1' style={{ color: '#ef4444' }}>
                    Passwords don't match.
                  </p>
                )}
              </div>

              <label className='flex items-start gap-2 cursor-pointer pt-1'>
                <input
                  type='checkbox'
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className='w-4 h-4 rounded cursor-pointer mt-0.5'
                  style={{ accentColor: '#7f9d5c' }}
                />
                <span className='text-xs leading-relaxed' style={{ color: '#64748b' }}>
                  I agree to the{' '}
                  <span className='font-medium hover:underline cursor-pointer' style={{ color: '#7f9d5c' }}>
                    Terms &amp; Conditions
                  </span>{' '}
                  and{' '}
                  <span className='font-medium hover:underline cursor-pointer' style={{ color: '#7f9d5c' }}>
                    Privacy Policy
                  </span>
                </span>
              </label>

              <button
                type='submit'
                disabled={loading}
                className='w-full py-2.5 rounded-lg font-semibold transition hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed text-sm'
                style={{ backgroundColor: '#1a3a2a', color: '#ffffff' }}
              >
                {loading ? 'Creating account...' : 'Create account'}
              </button>
            </form>

            <p className='text-center text-sm mt-5' style={{ color: '#64748b' }}>
              Have an account?{' '}
              <Link to='/login' className='font-medium hover:underline' style={{ color: '#7f9d5c' }}>
                Log in
              </Link>
            </p>
          </div>
        </div>

        {/* RIGHT: Olive green branding panel */}
        <div
          className='hidden lg:flex lg:w-1/2 flex-col justify-center p-10 relative overflow-hidden'
          style={{ backgroundColor: '#7f9d5c' }}
        >
          {/* Decorative glow */}
          <div
            className='absolute rounded-full blur-3xl pointer-events-none'
            style={{
              width: '400px',
              height: '400px',
              backgroundColor: '#e0a82e',
              opacity: 0.2,
              top: '-100px',
              right: '-100px',
            }}
          ></div>

          <div className='relative z-10'>
            <div className='mb-6'>
              <TrustBadge size={64} bg='#1a3a2a' ring='#e0a82e' ringWidth={3} />
            </div>
            <h2 className='text-3xl xl:text-4xl font-bold text-white leading-tight mb-8'>
              "We never worry about a link leaking."
            </h2>
                        <ul className='space-y-3'>
              <li className='flex items-center gap-3 text-white text-sm'>
                <svg className='w-5 h-5 shrink-0' fill='none' stroke='#1a3a2a' strokeWidth='3' viewBox='0 0 24 24'>
                  <path strokeLinecap='round' strokeLinejoin='round' d='M5 13l4 4L19 7' />
                </svg>
                End-to-end encryption
              </li>
              <li className='flex items-center gap-3 text-white text-sm'>
                <svg className='w-5 h-5 shrink-0' fill='none' stroke='#1a3a2a' strokeWidth='3' viewBox='0 0 24 24'>
                  <path strokeLinecap='round' strokeLinejoin='round' d='M5 13l4 4L19 7' />
                </svg>
                Controlled sharing permissions
              </li>
              <li className='flex items-center gap-3 text-white text-sm'>
                <svg className='w-5 h-5 shrink-0' fill='none' stroke='#1a3a2a' strokeWidth='3' viewBox='0 0 24 24'>
                  <path strokeLinecap='round' strokeLinejoin='round' d='M5 13l4 4L19 7' />
                </svg>
                Full activity audit trail
              </li>
            </ul>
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

export default Register;
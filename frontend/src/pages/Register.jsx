import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import loginIllustration from '../assets/login-illustration.png';
import { authAPI } from '../api/auth';

function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Passwords do not match');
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
      if (typeof detail === 'string') {
        setError(detail);
      } else if (Array.isArray(detail)) {
        setError(detail[0]?.msg || 'Registration failed');
      } else {
        setError('Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className='h-screen w-screen flex items-center justify-center p-4 overflow-hidden'
      style={{ backgroundColor: '#e8eef7' }}
    >
      <div
        className='w-full max-w-6xl h-[90vh] flex rounded-3xl overflow-hidden shadow-2xl'
        style={{ backgroundColor: '#ffffff' }}
      >
        <div
          className='hidden lg:flex lg:w-1/2 flex-col p-10 relative overflow-hidden'
          style={{ backgroundColor: '#0f172a' }}
        >
          <div
            className='absolute rounded-full blur-3xl pointer-events-none'
            style={{
              width: '400px',
              height: '400px',
              backgroundColor: '#2563eb',
              opacity: 0.25,
              top: '-100px',
              right: '-100px',
            }}
          ></div>
          <div
            className='absolute rounded-full blur-3xl pointer-events-none'
            style={{
              width: '300px',
              height: '300px',
              backgroundColor: '#3b82f6',
              opacity: 0.15,
              bottom: '-80px',
              left: '-80px',
            }}
          ></div>

          <div className='relative z-10'>
            <Link to='/' className='inline-flex items-center gap-3'>
              <div
                className='w-10 h-10 rounded-lg flex items-center justify-center font-bold text-xl'
                style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
              >
                T
              </div>
              <span className='text-2xl font-bold text-white'>TrustShare</span>
            </Link>
          </div>

          <div className='relative z-10 flex flex-col flex-1 min-h-0 pt-6'>
            <h1 className='text-3xl xl:text-4xl font-bold text-white leading-tight mb-3'>
              Join the{' '}
              <span style={{ color: '#60a5fa' }}>Secure Revolution</span>
            </h1>
            <p className='text-gray-400 mb-4 max-w-md text-sm'>
              Create your free account and start sharing files with
              end-to-end encryption in seconds.
            </p>

            <div className='flex justify-center items-center flex-1 min-h-0 pb-4'>
              <img
                src={loginIllustration}
                alt='Secure File Sharing'
                className='max-h-full w-auto object-contain'
              />
            </div>
          </div>

          <div className='relative z-10 grid grid-cols-3 gap-3 pt-4'>
            <div>
              <div
                className='w-9 h-9 rounded-lg flex items-center justify-center mb-2'
                style={{ backgroundColor: 'rgba(37, 99, 235, 0.2)' }}
              >
                <svg
                  className='w-4 h-4'
                  fill='none'
                  stroke='#60a5fa'
                  strokeWidth='2'
                  viewBox='0 0 24 24'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    d='M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z'
                  />
                </svg>
              </div>
              <p className='text-xs font-semibold text-white leading-tight'>
                AES-256 Encrypted
              </p>
              <p className='text-[10px] text-gray-400 mt-1 leading-tight'>
                Files stay private
              </p>
            </div>
            <div>
              <div
                className='w-9 h-9 rounded-lg flex items-center justify-center mb-2'
                style={{ backgroundColor: 'rgba(37, 99, 235, 0.2)' }}
              >
                <svg
                  className='w-4 h-4'
                  fill='none'
                  stroke='#60a5fa'
                  strokeWidth='2'
                  viewBox='0 0 24 24'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    d='M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z'
                  />
                </svg>
              </div>
              <p className='text-xs font-semibold text-white leading-tight'>
                Controlled Sharing
              </p>
              <p className='text-[10px] text-gray-400 mt-1 leading-tight'>
                Permissions and expiry
              </p>
            </div>
            <div>
              <div
                className='w-9 h-9 rounded-lg flex items-center justify-center mb-2'
                style={{ backgroundColor: 'rgba(37, 99, 235, 0.2)' }}
              >
                <svg
                  className='w-4 h-4'
                  fill='none'
                  stroke='#60a5fa'
                  strokeWidth='2'
                  viewBox='0 0 24 24'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    d='M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z'
                  />
                </svg>
              </div>
              <p className='text-xs font-semibold text-white leading-tight'>
                Track &amp; Monitor
              </p>
              <p className='text-[10px] text-gray-400 mt-1 leading-tight'>
                Full audit logs
              </p>
            </div>
          </div>
        </div>

        <div className='w-full lg:w-1/2 flex items-center justify-center p-8 overflow-y-auto'>
          <div className='w-full max-w-md'>
            <div className='lg:hidden text-center mb-6'>
              <Link
                to='/'
                className='inline-flex items-center gap-2 hover:opacity-80 transition'
              >
                <div
                  className='w-10 h-10 rounded-lg flex items-center justify-center font-bold text-xl'
                  style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
                >
                  T
                </div>
                <span
                  className='text-2xl font-bold'
                  style={{ color: '#0f172a' }}
                >
                  TrustShare
                </span>
              </Link>
            </div>

            <h1
              className='text-3xl xl:text-4xl font-bold mb-2'
              style={{ color: '#0f172a' }}
            >
              Create Account
            </h1>
            <p className='text-gray-500 mb-6 text-sm'>
              Sign up to get started with TrustShare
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

            <form onSubmit={handleRegister} className='space-y-3.5'>
              <div>
                <label
                  className='block text-sm font-semibold mb-1.5'
                  style={{ color: '#0f172a' }}
                >
                  Full Name
                </label>
                <div className='relative'>
                  <div className='absolute left-3 top-1/2 -translate-y-1/2'>
                    <svg
                      className='w-5 h-5 text-gray-400'
                      fill='none'
                      stroke='currentColor'
                      strokeWidth='2'
                      viewBox='0 0 24 24'
                    >
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        d='M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z'
                      />
                    </svg>
                  </div>
                  <input
                    type='text'
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder='John Doe'
                    className='w-full pl-10 pr-4 py-2.5 rounded-lg focus:outline-none transition text-sm'
                    style={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #e2e8f0',
                      color: '#0f172a',
                    }}
                    onFocus={(e) => (e.target.style.borderColor = '#2563eb')}
                    onBlur={(e) => (e.target.style.borderColor = '#e2e8f0')}
                  />
                </div>
              </div>

              <div>
                <label
                  className='block text-sm font-semibold mb-1.5'
                  style={{ color: '#0f172a' }}
                >
                  Email Address
                </label>
                <div className='relative'>
                  <div className='absolute left-3 top-1/2 -translate-y-1/2'>
                    <svg
                      className='w-5 h-5 text-gray-400'
                      fill='none'
                      stroke='currentColor'
                      strokeWidth='2'
                      viewBox='0 0 24 24'
                    >
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        d='M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z'
                      />
                    </svg>
                  </div>
                  <input
                    type='email'
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder='you@example.com'
                    className='w-full pl-10 pr-4 py-2.5 rounded-lg focus:outline-none transition text-sm'
                    style={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #e2e8f0',
                      color: '#0f172a',
                    }}
                    onFocus={(e) => (e.target.style.borderColor = '#2563eb')}
                    onBlur={(e) => (e.target.style.borderColor = '#e2e8f0')}
                  />
                </div>
              </div>

              <div>
                <label
                  className='block text-sm font-semibold mb-1.5'
                  style={{ color: '#0f172a' }}
                >
                  Password
                </label>
                <div className='relative'>
                  <div className='absolute left-3 top-1/2 -translate-y-1/2'>
                    <svg
                      className='w-5 h-5 text-gray-400'
                      fill='none'
                      stroke='currentColor'
                      strokeWidth='2'
                      viewBox='0 0 24 24'
                    >
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        d='M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z'
                      />
                    </svg>
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder='At least 6 characters'
                    className='w-full pl-10 pr-12 py-2.5 rounded-lg focus:outline-none transition text-sm'
                    style={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #e2e8f0',
                      color: '#0f172a',
                    }}
                    onFocus={(e) => (e.target.style.borderColor = '#2563eb')}
                    onBlur={(e) => (e.target.style.borderColor = '#e2e8f0')}
                  />
                  <button
                    type='button'
                    onClick={() => setShowPassword(!showPassword)}
                    className='absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600'
                  >
                    {showPassword ? (
                      <svg
                        className='w-5 h-5'
                        fill='none'
                        stroke='currentColor'
                        strokeWidth='2'
                        viewBox='0 0 24 24'
                      >
                        <path
                          strokeLinecap='round'
                          strokeLinejoin='round'
                          d='M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21'
                        />
                      </svg>
                    ) : (
                      <svg
                        className='w-5 h-5'
                        fill='none'
                        stroke='currentColor'
                        strokeWidth='2'
                        viewBox='0 0 24 24'
                      >
                        <path
                          strokeLinecap='round'
                          strokeLinejoin='round'
                          d='M15 12a3 3 0 11-6 0 3 3 0 016 0z'
                        />
                        <path
                          strokeLinecap='round'
                          strokeLinejoin='round'
                          d='M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z'
                        />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label
                  className='block text-sm font-semibold mb-1.5'
                  style={{ color: '#0f172a' }}
                >
                  Confirm Password
                </label>
                <div className='relative'>
                  <div className='absolute left-3 top-1/2 -translate-y-1/2'>
                    <svg
                      className='w-5 h-5 text-gray-400'
                      fill='none'
                      stroke='currentColor'
                      strokeWidth='2'
                      viewBox='0 0 24 24'
                    >
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        d='M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z'
                      />
                    </svg>
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    placeholder='Re-enter password'
                    className='w-full pl-10 pr-4 py-2.5 rounded-lg focus:outline-none transition text-sm'
                    style={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #e2e8f0',
                      color: '#0f172a',
                    }}
                    onFocus={(e) => (e.target.style.borderColor = '#2563eb')}
                    onBlur={(e) => (e.target.style.borderColor = '#e2e8f0')}
                  />
                </div>
              </div>

              <label className='flex items-start gap-2 cursor-pointer pt-1'>
                <input
                  type='checkbox'
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className='w-4 h-4 rounded cursor-pointer mt-0.5'
                  style={{ accentColor: '#2563eb' }}
                />
                <span className='text-xs text-gray-600 leading-relaxed'>
                  I agree to the{' '}
                  <span
                    className='font-medium hover:underline cursor-pointer'
                    style={{ color: '#2563eb' }}
                  >
                    Terms &amp; Conditions
                  </span>{' '}
                  and{' '}
                  <span
                    className='font-medium hover:underline cursor-pointer'
                    style={{ color: '#2563eb' }}
                  >
                    Privacy Policy
                  </span>
                </span>
              </label>

              <button
                type='submit'
                disabled={loading}
                className='w-full py-2.5 rounded-lg font-semibold transition hover:opacity-90 flex items-center justify-center gap-2 text-sm disabled:opacity-60 disabled:cursor-not-allowed'
                style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
                >
                {loading ? 'Creating Account...' : 'Create Account'}
                {!loading && (
                  <svg
                    className='w-4 h-4'
                    fill='none'
                    stroke='currentColor'
                    strokeWidth='2'
                    viewBox='0 0 24 24'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      d='M14 5l7 7m0 0l-7 7m7-7H3'
                    />
                  </svg>
                )}
              </button>
            </form>

            <p className='text-center text-sm text-gray-500 mt-5'>
              Already have an account?{' '}
              <Link
                to='/login'
                className='font-medium hover:underline'
                style={{ color: '#2563eb' }}
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import loginIllustration from '../assets/login-illustration.png';

function ForgotPassword() {
  const [step, setStep] = useState('email'); // 'email' → 'otp' → 'reset' → 'success'
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSendOtp = (e) => {
    e.preventDefault();
    setError('');
    console.log('Send OTP to:', email);
    // Simulate OTP sent
    setStep('otp');
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    setError('');
    if (otp.length !== 6) {
      setError('Please enter the 6-digit OTP');
      return;
    }
    console.log('Verify OTP:', otp);
    setStep('reset');
  };

  const handleResetPassword = (e) => {
    e.preventDefault();
    setError('');
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    console.log('Reset password for:', email);
    setStep('success');
    setTimeout(() => navigate('/login', { replace: true }), 2000);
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
        {/* Left Panel */}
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
              Forgot your{' '}
              <span style={{ color: '#60a5fa' }}>password?</span>
            </h1>
            <p className='text-gray-400 mb-4 max-w-md text-sm'>
              No worries — we'll send you a one-time password to reset it
              securely.
            </p>

            <div className='flex justify-center items-center flex-1 min-h-0 pb-4'>
              <img
                src={loginIllustration}
                alt='Secure File Sharing'
                className='max-h-full w-auto object-contain'
              />
            </div>
          </div>

          <div className='relative z-10 pt-4'>
            <div className='flex items-center gap-2 text-xs text-gray-400'>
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
              Your reset request is encrypted end-to-end
            </div>
          </div>
        </div>

        {/* Right Panel */}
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

            {/* STEP 1 — Email */}
            {step === 'email' && (
              <>
                <h1
                  className='text-3xl xl:text-4xl font-bold mb-2'
                  style={{ color: '#0f172a' }}
                >
                  Reset Password
                </h1>
                <p className='text-gray-500 mb-6 text-sm'>
                  Enter your registered email and we'll send you an OTP.
                </p>

                <form onSubmit={handleSendOtp} className='space-y-4'>
                  <div>
                    <label
                      className='block text-sm font-semibold mb-2'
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
                        onFocus={(e) =>
                          (e.target.style.borderColor = '#2563eb')
                        }
                        onBlur={(e) =>
                          (e.target.style.borderColor = '#e2e8f0')
                        }
                      />
                    </div>
                  </div>

                  <button
                    type='submit'
                    className='w-full py-2.5 rounded-lg font-semibold transition hover:opacity-90 flex items-center justify-center gap-2 text-sm'
                    style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
                  >
                    Send OTP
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
                  </button>
                </form>
              </>
            )}

            {/* STEP 2 — OTP */}
            {step === 'otp' && (
              <>
                <h1
                  className='text-3xl xl:text-4xl font-bold mb-2'
                  style={{ color: '#0f172a' }}
                >
                  Enter OTP
                </h1>
                <p className='text-gray-500 mb-6 text-sm'>
                  We've sent a 6-digit code to{' '}
                  <span style={{ color: '#2563eb', fontWeight: 600 }}>
                    {email}
                  </span>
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

                <form onSubmit={handleVerifyOtp} className='space-y-4'>
                  <div>
                    <label
                      className='block text-sm font-semibold mb-2'
                      style={{ color: '#0f172a' }}
                    >
                      OTP Code
                    </label>
                    <input
                      type='text'
                      value={otp}
                      onChange={(e) =>
                        setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
                      }
                      required
                      placeholder='000000'
                      maxLength={6}
                      className='w-full px-4 py-3 rounded-lg focus:outline-none transition text-center text-2xl font-bold tracking-[0.5em]'
                      style={{
                        backgroundColor: '#ffffff',
                        border: '1px solid #e2e8f0',
                        color: '#0f172a',
                      }}
                      onFocus={(e) =>
                        (e.target.style.borderColor = '#2563eb')
                      }
                      onBlur={(e) =>
                        (e.target.style.borderColor = '#e2e8f0')
                      }
                    />
                  </div>

                  <button
                    type='submit'
                    className='w-full py-2.5 rounded-lg font-semibold transition hover:opacity-90 text-sm'
                    style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
                  >
                    Verify OTP
                  </button>

                  <button
                    type='button'
                    onClick={() => setStep('email')}
                    className='w-full text-sm text-gray-500 hover:text-gray-700'
                  >
                    ← Use a different email
                  </button>
                </form>
              </>
            )}

            {/* STEP 3 — New Password */}
            {step === 'reset' && (
              <>
                <h1
                  className='text-3xl xl:text-4xl font-bold mb-2'
                  style={{ color: '#0f172a' }}
                >
                  Set New Password
                </h1>
                <p className='text-gray-500 mb-6 text-sm'>
                  Choose a strong password you haven't used before.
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

                <form onSubmit={handleResetPassword} className='space-y-4'>
                  <div>
                    <label
                      className='block text-sm font-semibold mb-2'
                      style={{ color: '#0f172a' }}
                    >
                      New Password
                    </label>
                    <div className='relative'>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                        placeholder='At least 6 characters'
                        className='w-full px-4 py-2.5 rounded-lg focus:outline-none transition text-sm'
                        style={{
                          backgroundColor: '#ffffff',
                          border: '1px solid #e2e8f0',
                          color: '#0f172a',
                        }}
                        onFocus={(e) =>
                          (e.target.style.borderColor = '#2563eb')
                        }
                        onBlur={(e) =>
                          (e.target.style.borderColor = '#e2e8f0')
                        }
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      className='block text-sm font-semibold mb-2'
                      style={{ color: '#0f172a' }}
                    >
                      Confirm Password
                    </label>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      placeholder='Re-enter password'
                      className='w-full px-4 py-2.5 rounded-lg focus:outline-none transition text-sm'
                      style={{
                        backgroundColor: '#ffffff',
                        border: '1px solid #e2e8f0',
                        color: '#0f172a',
                      }}
                      onFocus={(e) =>
                        (e.target.style.borderColor = '#2563eb')
                      }
                      onBlur={(e) =>
                        (e.target.style.borderColor = '#e2e8f0')
                      }
                    />
                  </div>

                  <label className='flex items-center gap-2 cursor-pointer'>
                    <input
                      type='checkbox'
                      checked={showPassword}
                      onChange={(e) => setShowPassword(e.target.checked)}
                      className='w-4 h-4 rounded cursor-pointer'
                      style={{ accentColor: '#2563eb' }}
                    />
                    <span className='text-sm text-gray-600'>
                      Show passwords
                    </span>
                  </label>

                  <button
                    type='submit'
                    className='w-full py-2.5 rounded-lg font-semibold transition hover:opacity-90 text-sm'
                    style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
                  >
                    Reset Password
                  </button>
                </form>
              </>
            )}

            {/* STEP 4 — Success */}
            {step === 'success' && (
              <div className='text-center'>
                <div
                  className='w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6'
                  style={{ backgroundColor: '#dcfce7' }}
                >
                  <svg
                    className='w-10 h-10'
                    fill='none'
                    stroke='#16a34a'
                    strokeWidth='2.5'
                    viewBox='0 0 24 24'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      d='M5 13l4 4L19 7'
                    />
                  </svg>
                </div>
                <h1
                  className='text-3xl font-bold mb-2'
                  style={{ color: '#0f172a' }}
                >
                  Password Reset!
                </h1>
                <p className='text-gray-500 mb-6 text-sm'>
                  Your password has been changed successfully. Redirecting to
                  login...
                </p>
                <Link
                  to='/login'
                  className='inline-block px-6 py-2.5 rounded-lg font-semibold text-sm'
                  style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
                >
                  Go to Login
                </Link>
              </div>
            )}

            {/* Back to login */}
            {step !== 'success' && (
              <p className='text-center text-sm text-gray-500 mt-5'>
                Remember your password?{' '}
                <Link
                  to='/login'
                  className='font-medium hover:underline'
                  style={{ color: '#2563eb' }}
                >
                  Back to login
                </Link>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
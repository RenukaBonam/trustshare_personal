import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    console.log('Login:', { email, password });
    navigate('/dashboard', { replace: true });
  };

  return (
    <div
      className='min-h-screen flex items-center justify-center p-4'
      style={{ backgroundColor: '#faf6f2' }}
    >
      <div className='w-full max-w-md'>
        {/* Logo / Back link */}
        <div className='text-center mb-8'>
          <Link
            to='/'
            className='inline-flex items-center gap-2 hover:opacity-80 transition'
          >
            <div
              className='w-10 h-10 rounded-lg flex items-center justify-center font-bold text-xl'
              style={{ backgroundColor: '#683b2b', color: '#faf6f2' }}
            >
              T
            </div>
            <span
              className='text-2xl font-bold'
              style={{ color: '#683b2b' }}
            >
              TrustShare
            </span>
          </Link>
        </div>

        {/* Card */}
        <div
          className='rounded-2xl p-8 shadow-lg'
          style={{ backgroundColor: '#ffffff', border: '1px solid #ded1bd' }}
        >
          <h1
            className='text-3xl font-bold text-center mb-2'
            style={{ color: '#683b2b' }}
          >
            Welcome Back
          </h1>
          <p
            className='text-center mb-8'
            style={{ color: '#683b2b', opacity: 0.6 }}
          >
            Sign in to your account
          </p>

          <form onSubmit={handleLogin} className='space-y-4'>
            <div>
              <label
                className='block text-sm font-medium mb-1'
                style={{ color: '#683b2b' }}
              >
                Email
              </label>
              <input
                type='email'
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder='you@example.com'
                className='w-full px-4 py-2 rounded-lg focus:outline-none transition'
                style={{
                  backgroundColor: '#faf6f2',
                  border: '1px solid #ded1bd',
                  color: '#683b2b',
                }}
                onFocus={(e) => (e.target.style.borderColor = '#d49e8d')}
                onBlur={(e) => (e.target.style.borderColor = '#ded1bd')}
              />
            </div>

            <div>
              <label
                className='block text-sm font-medium mb-1'
                style={{ color: '#683b2b' }}
              >
                Password
              </label>
              <input
                type='password'
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder='••••••••'
                className='w-full px-4 py-2 rounded-lg focus:outline-none transition'
                style={{
                  backgroundColor: '#faf6f2',
                  border: '1px solid #ded1bd',
                  color: '#683b2b',
                }}
                onFocus={(e) => (e.target.style.borderColor = '#d49e8d')}
                onBlur={(e) => (e.target.style.borderColor = '#ded1bd')}
              />
            </div>

            <button
              type='submit'
              className='w-full py-2 rounded-lg font-semibold transition hover:opacity-90 hover:scale-[1.02]'
              style={{ backgroundColor: '#683b2b', color: '#faf6f2' }}
            >
              Sign In
            </button>
          </form>

          <p
            className='text-center text-sm mt-6'
            style={{ color: '#683b2b', opacity: 0.7 }}
          >
            Don't have an account?{' '}
            <Link
              to='/register'
              className='font-medium hover:underline'
              style={{ color: '#d49e8d' }}
            >
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
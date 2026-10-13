import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleRegister = (e) => {
    e.preventDefault();
    console.log('Register:', { name, email, password });
    navigate('/login', { replace: true });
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
            Create Account
          </h1>
          <p
            className='text-center mb-8'
            style={{ color: '#683b2b', opacity: 0.6 }}
          >
            Join TrustShare today
          </p>

          <form onSubmit={handleRegister} className='space-y-4'>
            <div>
              <label
                className='block text-sm font-medium mb-1'
                style={{ color: '#683b2b' }}
              >
                Full Name
              </label>
              <input
                type='text'
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder='John Doe'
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
              Register
            </button>
          </form>

          <p
            className='text-center text-sm mt-6'
            style={{ color: '#683b2b', opacity: 0.7 }}
          >
            Already have an account?{' '}
            <Link
              to='/login'
              className='font-medium hover:underline'
              style={{ color: '#d49e8d' }}
            >
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import loginIllustration from '../assets/login-illustration.png';

function Landing() {
   const [stage, setStage] = useState(() => {
    const isFreshLoad = sessionStorage.getItem('trustshare_navigated') !== 'true';
    return isFreshLoad ? 'intro' : 'settled';
  });

  useEffect(() => {
    sessionStorage.setItem('trustshare_navigated', 'true');

    if (stage === 'intro') {
      const timer = setTimeout(() => setStage('settled'), 1200);
      return () => clearTimeout(timer);
    }
  }, []);

  return (
    <div
      className='min-h-screen relative overflow-hidden'
      style={{ backgroundColor: '#f8fafc' }}
    >
      {/* Decorative background blobs */}
      <div className='absolute inset-0 overflow-hidden pointer-events-none'>
        <div
          className='absolute rounded-full blur-3xl'
          style={{
            width: '500px',
            height: '500px',
            backgroundColor: '#2563eb',
            opacity: 0.08,
            top: '-100px',
            right: '-100px',
          }}
        ></div>
        <div
          className='absolute rounded-full blur-3xl'
          style={{
            width: '400px',
            height: '400px',
            backgroundColor: '#60a5fa',
            opacity: 0.1,
            top: '40%',
            left: '-150px',
          }}
        ></div>
      </div>

            {/* Intro Logo Overlay */}
      <div
        className={`fixed inset-0 z-50 flex items-center justify-center pointer-events-none transition-opacity duration-500 ${
          stage === 'intro' ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ backgroundColor: '#f8fafc' }}
      >
        <div
          className='text-6xl md:text-8xl font-bold tracking-tight logo-zoom'
          style={{ color: '#2563eb' }}
        >
          TrustShare
        </div>
      </div>

      {/* Navbar */}
      <nav
        className={`relative z-20 px-8 py-4 flex items-center justify-between max-w-7xl mx-auto transition-opacity duration-1000 ${
          stage === 'settled' ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          backgroundColor: 'rgba(248, 250, 252, 0.8)',
          backdropFilter: 'blur(12px)',
        }}
      >
        {/* Logo */}
        <Link to='/' className='flex items-center gap-2'>
          <div
            className='w-10 h-10 rounded-lg flex items-center justify-center font-bold text-xl'
            style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
          >
            T
          </div>
          <span
            className='text-xl font-bold'
            style={{ color: '#0f172a' }}
          >
            TrustShare
          </span>
        </Link>

        {/* Nav Links */}
        <div className='hidden md:flex items-center gap-8'>
          <a
            href='#'
            className='text-sm font-medium transition hover:opacity-70'
            style={{ color: '#0f172a' }}
          >
            Home
          </a>
          <a
            href='#'
            className='text-sm font-medium transition hover:opacity-70'
            style={{ color: '#0f172a' }}
          >
            Features
          </a>
          <a
            href='#'
            className='text-sm font-medium transition hover:opacity-70'
            style={{ color: '#0f172a' }}
          >
            How It Works
          </a>
          <a
            href='#'
            className='text-sm font-medium transition hover:opacity-70'
            style={{ color: '#0f172a' }}
          >
            Pricing
          </a>
          <a
            href='#'
            className='text-sm font-medium transition hover:opacity-70'
            style={{ color: '#0f172a' }}
          >
            About
          </a>
        </div>

        {/* CTA Buttons */}
        <div className='flex items-center gap-3'>
          <Link
            to='/login'
            className='px-4 py-2 rounded-lg font-medium text-sm transition hover:bg-gray-100'
            style={{ color: '#2563eb', border: '1px solid #2563eb' }}
          >
            Sign In
          </Link>
          <Link
            to='/register'
            className='px-4 py-2 rounded-lg font-medium text-sm transition hover:opacity-90'
            style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section - Split Layout */}
      <section className='relative z-10 px-8 pt-12 pb-16'>
        <div className='max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center'>
          {/* Left: Text */}
          <div
            className={`transition-all duration-1000 ${
              stage === 'settled' ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <div
              className='inline-flex items-center gap-2 px-3 py-1 rounded-full mb-6 text-xs font-medium'
              style={{
                backgroundColor: '#dbeafe',
                color: '#1e40af',
              }}
            >
              <svg
                className='w-3 h-3'
                fill='currentColor'
                viewBox='0 0 20 20'
              >
                <path
                  fillRule='evenodd'
                  d='M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z'
                  clipRule='evenodd'
                />
              </svg>
              Secure · Private · Reliable
            </div>

            <h1
              className='text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6'
              style={{ color: '#0f172a' }}
            >
              Secure File Sharing
              <br />
              for a{' '}
              <span style={{ color: '#2563eb' }}>Safer Tomorrow</span>
            </h1>

            <p
              className='text-lg mb-8 max-w-lg'
              style={{ color: '#475569' }}
            >
              Upload, store, and share your important files with end-to-end
              security, encryption, and complete control. Designed for
              individuals, teams, and organizations.
            </p>

            <div className='flex items-center gap-4 mb-10'>
              <Link
                to='/register'
                className='px-6 py-3 rounded-lg font-semibold text-sm transition hover:opacity-90 flex items-center gap-2'
                style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
              >
                Get Started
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
              </Link>
              <button
                className='px-6 py-3 rounded-lg font-semibold text-sm transition hover:bg-gray-100 flex items-center gap-2'
                style={{ color: '#0f172a', border: '1px solid #e2e8f0' }}
              >
                <svg
                  className='w-4 h-4'
                  fill='currentColor'
                  viewBox='0 0 20 20'
                >
                  <path d='M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z' />
                </svg>
                Watch Demo
              </button>
            </div>

            {/* Trust badges */}
            <div className='flex flex-wrap items-center gap-6'>
              <div className='flex items-center gap-2'>
                <svg
                  className='w-5 h-5'
                  fill='#2563eb'
                  viewBox='0 0 20 20'
                >
                  <path
                    fillRule='evenodd'
                    d='M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z'
                    clipRule='evenodd'
                  />
                </svg>
                <span className='text-sm' style={{ color: '#475569' }}>
                  AES-256 Encrypted Storage
                </span>
              </div>
              <div className='flex items-center gap-2'>
                <svg
                  className='w-5 h-5'
                  fill='#2563eb'
                  viewBox='0 0 20 20'
                >
                  <path
                    fillRule='evenodd'
                    d='M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z'
                    clipRule='evenodd'
                  />
                </svg>
                <span className='text-sm' style={{ color: '#475569' }}>
                  Controlled Sharing
                </span>
              </div>
              <div className='flex items-center gap-2'>
                <svg
                  className='w-5 h-5'
                  fill='#2563eb'
                  viewBox='0 0 20 20'
                >
                  <path
                    fillRule='evenodd'
                    d='M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z'
                    clipRule='evenodd'
                  />
                </svg>
                <span className='text-sm' style={{ color: '#475569' }}>
                  Audit Logs
                </span>
              </div>
            </div>
          </div>

          {/* Right: Illustration */}
          <div
            className={`flex justify-center transition-all duration-1000 delay-300 ${
              stage === 'settled'
                ? 'opacity-100 translate-x-0'
                : 'opacity-0 translate-x-8'
            }`}
          >
            <img
              src={loginIllustration}
              alt='Secure File Sharing'
              className='w-full max-w-lg'
            />
          </div>
        </div>
      </section>

      {/* Stats Row */}
      <section className='relative z-10 px-8 pb-16'>
        <div className='max-w-7xl mx-auto'>
          <div
            className='grid grid-cols-2 md:grid-cols-4 gap-6 rounded-2xl p-8'
            style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0' }}
          >
            {[
              { value: '100%', label: 'Secure Encryption' },
              { value: '10K+', label: 'Active Users' },
              { value: '1M+', label: 'Files Shared' },
              { value: '99.9%', label: 'Uptime & Reliability' },
            ].map((stat, i) => (
              <div key={i} className='text-center'>
                <p
                  className='text-3xl md:text-4xl font-bold mb-1'
                  style={{ color: '#2563eb' }}
                >
                  {stat.value}
                </p>
                <p className='text-sm' style={{ color: '#64748b' }}>
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className='relative z-10 px-8 py-16'>
        <div className='max-w-7xl mx-auto'>
          <div className='text-center mb-12'>
            <div
              className='inline-block px-3 py-1 rounded-full mb-4 text-xs font-medium tracking-wider'
              style={{ backgroundColor: '#dbeafe', color: '#1e40af' }}
            >
              WHY TRUSTSHARE
            </div>
            <h2
              className='text-3xl md:text-4xl font-bold mb-4'
              style={{ color: '#0f172a' }}
            >
              Powerful Features for{' '}
              <span style={{ color: '#2563eb' }}>Secure Collaboration</span>
            </h2>
            <p
              className='max-w-2xl mx-auto'
              style={{ color: '#64748b' }}
            >
              Everything you need to manage, protect, and share your files in
              one secure platform.
            </p>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6'>
            {[
              {
                color: '#3b82f6',
                bg: '#dbeafe',
                icon: (
                  <svg
                    className='w-6 h-6'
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
                ),
                title: 'AES-256 Encryption',
                desc: 'Your files are encrypted on the server using industry-standard AES-256 encryption.',
              },
              {
                color: '#16a34a',
                bg: '#dcfce7',
                icon: (
                  <svg
                    className='w-6 h-6'
                    fill='none'
                    stroke='currentColor'
                    strokeWidth='2'
                    viewBox='0 0 24 24'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      d='M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1'
                    />
                  </svg>
                ),
                title: 'Controlled Sharing',
                desc: 'Share files with custom permissions, expiry dates, and access restrictions.',
              },
              {
                color: '#8b5cf6',
                bg: '#ede9fe',
                icon: (
                  <svg
                    className='w-6 h-6'
                    fill='none'
                    stroke='currentColor'
                    strokeWidth='2'
                    viewBox='0 0 24 24'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      d='M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z'
                    />
                  </svg>
                ),
                title: 'Activity Monitoring',
                desc: 'Track downloads, access history, and user activity with detailed audit logs.',
              },
              {
                color: '#f59e0b',
                bg: '#fef3c7',
                icon: (
                  <svg
                    className='w-6 h-6'
                    fill='none'
                    stroke='currentColor'
                    strokeWidth='2'
                    viewBox='0 0 24 24'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      d='M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z'
                    />
                  </svg>
                ),
                title: 'Temporary Access Links',
                desc: 'Generate secure share links that automatically expire after a set time.',
              },
              {
                color: '#ef4444',
                bg: '#fee2e2',
                icon: (
                  <svg
                    className='w-6 h-6'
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
                ),
                title: 'Secure & Reliable',
                desc: 'Built with modern security standards and designed for high availability.',
              },
            ].map((feature, i) => (
              <div
                key={i}
                className='rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg'
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e2e8f0',
                }}
              >
                <div
                  className='w-12 h-12 rounded-xl flex items-center justify-center mb-4'
                  style={{ backgroundColor: feature.bg, color: feature.color }}
                >
                  {feature.icon}
                </div>
                <h3
                  className='text-base font-bold mb-2'
                  style={{ color: '#0f172a' }}
                >
                  {feature.title}
                </h3>
                <p
                  className='text-sm leading-relaxed'
                  style={{ color: '#64748b' }}
                >
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className='relative z-10 px-8 py-16'>
        <div
          className='max-w-5xl mx-auto text-center rounded-3xl px-8 py-14 relative overflow-hidden'
          style={{ backgroundColor: '#0f172a' }}
        >
          <div
            className='absolute rounded-full blur-3xl'
            style={{
              width: '400px',
              height: '400px',
              backgroundColor: '#2563eb',
              opacity: 0.4,
              top: '-100px',
              right: '-100px',
            }}
          ></div>
          <div className='relative z-10'>
            <h2
              className='text-3xl md:text-4xl font-bold mb-4'
              style={{ color: '#ffffff' }}
            >
              Ready to share securely?
            </h2>
            <p className='mb-8 text-gray-400'>
              Join TrustShare today and protect your files with
              enterprise-grade security.
            </p>
            <Link
              to='/register'
              className='inline-block px-8 py-3 rounded-lg font-semibold text-sm transition hover:opacity-90'
              style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
            >
              Create Free Account
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className='relative z-10 px-8 py-8 border-t' style={{ borderColor: '#e2e8f0' }}>
        <div className='max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-4'>
          <div className='flex items-center gap-2'>
            <div
              className='w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm'
              style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
            >
              T
            </div>
            <span
              className='font-bold'
              style={{ color: '#0f172a' }}
            >
              TrustShare
            </span>
          </div>
          <p className='text-sm' style={{ color: '#64748b' }}>
            © 2026 TrustShare. Built for secure collaboration.
          </p>
        </div>
      </footer>
            <style>{`
        @keyframes logoZoom {
          0% {
            transform: scale(0.7);
            opacity: 0;
            letter-spacing: 0.2em;
          }
          30% {
            transform: scale(1);
            opacity: 1;
            letter-spacing: 0;
          }
          70% {
            transform: scale(1);
            opacity: 1;
            letter-spacing: 0;
          }
          100% {
            transform: scale(1.15);
            opacity: 0;
            letter-spacing: 0.1em;
          }
        }

        .logo-zoom {
          animation: logoZoom 1.2s ease-in-out forwards;
        }
      `}</style>
    </div>
  );

}

export default Landing;
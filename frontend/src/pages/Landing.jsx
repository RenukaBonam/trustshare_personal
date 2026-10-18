import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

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

  const C = {
    sidebar: '#1a3a2a',
    primary: '#7f9d5c',
    accent: '#e0a82e',
    bg: '#f5f3ee',
    card: '#ffffff',
    text: '#0f172a',
    muted: '#64748b',
    border: '#e8e4dc',
    softGreen: '#e6efd8',
  };

  return (
    <div className='min-h-screen relative overflow-hidden scroll-smooth' style={{ backgroundColor: C.bg }}>
      {/* Intro overlay */}
      <div
        className={`fixed inset-0 z-50 flex items-center justify-center pointer-events-none transition-opacity duration-500 ${
          stage === 'intro' ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ backgroundColor: C.bg }}
      >
        <div className='text-6xl md:text-8xl font-bold tracking-tight logo-zoom' style={{ color: C.primary }}>
          TrustShare
        </div>
      </div>

      {/* Navbar */}
      <nav
        className={`relative z-20 px-8 py-4 flex items-center justify-between max-w-7xl mx-auto transition-opacity duration-1000 ${
          stage === 'settled' ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <Link to='/' className='flex items-center gap-2'>
          <TrustBadge size={36} bg={C.primary} ring={C.accent} ringWidth={2} />
          <span className='text-xl font-bold' style={{ color: C.text }}>
            TrustShare
          </span>
        </Link>

        <div className='hidden md:flex items-center gap-8'>
          <a href="#features" className='text-sm font-medium transition hover:opacity-70' style={{ color: C.text }}>Features</a>
          <Link to="/how-it-works" className='text-sm font-medium transition hover:opacity-70' style={{ color: C.text }}>How It Works</Link>
          <a href="#security" className='text-sm font-medium transition hover:opacity-70' style={{ color: C.text }}>Security</a>
          <a href="#" className='text-sm font-medium transition hover:opacity-70' style={{ color: C.text }}>About</a>
        </div>

        <div className='flex items-center gap-3'>
          <Link
            to='/login'
            className='text-sm font-medium transition hover:opacity-70'
            style={{ color: C.text }}
          >
            Log in
          </Link>
          <Link
            to='/register'
            className='px-5 py-2 rounded-full font-semibold text-sm transition hover:opacity-90'
            style={{ backgroundColor: C.sidebar, color: '#ffffff' }}
          >
            Get started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className='relative z-10 px-8 pt-12 pb-16'>
        <div className='max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center'>
          {/* Left */}
          <div
            className={`transition-all duration-1000 ${
              stage === 'settled' ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <div
              className='inline-flex items-center gap-2 px-3 py-1 rounded-full mb-6 text-xs font-medium'
              style={{ backgroundColor: C.softGreen, color: C.sidebar }}
            >
              <svg className='w-3 h-3' fill='currentColor' viewBox='0 0 20 20'>
                <path fillRule='evenodd' d='M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z' clipRule='evenodd' />
              </svg>
              Zero-knowledge encryption
            </div>

            <h1 className='text-5xl md:text-6xl font-bold leading-tight mb-6' style={{ color: C.sidebar }}>
              Share files.
              <br />
              Keep them yours.
            </h1>

            <p className='text-lg mb-8 max-w-lg' style={{ color: C.muted }}>
              End-to-end encrypted sharing with expiring links, access control, and a full audit trail.
            </p>

            <div className='flex items-center gap-4 mb-8'>
              <Link
                to='/register'
                className='px-6 py-3 rounded-full font-semibold text-sm transition hover:opacity-90'
                style={{ backgroundColor: C.sidebar, color: '#ffffff' }}
              >
                Start free
              </Link>
              <Link
                to="/how-it-works"
                className='px-6 py-3 rounded-full font-semibold text-sm transition hover:bg-white flex items-center gap-2'
                style={{ color: C.sidebar, border: `1.5px solid ${C.sidebar}` }}
              >
                See how it works
              </Link>
            </div>

            {/* Trust indicators */}
            <div className='flex flex-wrap items-center gap-6'>
              {['AES-256', 'Zero-knowledge', 'GDPR ready'].map((label, i) => (
                <div key={i} className='flex items-center gap-2'>
                  <svg className='w-4 h-4' fill='none' stroke={C.primary} strokeWidth='2.5' viewBox='0 0 24 24'>
                    <path strokeLinecap='round' strokeLinejoin='round' d='M5 13l4 4L19 7' />
                  </svg>
                  <span className='text-sm' style={{ color: C.muted }}>
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Feature card mock */}
          <div
            className={`relative transition-all duration-1000 delay-300 ${
              stage === 'settled' ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-8'
            }`}
          >
            <div
              className='absolute rounded-full blur-2xl'
              style={{
                width: '500px',
                height: '500px',
                backgroundColor: C.softGreen,
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                opacity: 0.9,
              }}
            ></div>

            <div className='relative z-10 flex flex-col gap-4 items-center'>
              <div
                className='w-full max-w-md rounded-2xl p-5 shadow-xl'
                style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}
              >
                <div className='flex items-start justify-between mb-4'>
                  <div className='flex items-center gap-3'>
                    <div
                      className='w-10 h-10 rounded-lg flex items-center justify-center'
                      style={{ backgroundColor: C.softGreen }}
                    >
                      <svg className='w-5 h-5' fill='none' stroke={C.sidebar} strokeWidth='2' viewBox='0 0 24 24'>
                        <path strokeLinecap='round' strokeLinejoin='round' d='M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' />
                      </svg>
                    </div>
                    <div>
                      <p className='font-semibold text-sm' style={{ color: C.text }}>
                        Contract_Q4.pdf
                      </p>
                      <p className='text-xs' style={{ color: C.muted }}>
                        2.4 MB
                      </p>
                    </div>
                  </div>
                  <span
                    className='px-2 py-1 rounded-full text-[10px] font-semibold'
                    style={{ backgroundColor: C.softGreen, color: C.sidebar }}
                  >
                    Encrypted
                  </span>
                </div>

                <div className='flex items-center justify-between text-xs mb-2'>
                  <span style={{ color: C.muted }}>Link expires</span>
                  <span style={{ color: C.text, fontWeight: 600 }}>23h</span>
                </div>
                <div className='w-full rounded-full h-1.5 overflow-hidden' style={{ backgroundColor: C.border }}>
                  <div className='h-full rounded-full' style={{ width: '60%', backgroundColor: C.sidebar }}></div>
                </div>
                <p className='text-right text-[10px] mt-1' style={{ color: C.muted }}>
                  41m remaining
                </p>
              </div>

              <div
                className='px-4 py-2 rounded-full shadow-md text-xs font-medium'
                style={{ backgroundColor: C.accent, color: C.sidebar }}
              >
                Priya opened this file
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3-feature banner (dark green) */}
      <section id="security" className='relative z-10 px-8 pb-16'>
        <div className='max-w-7xl mx-auto'>
          <div
            className='grid grid-cols-1 md:grid-cols-3 gap-8 rounded-3xl p-10'
            style={{ backgroundColor: C.sidebar }}
          >
            {[
              {
                title: 'Client-side keys',
                desc: 'Only you hold the keys',
                icon: (
                  <svg className='w-5 h-5' fill='none' stroke={C.accent} strokeWidth='2' viewBox='0 0 24 24'>
                    <path strokeLinecap='round' strokeLinejoin='round' d='M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z' />
                  </svg>
                ),
              },
              {
                title: 'Encrypted uploads',
                desc: 'Files secured before storage',
                icon: (
                  <svg className='w-5 h-5' fill='none' stroke={C.accent} strokeWidth='2' viewBox='0 0 24 24'>
                    <path strokeLinecap='round' strokeLinejoin='round' d='M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12' />
                  </svg>
                ),
              },
              {
                title: 'Audit trail',
                desc: 'Know who opened what',
                icon: (
                  <svg className='w-5 h-5' fill='none' stroke={C.accent} strokeWidth='2' viewBox='0 0 24 24'>
                    <path strokeLinecap='round' strokeLinejoin='round' d='M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2' />
                  </svg>
                ),
              },
            ].map((f, i) => (
              <div key={i}>
                <div className='mb-3'>{f.icon}</div>
                <h3 className='text-white font-bold mb-1'>{f.title}</h3>
                <p className='text-sm' style={{ color: '#8a9c7a' }}>
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className='relative z-10 px-8 py-16'>
        <div className='max-w-7xl mx-auto'>
          <div className='text-center mb-12'>
            <div
              className='inline-block px-3 py-1 rounded-full mb-4 text-xs font-medium tracking-wider'
              style={{ backgroundColor: C.softGreen, color: C.sidebar }}
            >
              WHY TRUSTSHARE
            </div>
            <h2 className='text-3xl md:text-4xl font-bold mb-4' style={{ color: C.sidebar }}>
              Powerful features for{' '}
              <span style={{ color: C.primary }}>secure collaboration</span>
            </h2>
            <p className='max-w-2xl mx-auto' style={{ color: C.muted }}>
              Everything you need to manage, protect, and share your files in one secure platform.
            </p>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4'>
            {[
              {
                bg: C.softGreen,
                color: C.sidebar,
                icon: (
                  <svg className='w-6 h-6' fill='none' stroke='currentColor' strokeWidth='2' viewBox='0 0 24 24'>
                    <path strokeLinecap='round' strokeLinejoin='round' d='M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z' />
                  </svg>
                ),
                title: 'AES-256 Encryption',
                desc: 'Your files are encrypted on the server using industry-standard AES-256.',
              },
              {
                bg: '#fdf0d5',
                color: '#c8941f',
                icon: (
                  <svg className='w-6 h-6' fill='none' stroke='currentColor' strokeWidth='2' viewBox='0 0 24 24'>
                    <path strokeLinecap='round' strokeLinejoin='round' d='M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1' />
                  </svg>
                ),
                title: 'Controlled Sharing',
                desc: 'Share files with custom permissions, expiry dates, and access restrictions.',
              },
              {
                bg: C.softGreen,
                color: C.sidebar,
                icon: (
                  <svg className='w-6 h-6' fill='none' stroke='currentColor' strokeWidth='2' viewBox='0 0 24 24'>
                    <path strokeLinecap='round' strokeLinejoin='round' d='M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' />
                  </svg>
                ),
                title: 'Activity Monitoring',
                desc: 'Track downloads, access history, and user activity with detailed audit logs.',
              },
              {
                bg: '#fdf0d5',
                color: '#c8941f',
                icon: (
                  <svg className='w-6 h-6' fill='none' stroke='currentColor' strokeWidth='2' viewBox='0 0 24 24'>
                    <path strokeLinecap='round' strokeLinejoin='round' d='M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z' />
                  </svg>
                ),
                title: 'Role-Based Access',
                desc: 'User and admin roles with secure permission controls.',
              },
              {
                bg: C.softGreen,
                color: C.sidebar,
                icon: (
                  <svg className='w-6 h-6' fill='none' stroke='currentColor' strokeWidth='2' viewBox='0 0 24 24'>
                    <path strokeLinecap='round' strokeLinejoin='round' d='M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z' />
                  </svg>
                ),
                title: 'Secure & Reliable',
                desc: 'Built with modern security standards and designed for high availability.',
              },
            ].map((feature, i) => (
              <div
                key={i}
                className='rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg'
                style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}
              >
                <div
                  className='w-11 h-11 rounded-xl flex items-center justify-center mb-4'
                  style={{ backgroundColor: feature.bg, color: feature.color }}
                >
                  {feature.icon}
                </div>
                <h3 className='text-base font-bold mb-2' style={{ color: C.text }}>
                  {feature.title}
                </h3>
                <p className='text-sm leading-relaxed' style={{ color: C.muted }}>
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
          style={{ backgroundColor: C.sidebar }}
        >
          <div
            className='absolute rounded-full blur-3xl'
            style={{
              width: '400px',
              height: '400px',
              backgroundColor: C.primary,
              opacity: 0.3,
              top: '-100px',
              right: '-100px',
            }}
          ></div>
          <div className='relative z-10'>
            <h2 className='text-3xl md:text-4xl font-bold mb-4 text-white'>
              Ready to share securely?
            </h2>
            <p className='mb-8' style={{ color: '#8a9c7a' }}>
              Join TrustShare today and protect your files with enterprise-grade security.
            </p>
            <Link
              to='/register'
              className='inline-block px-8 py-3 rounded-full font-semibold text-sm transition hover:opacity-90'
              style={{ backgroundColor: C.accent, color: C.sidebar }}
            >
              Create free account
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className='relative z-10 px-8 py-8 border-t' style={{ borderColor: C.border }}>
        <div className='max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-4'>
          <div className='flex items-center gap-2'>
            <TrustBadge size={28} bg={C.primary} ring={C.accent} ringWidth={1.5} />
            <span className='font-bold' style={{ color: C.text }}>
              TrustShare
            </span>
          </div>
          <p className='text-sm' style={{ color: C.muted }}>
            © 2026 TrustShare. Built for secure collaboration.
          </p>
        </div>
      </footer>

      {/* Intro animation */}
      <style>{`
        @keyframes logoZoom {
          0% { transform: scale(0.7); opacity: 0; letter-spacing: 0.2em; }
          30% { transform: scale(1); opacity: 1; letter-spacing: 0; }
          70% { transform: scale(1); opacity: 1; letter-spacing: 0; }
          100% { transform: scale(1.15); opacity: 0; letter-spacing: 0.1em; }
        }
        .logo-zoom { animation: logoZoom 1.2s ease-in-out forwards; }
      `}</style>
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

export default Landing;
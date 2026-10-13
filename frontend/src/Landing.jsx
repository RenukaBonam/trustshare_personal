import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

let hasAnimatedThisSession = false;
function Landing() {
  const [stage, setStage] = useState(() => {
    const isFreshLoad = sessionStorage.getItem('trustshare_navigated') !== 'true';
    return isFreshLoad ? 'intro' : 'settled';
  });

  useEffect(() => {
    sessionStorage.setItem('trustshare_navigated', 'true');

    if (stage === 'intro') {
      const timer = setTimeout(() => setStage('settled'), 1600);
      return () => clearTimeout(timer);
    }
  }, []);

  return (
    <div
      className='min-h-screen relative overflow-hidden'
      style={{ backgroundColor: '#faf6f2' }}
    >
      <div className='absolute inset-0 overflow-hidden pointer-events-none'>
        <div className='blob blob-1'></div>
        <div className='blob blob-2'></div>
        <div className='blob blob-3'></div>
      </div>

      <nav
        className='fixed top-0 left-0 right-0 z-20 px-8 py-4 flex items-center justify-between'
        style={{ backgroundColor: 'rgba(250, 246, 242, 0.7)', backdropFilter: 'blur(12px)' }}
      >
        <div className='flex items-center gap-2'>
          <div
            className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-xl transition-all duration-700 ${
              stage === 'settled' ? 'opacity-100 scale-100' : 'opacity-0 scale-0'
            }`}
            style={{ backgroundColor: '#683b2b', color: '#faf6f2' }}
          >
            T
          </div>
          <div
            className={`transition-all duration-700 delay-200 ${
              stage === 'settled' ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <h1 className='text-xl font-bold' style={{ color: '#683b2b' }}>
              TrustShare
            </h1>
            <p className='text-xs -mt-1' style={{ color: '#d49e8d' }}>
              Secure File Sharing
            </p>
          </div>
        </div>

        <div
          className={`flex items-center gap-4 transition-opacity duration-700 delay-500 ${
            stage === 'settled' ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <Link
            to='/login'
            className='font-medium hover:opacity-70 transition'
            style={{ color: '#683b2b' }}
          >
            Sign In
          </Link>
          <Link
            to='/register'
            className='px-5 py-2 rounded-lg font-medium transition hover:opacity-90'
            style={{ backgroundColor: '#683b2b', color: '#faf6f2' }}
          >
            Get Started
          </Link>
        </div>
      </nav>

      <div
        className={`fixed inset-0 z-30 flex items-center justify-center pointer-events-none transition-all duration-700 ${
          stage === 'intro' ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div
          className='text-8xl font-bold tracking-tight logo-zoom'
          style={{ color: '#683b2b' }}
        >
          TrustShare
        </div>
      </div>

      <section className='relative z-10 px-8 pt-32 pb-24'>
        <div className='max-w-5xl mx-auto text-center'>
          <div
            className={`transition-all duration-1000 delay-700 ${
              stage === 'settled'
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 translate-y-8'
            }`}
          >
            <h1
              className='text-5xl md:text-6xl font-bold mb-6 leading-tight'
              style={{ color: '#683b2b' }}
            >
              Share Files{' '}
              <span className='relative inline-block'>
                <span style={{ color: '#d49e8d' }}>Securely</span>
                <span
                  className='absolute -bottom-2 left-0 w-full h-1 rounded-full'
                  style={{ backgroundColor: '#d49e8d', opacity: 0.4 }}
                ></span>
              </span>{' '}
              with Anyone
            </h1>

            <p
              className='text-xl mb-10 max-w-2xl mx-auto leading-relaxed'
              style={{ color: '#683b2b', opacity: 0.7 }}
            >
              Encrypted file storage, temporary sharing links, and complete
              audit trails. Built for teams that take security seriously.
            </p>

            <div className='flex items-center justify-center gap-4'>
              <Link
                to='/register'
                className='px-8 py-3 rounded-lg font-semibold text-lg transition hover:opacity-90 hover:scale-105'
                style={{ backgroundColor: '#683b2b', color: '#faf6f2' }}
              >
                Get Started Free
              </Link>
              <Link
                to='/login'
                className='px-8 py-3 rounded-lg font-semibold text-lg transition hover:scale-105 border-2'
                style={{
                  backgroundColor: 'transparent',
                  color: '#683b2b',
                  borderColor: '#683b2b',
                }}
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className='relative z-10 px-8 py-20'>
        <div className='max-w-6xl mx-auto'>
          <h2
            className='text-3xl font-bold text-center mb-4'
            style={{ color: '#683b2b' }}
          >
            Why TrustShare?
          </h2>
          <p
            className='text-center mb-14 max-w-xl mx-auto'
            style={{ color: '#683b2b', opacity: 0.6 }}
          >
            Everything you need for secure file collaboration
          </p>

          <div className='grid grid-cols-1 md:grid-cols-3 gap-8'>
            {[
              {
                icon: (
                  <svg className='w-6 h-6' fill='none' stroke='currentColor' strokeWidth='2' viewBox='0 0 24 24'>
                    <path strokeLinecap='round' strokeLinejoin='round' d='M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z' />
                  </svg>
                ),
                title: 'AES-256 Encryption',
                desc: 'Every file is encrypted before storage. Your data stays protected at all times.',
              },
              {
                icon: (
                  <svg className='w-6 h-6' fill='none' stroke='currentColor' strokeWidth='2' viewBox='0 0 24 24'>
                    <path strokeLinecap='round' strokeLinejoin='round' d='M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1' />
                  </svg>
                ),
                title: 'Secure Sharing',
                desc: 'Share files with temporary links that automatically expire. Full control over access.',
              },
              {
                icon: (
                  <svg className='w-6 h-6' fill='none' stroke='currentColor' strokeWidth='2' viewBox='0 0 24 24'>
                    <path strokeLinecap='round' strokeLinejoin='round' d='M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4' />
                  </svg>
                ),
                title: 'Audit Logging',
                desc: 'Every action tracked. Know exactly who accessed what and when.',
              },
            ].map((feature, i) => (
              <div
                key={i}
                className='rounded-2xl p-8 transition-all duration-500 hover:-translate-y-2 hover:shadow-xl'
                style={{
                  backgroundColor: '#faf6f2',
                  border: '1px solid #ded1bd',
                }}
              >
                <div
                  className='w-12 h-12 rounded-xl flex items-center justify-center mb-4'
                  style={{ backgroundColor: '#ded1bd', color: '#683b2b' }}
                >
                  {feature.icon}
                </div>
                <h3
                  className='text-xl font-bold mb-2'
                  style={{ color: '#683b2b' }}
                >
                  {feature.title}
                </h3>
                <p style={{ color: '#683b2b', opacity: 0.7 }}>{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className='relative z-10 px-8 py-16'>
        <div
          className='max-w-3xl mx-auto text-center rounded-3xl px-8 py-14'
          style={{ backgroundColor: '#683b2b' }}
        >
          <h2 className='text-3xl font-bold mb-4' style={{ color: '#faf6f2' }}>
            Ready to share securely?
          </h2>
          <p className='mb-8' style={{ color: '#ded1bd' }}>
            Join TrustShare today and protect your files.
          </p>
          <Link
            to='/register'
            className='inline-block px-8 py-3 rounded-lg font-semibold text-lg transition hover:scale-105'
            style={{ backgroundColor: '#d49e8d', color: '#683b2b' }}
          >
            Create Free Account
          </Link>
        </div>
      </section>

      <footer
        className='relative z-10 px-8 py-6 text-center text-sm'
        style={{ color: '#683b2b', opacity: 0.5 }}
      >
        © 2026 TrustShare. Built for secure collaboration.
      </footer>

      <style>{`
        @keyframes logoZoom {
          0% {
            transform: scale(0.6);
            opacity: 0;
            letter-spacing: 0.3em;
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
            transform: scale(1.1);
            opacity: 0;
            letter-spacing: 0.1em;
          }
        }

        .logo-zoom {
          animation: logoZoom 1.6s ease-in-out forwards;
        }

        @keyframes floatBlob1 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(60px, -40px) scale(1.15); }
        }
        @keyframes floatBlob2 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(-50px, 60px) scale(1.1); }
        }
        @keyframes floatBlob3 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(40px, 40px) scale(0.9); }
        }

        .blob {
          position: absolute;
          border-radius: 50%;
          filter: blur(80px);
          opacity: 0.5;
        }

        .blob-1 {
          width: 400px;
          height: 400px;
          background-color: #d49e8d;
          top: 10%;
          left: 10%;
          animation: floatBlob1 14s ease-in-out infinite;
        }

        .blob-2 {
          width: 500px;
          height: 500px;
          background-color: #ded1bd;
          top: 40%;
          right: 5%;
          animation: floatBlob2 18s ease-in-out infinite;
        }

        .blob-3 {
          width: 350px;
          height: 350px;
          background-color: #d49e8d;
          bottom: 5%;
          left: 40%;
          animation: floatBlob3 16s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}

export default Landing;
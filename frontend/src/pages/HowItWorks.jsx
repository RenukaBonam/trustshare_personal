import { Link } from 'react-router-dom';

function HowItWorks() {
  const steps = [
    {
      id: 1,
      title: 'Upload Securely',
      desc: 'Users upload files through our encrypted frontend. Every file is validated for size and type before it touches the server.',
      color: '#7f9d5c',
    },
    {
      id: 2,
      title: 'AES-256 Encryption',
      desc: 'The FastAPI backend generates a unique encryption key for the file and encrypts the data before it is stored.',
      color: '#e0a82e',
    },
    {
      id: 3,
      title: 'Secure Storage',
      desc: 'Encrypted files are stored on the server (AWS S3 in production). The metadata is saved in PostgreSQL.',
      color: '#3b82f6',
    },
    {
      id: 4,
      title: 'Controlled Sharing',
      desc: 'Users generate secure links with optional expiry times. Admins can monitor activity and manage roles.',
      color: '#8b5cf6',
    },
    {
      id: 5,
      title: 'Audit & Monitor',
      desc: 'Every download and login is tracked in MongoDB, providing a complete audit trail for system administrators.',
      color: '#ef4444',
    },
  ];

  return (
    <div className='min-h-screen' style={{ backgroundColor: '#f9f7f2' }}>
      {/* Navbar */}
      <nav className='bg-white shadow-sm px-8 py-4 flex items-center justify-between sticky top-0 z-20'>
        <Link to='/' className='flex items-center gap-2'>
          <div className='w-8 h-8 rounded-lg flex items-center justify-center font-bold text-white' style={{ backgroundColor: '#7f9d5c' }}>
            T
          </div>
          <span className='text-xl font-bold' style={{ color: '#1a2b1a' }}>TrustShare</span>
        </Link>
        <div className='flex items-center gap-4'>
          <Link to='/' className='text-sm font-medium hover:opacity-70' style={{ color: '#1a2b1a' }}>← Back to Home</Link>
          <Link to='/register' className='px-5 py-2 rounded-full font-semibold text-sm text-white' style={{ backgroundColor: '#2d4a2f' }}>
            Get started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className='px-8 py-16 text-center max-w-4xl mx-auto'>
        <h1 className='text-4xl md:text-5xl font-bold mb-4' style={{ color: '#1a2b1a' }}>
          How <span style={{ color: '#7f9d5c' }}>TrustShare</span> Works
        </h1>
        <p className='text-lg' style={{ color: '#7a8a72' }}>
          From upload to secure sharing, here is the lifecycle of your files.
        </p>
      </section>

      {/* Workflow Visualization */}
      <section className='px-8 pb-20 max-w-5xl mx-auto'>
        <div className='relative'>
          <div className='hidden md:block absolute left-1/2 transform -translate-x-1/2 top-0 bottom-0 w-1 rounded-full' style={{ backgroundColor: '#e8e5dc' }}></div>

          <div className='space-y-12'>
            {steps.map((step, index) => {
              const isEven = index % 2 === 0;
              return (
                <div key={step.id} className={`flex flex-col md:flex-row items-center justify-between w-full ${isEven ? 'md:flex-row-reverse' : ''}`}>
                  <div className='w-full md:w-5/12 mb-4 md:mb-0'>
                    <div className='bg-white p-6 rounded-2xl shadow-lg border' style={{ borderColor: '#e8e5dc' }}>
                      <div className='flex items-center gap-3 mb-2'>
                        <span className='text-sm font-bold px-2 py-1 rounded-md text-white' style={{ backgroundColor: step.color }}>
                          Step {step.id}
                        </span>
                        <h3 className='text-xl font-bold' style={{ color: '#1a2b1a' }}>{step.title}</h3>
                      </div>
                      <p className='text-sm leading-relaxed' style={{ color: '#7a8a72' }}>
                        {step.desc}
                      </p>
                    </div>
                  </div>
                  <div className='w-full md:w-2/12 flex justify-center z-10'>
                    <div className='w-12 h-12 rounded-full border-4 border-white flex items-center justify-center font-bold text-white shadow-md' style={{ backgroundColor: step.color }}>
                      {step.id}
                    </div>
                  </div>
                  <div className='hidden md:block w-5/12'></div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className='px-8 py-16 text-center'>
        <div className='max-w-3xl mx-auto rounded-3xl p-10' style={{ backgroundColor: '#2d4a2f' }}>
          <h2 className='text-2xl font-bold text-white mb-4'>Ready to secure your files?</h2>
          <Link to='/register' className='inline-block px-8 py-3 rounded-full font-semibold transition hover:opacity-90' style={{ backgroundColor: '#e8c98a', color: '#4a3618' }}>
            Create an Account
          </Link>
        </div>
      </section>
    </div>
  );
}

export default HowItWorks;
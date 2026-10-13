import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import UploadModel from '../components/UploadModel';

function Dashboard() {
  const navigate = useNavigate();
  const [isModelOpen, setIsModelOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [files, setFiles] = useState([
    { id: 1, name: 'project-report.pdf', size: '2.4MB', date: '2026-10-11' },
    { id: 2, name: 'presentation.pptx', size: '5.1MB', date: '2026-10-10' },
    { id: 3, name: 'notes.docx', size: '245KB', date: '2026-10-09' },
  ]);
  const [search, setSearch] = useState('');

  const handleLogout = () => {
    navigate('/login');
  };

  const handleUpload = (newFile) => {
    setFiles([newFile, ...files]);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure?')) {
      setFiles(files.filter((f) => f.id !== id));
    }
  };

  const handleDownload = (file) => {
    const blob = new Blob([`This is a demo of download of : ${file.name}`], {
      type: 'text/plain',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const filteredFiles = files.filter((f) =>
    f.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className='min-h-screen flex' style={{ backgroundColor: '#faf6f2' }}>
      {/* Sidebar */}
      <aside
        className={`${sidebarOpen ? 'w-64' : 'w-20'} flex flex-col transition-all duration-300`}
        style={{ backgroundColor: '#683b2b' }}
      >
        {/* Header with toggle */}
        <div
          className='p-4 flex items-center justify-between'
          style={{ borderBottom: '1px solid rgba(222, 209, 189, 0.2)' }}
        >
          {sidebarOpen && (
            <div>
              <h1 className='text-2xl font-bold' style={{ color: '#faf6f2' }}>
                TrustShare
              </h1>
              <p
                className='text-xs mt-1'
                style={{ color: '#d49e8d' }}
              >
                Secure File Sharing
              </p>
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className='text-2xl leading-none transition hover:opacity-70'
            style={{ color: '#faf6f2' }}
            title='Toggle Sidebar'
          >
            ☰
          </button>
        </div>

        <nav className='flex-1 p-4 space-y-2'>
          <button
            className='w-full text-left px-4 py-2 rounded-lg font-medium flex items-center gap-3 transition'
            style={{ backgroundColor: '#d49e8d', color: '#683b2b' }}
          >
            <svg
              className='w-5 h-5 shrink-0'
              fill='none'
              stroke='currentColor'
              strokeWidth='2'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                d='M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z'
              />
            </svg>
            {sidebarOpen && 'My Files'}
          </button>

          <button
            className='w-full text-left px-4 py-2 rounded-lg flex items-center gap-3 transition hover:opacity-80'
            style={{ color: '#faf6f2' }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.backgroundColor = 'rgba(212, 158, 141, 0.2)')
            }
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <svg
              className='w-5 h-5 shrink-0'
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
            {sidebarOpen && 'Share Links'}
          </button>

          <button
            className='w-full text-left px-4 py-2 rounded-lg flex items-center gap-3 transition'
            style={{ color: '#faf6f2' }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.backgroundColor = 'rgba(212, 158, 141, 0.2)')
            }
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <svg
              className='w-5 h-5 shrink-0'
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
            {sidebarOpen && 'Activity'}
          </button>

          <button
            className='w-full text-left px-4 py-2 rounded-lg flex items-center gap-3 transition'
            style={{ color: '#faf6f2' }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.backgroundColor = 'rgba(212, 158, 141, 0.2)')
            }
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <svg
              className='w-5 h-5 shrink-0'
              fill='none'
              stroke='currentColor'
              strokeWidth='2'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                d='M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z'
              />
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                d='M15 12a3 3 0 11-6 0 3 3 0 016 0z'
              />
            </svg>
            {sidebarOpen && 'Settings'}
          </button>
        </nav>

        <div className='p-4' style={{ borderTop: '1px solid rgba(222, 209, 189, 0.2)' }}>
          <button
            onClick={handleLogout}
            className='w-full text-left px-4 py-2 rounded-lg flex items-center gap-3 transition'
            style={{ color: '#d49e8d' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(212, 158, 141, 0.2)';
              e.currentTarget.style.color = '#faf6f2';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = '#d49e8d';
            }}
          >
            <svg
              className='w-5 h-5 shrink-0'
              fill='none'
              stroke='currentColor'
              strokeWidth='2'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                d='M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1'
              />
            </svg>
            {sidebarOpen && 'Logout'}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className='flex-1 flex flex-col'>
        <header
          className='px-6 py-4 flex items-center justify-between'
          style={{
            backgroundColor: 'rgba(250, 246, 242, 0.9)',
            backdropFilter: 'blur(12px)',
            borderBottom: '1px solid #ded1bd',
          }}
        >
          <input
            type='text'
            placeholder='Search files...'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className='w-96 px-4 py-2 rounded-lg focus:outline-none transition'
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid #ded1bd',
              color: '#683b2b',
            }}
            onFocus={(e) => (e.target.style.borderColor = '#d49e8d')}
            onBlur={(e) => (e.target.style.borderColor = '#ded1bd')}
          />
          <div className='flex items-center gap-3'>
            <span className='text-sm' style={{ color: '#683b2b', opacity: 0.7 }}>
              Welcome
            </span>
            <div
              className='w-10 h-10 rounded-full flex items-center justify-center font-bold'
              style={{ backgroundColor: '#683b2b', color: '#faf6f2' }}
            >
              R
            </div>
          </div>
        </header>

        <div className='p-6 flex-1'>
          <div className='grid grid-cols-3 gap-4 mb-6'>
            <div
              className='rounded-xl p-5'
              style={{ backgroundColor: '#ffffff', border: '1px solid #ded1bd' }}
            >
              <p className='text-sm' style={{ color: '#683b2b', opacity: 0.6 }}>
                Total Files
              </p>
              <p className='text-2xl font-bold' style={{ color: '#683b2b' }}>
                {files.length}
              </p>
            </div>
            <div
              className='rounded-xl p-5'
              style={{ backgroundColor: '#ffffff', border: '1px solid #ded1bd' }}
            >
              <p className='text-sm' style={{ color: '#683b2b', opacity: 0.6 }}>
                Storage Used
              </p>
              <p className='text-2xl font-bold' style={{ color: '#683b2b' }}>
                7.7MB
              </p>
            </div>
            <div
              className='rounded-xl p-5'
              style={{ backgroundColor: '#ffffff', border: '1px solid #ded1bd' }}
            >
              <p className='text-sm' style={{ color: '#683b2b', opacity: 0.6 }}>
                Shared Links
              </p>
              <p className='text-2xl font-bold' style={{ color: '#683b2b' }}>
                0
              </p>
            </div>
          </div>

          <div
            className='rounded-xl'
            style={{ backgroundColor: '#ffffff', border: '1px solid #ded1bd' }}
          >
            <div
              className='p-5 flex items-center justify-between'
              style={{ borderBottom: '1px solid #ded1bd' }}
            >
              <h2 className='text-lg font-bold' style={{ color: '#683b2b' }}>
                My Files
              </h2>
              <button
                onClick={() => setIsModelOpen(true)}
                className='px-4 py-2 rounded-lg font-medium transition hover:opacity-90 hover:scale-[1.02]'
                style={{ backgroundColor: '#683b2b', color: '#faf6f2' }}
              >
                Upload File
              </button>
            </div>

            <table className='w-full'>
              <thead style={{ backgroundColor: '#faf6f2' }}>
                <tr
                  className='text-left text-xs uppercase'
                  style={{ color: '#683b2b', opacity: 0.6 }}
                >
                  <th className='px-5 py-3'>Name</th>
                  <th className='px-5 py-3'>Size</th>
                  <th className='px-5 py-3'>Uploaded</th>
                  <th className='px-5 py-3'>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredFiles.map((file) => (
                  <tr
                    key={file.id}
                    className='transition'
                    style={{ borderTop: '1px solid #ded1bd' }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.backgroundColor = '#faf6f2')
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.backgroundColor = 'transparent')
                    }
                  >
                    <td
                      className='px-5 py-3 font-medium'
                      style={{ color: '#683b2b' }}
                    >
                      {file.name}
                    </td>
                    <td className='px-5 py-3' style={{ color: '#683b2b', opacity: 0.7 }}>
                      {file.size}
                    </td>
                    <td className='px-5 py-3' style={{ color: '#683b2b', opacity: 0.7 }}>
                      {file.date}
                    </td>
                    <td className='px-5 py-3 space-x-2'>
                      <button
                        onClick={() => handleDownload(file)}
                        className='hover:underline text-sm font-medium'
                        style={{ color: '#d49e8d' }}
                      >
                        Download
                      </button>
                      <button
                        onClick={() => handleDelete(file.id)}
                        className='hover:underline text-sm font-medium'
                        style={{ color: '#b94141' }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredFiles.length === 0 && (
              <p
                className='text-center py-8'
                style={{ color: '#683b2b', opacity: 0.5 }}
              >
                No files found
              </p>
            )}
          </div>
        </div>
      </main>

      <UploadModel
        isOpen={isModelOpen}
        onClose={() => setIsModelOpen(false)}
        onUpload={handleUpload}
      />
    </div>
  );
}

export default Dashboard;
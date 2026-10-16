import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import UploadModal from '../components/UploadModal';
import { FileTypesChart, UploadActivityChart, DownloadActivityChart } from '../components/DashboardCharts';
import { authAPI } from '../api/auth';
import { filesAPI } from '../api/files';

function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(authAPI.getStoredUser());
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [files, setFiles] = useState([]);
  const [loadingFiles, setLoadingFiles] = useState(true);
  const [search, setSearch] = useState('');

  const STORAGE_QUOTA_MB = 100;

  useEffect(() => {
    const verifyAuth = async () => {
      if (!authAPI.isLoggedIn()) {
        navigate('/login', { replace: true });
        return;
      }

      try {
        const userData = await authAPI.getMe();
        setUser(userData);
      } catch (err) {
        authAPI.logout();
        navigate('/login', { replace: true });
      } finally {
        setCheckingAuth(false);
      }
    };

    verifyAuth();
  }, [navigate]);

  useEffect(() => {
    if (checkingAuth) return;

    const fetchFiles = async () => {
      try {
        const data = await filesAPI.list();
        setFiles(data);
      } catch (err) {
        console.error('Failed to fetch files:', err);
      } finally {
        setLoadingFiles(false);
      }
    };

    fetchFiles();
  }, [checkingAuth]);

  const handleLogout = () => {
    authAPI.logout();
    navigate('/login', { replace: true });
  };

  const handleUpload = async (backendFile) => {
    try {
      const uploaded = await filesAPI.upload(backendFile);
      const data = await filesAPI.list();
      setFiles(data);
      return uploaded;
    } catch (err) {
      console.error('Upload failed:', err);
      throw err;
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this file?')) return;

    try {
      await filesAPI.delete(id);
      setFiles(files.filter((f) => f.id !== id));
    } catch (err) {
      console.error('Delete failed:', err);
      alert('Failed to delete file');
    }
  };

  const handleDownload = async (file) => {
    try {
      await filesAPI.download(file.id);

      const data = await filesAPI.list();
      setFiles(data);

      const blob = new Blob(
        [
          `Download from TrustShare\n\nFilename: ${file.original_name}\nUploaded: ${file.uploaded_at}\n\nFull file download will be available with the encryption milestone.`,
        ],
        { type: 'text/plain' }
        );
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = file.original_name + '.info.txt';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      } catch (err) {
        console.error('Download failed:', err);
      }
  };
  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
  };

  const formatDate = (isoString) => {
    return new Date(isoString).toISOString().split('T')[0];
  };

  const filteredFiles = files.filter((f) =>
    f.original_name.toLowerCase().includes(search.toLowerCase())
  );

  const totalStorage = files.reduce((sum, f) => sum + (f.file_size || 0), 0);

  if (checkingAuth) {
    return (
      <div
        className='min-h-screen flex items-center justify-center'
        style={{ backgroundColor: '#f8fafc' }}
      >
        <div className='text-center'>
          <div
            className='w-12 h-12 rounded-lg flex items-center justify-center font-bold text-2xl mx-auto mb-4 animate-pulse'
            style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
          >
            T
          </div>
          <p className='text-sm' style={{ color: '#64748b' }}>
            Loading...
          </p>
        </div>
      </div>
    );
  }

  const usedMB = totalStorage / (1024 * 1024);
  const storagePercent = Math.min((usedMB / STORAGE_QUOTA_MB) * 100, 100);
  const storageColor =
    storagePercent > 90 ? '#ef4444' : storagePercent > 70 ? '#f59e0b' : '#16a34a';

  return (
    <div className='min-h-screen flex' style={{ backgroundColor: '#f8fafc' }}>
      <aside
        className={`${sidebarOpen ? 'w-64' : 'w-20'} flex flex-col transition-all duration-300`}
        style={{ backgroundColor: '#0f172a' }}
      >
        <div
          className='p-4 flex items-center justify-between'
          style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.15)' }}
        >
          {sidebarOpen && (
            <div className='flex items-center gap-2'>
              <div
                className='w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm'
                style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
              >
                T
              </div>
              <span className='text-lg font-bold text-white'>TrustShare</span>
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className='text-xl leading-none transition hover:opacity-70'
            style={{ color: '#94a3b8' }}
            title='Toggle Sidebar'
          >
            ☰
          </button>
        </div>

        <nav className='flex-1 p-4 space-y-1.5'>
          <button
            className='w-full text-left px-3 py-2.5 rounded-lg font-medium flex items-center gap-3 text-sm transition'
            style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
          >
            <svg className='w-5 h-5 shrink-0' fill='none' stroke='currentColor' strokeWidth='2' viewBox='0 0 24 24'>
              <path strokeLinecap='round' strokeLinejoin='round' d='M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z' />
            </svg>
            {sidebarOpen && 'My Files'}
          </button>
          <button
            className='w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-3 text-sm transition'
            style={{ color: '#cbd5e1' }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(37, 99, 235, 0.15)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <svg className='w-5 h-5 shrink-0' fill='none' stroke='currentColor' strokeWidth='2' viewBox='0 0 24 24'>
              <path strokeLinecap='round' strokeLinejoin='round' d='M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1' />
            </svg>
            {sidebarOpen && 'Share Links'}
          </button>
          <button
            className='w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-3 text-sm transition'
            style={{ color: '#cbd5e1' }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(37, 99, 235, 0.15)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <svg className='w-5 h-5 shrink-0' fill='none' stroke='currentColor' strokeWidth='2' viewBox='0 0 24 24'>
              <path strokeLinecap='round' strokeLinejoin='round' d='M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' />
            </svg>
            {sidebarOpen && 'Activity'}
          </button>
          <button
            className='w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-3 text-sm transition'
            style={{ color: '#cbd5e1' }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(37, 99, 235, 0.15)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <svg className='w-5 h-5 shrink-0' fill='none' stroke='currentColor' strokeWidth='2' viewBox='0 0 24 24'>
              <path strokeLinecap='round' strokeLinejoin='round' d='M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z' />
              <path strokeLinecap='round' strokeLinejoin='round' d='M15 12a3 3 0 11-6 0 3 3 0 016 0z' />
            </svg>
            {sidebarOpen && 'Settings'}
          </button>
        </nav>

        <div className='p-4' style={{ borderTop: '1px solid rgba(148, 163, 184, 0.15)' }}>
          <button
            onClick={handleLogout}
            className='w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-3 text-sm transition'
            style={{ color: '#f87171' }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(248, 113, 113, 0.15)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <svg className='w-5 h-5 shrink-0' fill='none' stroke='currentColor' strokeWidth='2' viewBox='0 0 24 24'>
              <path strokeLinecap='round' strokeLinejoin='round' d='M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1' />
            </svg>
            {sidebarOpen && 'Logout'}
          </button>
        </div>
      </aside>

      <main className='flex-1 flex flex-col'>
        <header
          className='px-6 py-4 flex items-center justify-between'
          style={{ backgroundColor: '#ffffff', borderBottom: '1px solid #e2e8f0' }}
        >
          <input
            type='text'
            placeholder='Search files...'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className='w-96 px-4 py-2 rounded-lg focus:outline-none transition text-sm'
            style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', color: '#0f172a' }}
            onFocus={(e) => (e.target.style.borderColor = '#2563eb')}
            onBlur={(e) => (e.target.style.borderColor = '#e2e8f0')}
          />
          <div className='flex items-center gap-3'>
            <span className='text-sm' style={{ color: '#64748b' }}>
              Welcome, {user?.name?.split(' ')[0] || 'User'}
            </span>
            <div
              className='w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm'
              style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
            >
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
          </div>
        </header>

        <div className='p-6 flex-1'>
          <div className='grid grid-cols-4 gap-4 mb-6'>
            <div className='rounded-xl p-5' style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0' }}>
              <div className='flex items-center gap-3 mb-2'>
                <div className='w-9 h-9 rounded-lg flex items-center justify-center' style={{ backgroundColor: '#dbeafe' }}>
                  <svg className='w-4 h-4' fill='none' stroke='#2563eb' strokeWidth='2' viewBox='0 0 24 24'>
                    <path strokeLinecap='round' strokeLinejoin='round' d='M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z' />
                  </svg>
                </div>
                <p className='text-sm' style={{ color: '#64748b' }}>Total Files</p>
              </div>
              <p className='text-2xl font-bold' style={{ color: '#0f172a' }}>{files.length}</p>
            </div>

            <div className='rounded-xl p-5' style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0' }}>
              <div className='flex items-center gap-3 mb-2'>
                <div className='w-9 h-9 rounded-lg flex items-center justify-center' style={{ backgroundColor: '#dcfce7' }}>
                  <svg className='w-4 h-4' fill='none' stroke='#16a34a' strokeWidth='2' viewBox='0 0 24 24'>
                    <path strokeLinecap='round' strokeLinejoin='round' d='M4 7v10c0 2 1 3 3 3h10c2 0 3-1 3-3V7c0-2-1-3-3-3H7c-2 0-3 1-3 3z' />
                    <path strokeLinecap='round' strokeLinejoin='round' d='M8 12h8m-8 4h8m-8-8h8' />
                  </svg>
                </div>
                <p className='text-sm' style={{ color: '#64748b' }}>Storage Used</p>
              </div>
              <p className='text-2xl font-bold mb-1' style={{ color: '#0f172a' }}>
                {formatSize(totalStorage)}{' '}
                <span className='text-sm font-normal' style={{ color: '#94a3b8' }}>
                  of {STORAGE_QUOTA_MB} MB
                </span>
              </p>
              <div className='w-full rounded-full h-2 overflow-hidden mb-1' style={{ backgroundColor: '#e2e8f0' }}>
                <div
                  className='h-full transition-all duration-500'
                  style={{ width: `${storagePercent}%`, backgroundColor: storageColor }}
                ></div>
              </div>
              <p className='text-xs' style={{ color: '#94a3b8' }}>
                {storagePercent.toFixed(1)}% used · {(STORAGE_QUOTA_MB - usedMB).toFixed(1)} MB left
              </p>
            </div>

            <div className='rounded-xl p-5' style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0' }}>
              <div className='flex items-center gap-3 mb-2'>
                <div className='w-9 h-9 rounded-lg flex items-center justify-center' style={{ backgroundColor: '#ede9fe' }}>
                  <svg className='w-4 h-4' fill='none' stroke='#8b5cf6' strokeWidth='2' viewBox='0 0 24 24'>
                    <path strokeLinecap='round' strokeLinejoin='round' d='M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1' />
                  </svg>
                </div>
                <p className='text-sm' style={{ color: '#64748b' }}>Shared Links</p>
              </div>
              <p className='text-2xl font-bold' style={{ color: '#0f172a' }}>0</p>
            </div>
            <div className='rounded-xl p-5' style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0' }}>
                <div className='flex items-center gap-3 mb-2'>
                  <div className='w-9 h-9 rounded-lg flex items-center justify-center' style={{ backgroundColor: '#fef3c7' }}>
                    <svg className='w-4 h-4' fill='none' stroke='#f59e0b' strokeWidth='2' viewBox='0 0 24 24'>
                      <path strokeLinecap='round' strokeLinejoin='round' d='M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5m0 0l5-5m-5 5V3' />
                    </svg>
                  </div>
                  <p className='text-sm' style={{ color: '#64748b' }}>Total Downloads</p>
                </div>
                <p className='text-2xl font-bold' style={{ color: '#0f172a' }}>
                  {files.reduce((sum, f) => sum + (f.download_count || 0), 0)}
                </p>
              </div>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-3 gap-4 mb-6'>
            <FileTypesChart files={files} />
            <UploadActivityChart files={files} />
            <DownloadActivityChart files={files} />
          </div>

          <div className='rounded-xl' style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0' }}>
            <div className='p-5 flex items-center justify-between' style={{ borderBottom: '1px solid #e2e8f0' }}>
              <h2 className='text-lg font-bold' style={{ color: '#0f172a' }}>My Files</h2>
              <button
                onClick={() => setIsModalOpen(true)}
                className='px-4 py-2 rounded-lg font-medium text-sm transition hover:opacity-90 flex items-center gap-2'
                style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
              >
                <svg className='w-4 h-4' fill='none' stroke='currentColor' strokeWidth='2' viewBox='0 0 24 24'>
                  <path strokeLinecap='round' strokeLinejoin='round' d='M12 4v16m8-8H4' />
                </svg>
                Upload File
              </button>
            </div>

            {loadingFiles ? (
              <p className='text-center py-8 text-sm' style={{ color: '#94a3b8' }}>
                Loading files...
              </p>
            ) : (
              <table className='w-full'>
                <thead style={{ backgroundColor: '#f8fafc' }}>
                  <tr className='text-left text-xs uppercase font-semibold' style={{ color: '#64748b' }}>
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
                      style={{ borderTop: '1px solid #f1f5f9' }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f8fafc')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                    >
                      <td className='px-5 py-3 font-medium text-sm' style={{ color: '#0f172a' }}>
                        {file.original_name}
                      </td>
                      <td className='px-5 py-3 text-sm' style={{ color: '#64748b' }}>
                        {formatSize(file.file_size)}
                      </td>
                      <td className='px-5 py-3 text-sm' style={{ color: '#64748b' }}>
                        {formatDate(file.uploaded_at)}
                      </td>
                      <td className='px-5 py-3 space-x-3'>
                        <button
                          onClick={() => handleDownload(file)}
                          className='hover:underline text-sm font-medium'
                          style={{ color: '#2563eb' }}
                        >
                          Download
                        </button>
                        <button
                          onClick={() => handleDelete(file.id)}
                          className='hover:underline text-sm font-medium'
                          style={{ color: '#ef4444' }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {!loadingFiles && filteredFiles.length === 0 && (
              <p className='text-center py-8 text-sm' style={{ color: '#94a3b8' }}>
                {files.length === 0
                  ? 'No files uploaded yet. Upload your first file!'
                  : 'No files match your search.'}
              </p>
            )}
          </div>
        </div>
      </main>

      <UploadModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onUpload={handleUpload}
      />
    </div>
  );
}

export default Dashboard;
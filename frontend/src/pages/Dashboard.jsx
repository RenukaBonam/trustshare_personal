import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import UploadModal from '../components/UploadModal';
import {
  FileTypesChart,
  UploadActivityChart,
  DownloadActivityChart,
} from '../components/DashboardCharts';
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
  const [showUserMenu, setShowUserMenu] = useState(false);

  const STORAGE_QUOTA_MB = 100;

  const C = {
    sidebar: '#1a3a2a',
    sidebarHover: 'rgba(127, 157, 92, 0.15)',
    sidebarText: '#d4ddc4',
    sidebarMuted: '#8a9c7a',
    primary: '#7f9d5c',
    primaryDark: '#5f7a42',
    accent: '#e0a82e',
    accentDark: '#c8941f',
    bg: '#f5f3ee',
    card: '#ffffff',
    text: '#0f172a',
    muted: '#64748b',
    border: '#e8e4dc',
  };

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

  const computeTrend = () => {
    const now = new Date();
    const oneWeekAgo = new Date(now);
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const twoWeeksAgo = new Date(now);
    twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);

    const thisWeek = files.filter((f) => new Date(f.uploaded_at) >= oneWeekAgo).length;
    const lastWeek = files.filter(
      (f) =>
        new Date(f.uploaded_at) >= twoWeeksAgo && new Date(f.uploaded_at) < oneWeekAgo
    ).length;

    if (lastWeek === 0 && thisWeek === 0) return { value: 0, dir: 'flat' };
    if (lastWeek === 0) return { value: 100, dir: 'up' };
    const change = ((thisWeek - lastWeek) / lastWeek) * 100;
    return {
      value: Math.abs(Math.round(change)),
      dir: change >= 0 ? 'up' : 'down',
    };
  };

  const filteredFiles = files.filter((f) =>
    f.original_name.toLowerCase().includes(search.toLowerCase())
  );

  const totalStorage = files.reduce((sum, f) => sum + (f.file_size || 0), 0);
  const totalDownloads = files.reduce((sum, f) => sum + (f.download_count || 0), 0);
  const trend = computeTrend();

  if (checkingAuth) {
    return (
      <div
        className='min-h-screen flex items-center justify-center'
        style={{ backgroundColor: C.bg }}
      >
        <div className='text-center'>
          <div
            className='w-12 h-12 rounded-lg flex items-center justify-center font-bold text-2xl mx-auto mb-4 animate-pulse'
            style={{ backgroundColor: C.primary, color: '#ffffff' }}
          >
            T
          </div>
          <p className='text-sm' style={{ color: C.muted }}>
            Loading...
          </p>
        </div>
      </div>
    );
  }

  const usedMB = totalStorage / (1024 * 1024);
  const storagePercent = Math.min((usedMB / STORAGE_QUOTA_MB) * 100, 100);
  const storageColor =
    storagePercent > 90 ? '#ef4444' : storagePercent > 70 ? C.accent : C.primary;

  return (
    <div className='h-screen overflow-hidden flex' style={{ backgroundColor: C.bg }}>
      {/* ============ STICKY SIDEBAR ============ */}
      <aside
        className={`${
          sidebarOpen ? 'w-64' : 'w-20'
        } flex flex-col transition-all duration-300 fixed top-0 left-0 h-screen z-30`}
        style={{ backgroundColor: C.sidebar }}
      >
        {/* Logo with badge */}
        <div
          className='p-4 flex items-center justify-between'
          style={{ borderBottom: `1px solid rgba(255,255,255,0.08)` }}
        >
          {sidebarOpen && (
            <div className='flex items-center gap-2'>
              <TrustBadge size={32} bg={C.primary} ring={C.accent} ringWidth={2} />
              <span className='text-lg font-bold text-white'>TrustShare</span>
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className='text-xl leading-none transition hover:opacity-70'
            style={{ color: C.sidebarText }}
            title='Toggle Sidebar'
          >
            ☰
          </button>
        </div>

        <nav className='flex-1 p-4 space-y-1.5 overflow-y-auto'>
          <button
            className='w-full text-left px-3 py-2.5 rounded-lg font-medium flex items-center gap-3 text-sm transition'
            style={{ backgroundColor: C.primary, color: '#ffffff' }}
          >
            <svg className='w-5 h-5 shrink-0' fill='none' stroke='currentColor' strokeWidth='2' viewBox='0 0 24 24'>
              <path strokeLinecap='round' strokeLinejoin='round' d='M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z' />
            </svg>
            {sidebarOpen && 'My Files'}
          </button>

          {['Share Links', 'Activity', 'Settings'].map((item, i) => (
            <button
              key={i}
              className='w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-3 text-sm transition'
              style={{ color: C.sidebarText }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = C.sidebarHover)}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <svg className='w-5 h-5 shrink-0' fill='none' stroke='currentColor' strokeWidth='2' viewBox='0 0 24 24'>
                {i === 0 && (
                  <path strokeLinecap='round' strokeLinejoin='round' d='M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1' />
                )}
                {i === 1 && (
                  <path strokeLinecap='round' strokeLinejoin='round' d='M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' />
                )}
                {i === 2 && (
                  <>
                    <path strokeLinecap='round' strokeLinejoin='round' d='M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z' />
                    <path strokeLinecap='round' strokeLinejoin='round' d='M15 12a3 3 0 11-6 0 3 3 0 016 0z' />
                  </>
                )}
              </svg>
              {sidebarOpen && item}
            </button>
          ))}
        </nav>

        {/* Storage widget + Logout */}
        <div className='p-4' style={{ borderTop: `1px solid rgba(255,255,255,0.08)` }}>
          {sidebarOpen ? (
            <>
              <div className='flex items-center justify-between mb-2'>
                <span className='text-xs font-medium' style={{ color: C.sidebarText }}>
                  Storage
                </span>
                <span className='text-xs' style={{ color: C.sidebarMuted }}>
                  {storagePercent.toFixed(0)}%
                </span>
              </div>
              <div
                className='w-full rounded-full h-1.5 overflow-hidden mb-2'
                style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}
              >
                <div
                  className='h-full transition-all duration-500'
                  style={{ width: `${storagePercent}%`, backgroundColor: storageColor }}
                ></div>
              </div>
              <p className='text-[11px] mb-3' style={{ color: C.sidebarMuted }}>
                {formatSize(totalStorage)} of {STORAGE_QUOTA_MB} MB used
              </p>
            </>
          ) : (
            <div className='flex justify-center mb-3'>
              <div className='relative w-10 h-10'>
                <svg className='w-10 h-10 transform -rotate-90' viewBox='0 0 36 36'>
                  <circle cx='18' cy='18' r='15' fill='none' stroke='rgba(255,255,255,0.1)' strokeWidth='3' />
                  <circle
                    cx='18'
                    cy='18'
                    r='15'
                    fill='none'
                    stroke={storageColor}
                    strokeWidth='3'
                    strokeDasharray={`${(storagePercent / 100) * 94.2} 94.2`}
                    strokeLinecap='round'
                  />
                </svg>
                <span
                  className='absolute inset-0 flex items-center justify-center text-[9px] font-bold'
                  style={{ color: C.sidebarText }}
                >
                  {storagePercent.toFixed(0)}%
                </span>
              </div>
            </div>
          )}

          <button
            onClick={handleLogout}
            className='w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-3 text-sm font-medium transition hover:opacity-90'
            style={{ backgroundColor: C.accent, color: '#0f172a' }}
          >
            <svg className='w-5 h-5 shrink-0' fill='none' stroke='currentColor' strokeWidth='2' viewBox='0 0 24 24'>
              <path strokeLinecap='round' strokeLinejoin='round' d='M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1' />
            </svg>
            {sidebarOpen && 'Logout'}
          </button>
        </div>
      </aside>

      {/* ============ MAIN CONTENT ============ */}
      <main
        className={`flex-1 flex flex-col h-screen overflow-hidden transition-all duration-300 ${
          sidebarOpen ? 'ml-64' : 'ml-20'
        }`}
      >
        {/* TOP NAVBAR */}
        <header
          className='px-6 py-3 flex items-center justify-between shrink-0'
          style={{ backgroundColor: C.card, borderBottom: `1px solid ${C.border}` }}
        >
          <div className='flex-1 max-w-2xl'>
            <div className='relative'>
              <svg
                className='w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2'
                fill='none'
                stroke='#94a3b8'
                strokeWidth='2'
                viewBox='0 0 24 24'
              >
                <path strokeLinecap='round' strokeLinejoin='round' d='M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z' />
              </svg>
              <input
                type='text'
                placeholder='Search files, links, people'
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className='w-full pl-10 pr-4 py-2 rounded-lg focus:outline-none transition text-sm'
                style={{ backgroundColor: C.bg, border: `1px solid ${C.border}`, color: C.text }}
                onFocus={(e) => (e.target.style.borderColor = C.primary)}
                onBlur={(e) => (e.target.style.borderColor = C.border)}
              />
            </div>
          </div>

          <div className='flex items-center gap-3 ml-4'>
            <button
              onClick={() => setIsModalOpen(true)}
              className='px-4 py-2 rounded-lg font-medium text-sm transition hover:opacity-90 flex items-center gap-2'
              style={{ backgroundColor: C.sidebar, color: '#ffffff' }}
            >
              <svg className='w-4 h-4' fill='none' stroke='currentColor' strokeWidth='2' viewBox='0 0 24 24'>
                <path strokeLinecap='round' strokeLinejoin='round' d='M12 4v16m8-8H4' />
              </svg>
              Upload
            </button>

            <button
              className='relative w-10 h-10 rounded-lg flex items-center justify-center transition hover:bg-gray-100'
              style={{ border: `1px solid ${C.border}` }}
            >
              <svg className='w-5 h-5' fill='none' stroke={C.text} strokeWidth='2' viewBox='0 0 24 24'>
                <path strokeLinecap='round' strokeLinejoin='round' d='M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9' />
              </svg>
              <span
                className='absolute top-1.5 right-1.5 w-2 h-2 rounded-full'
                style={{ backgroundColor: C.accent }}
              ></span>
            </button>

            <div className='relative'>
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className='flex items-center gap-2 px-2 py-1 rounded-lg transition hover:bg-gray-50'
              >
                <div
                  className='w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm'
                  style={{ backgroundColor: C.primary, color: '#ffffff' }}
                >
                  {user?.name?.[0]?.toUpperCase() || 'U'}
                </div>
                <svg className='w-4 h-4' fill='none' stroke={C.muted} strokeWidth='2' viewBox='0 0 24 24'>
                  <path strokeLinecap='round' strokeLinejoin='round' d='M19 9l-7 7-7-7' />
                </svg>
              </button>

              {showUserMenu && (
                <div
                  className='absolute right-0 top-12 w-56 rounded-lg shadow-lg py-2 z-40'
                  style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}
                >
                  <div className='px-4 py-2 border-b' style={{ borderColor: C.border }}>
                    <p className='text-sm font-semibold' style={{ color: C.text }}>
                      {user?.name}
                    </p>
                    <p className='text-xs' style={{ color: C.muted }}>
                      {user?.email}
                    </p>
                  </div>
                  <button className='w-full text-left px-4 py-2 text-sm hover:bg-gray-50 transition' style={{ color: C.text }}>
                    Profile settings
                  </button>
                  <button className='w-full text-left px-4 py-2 text-sm hover:bg-gray-50 transition' style={{ color: C.text }}>
                    Activity log
                  </button>
                  <div className='border-t my-1' style={{ borderColor: C.border }}></div>
                  <button
                    onClick={handleLogout}
                    className='w-full text-left px-4 py-2 text-sm hover:bg-red-50 transition'
                    style={{ color: '#dc2626' }}
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Dashboard body - LOCKED HEIGHT, INNER SCROLL */}
        <div className='p-6 flex-1 flex flex-col overflow-hidden'>
          {/* Stats Row */}
          <div className='grid grid-cols-4 gap-4 mb-6 shrink-0'>
            <StatCard label='Total Files' value={files.length} trend={trend} C={C} />
            <StatCard
              label='Total Downloads'
              value={totalDownloads}
              trend={{ value: 8, dir: 'up' }}
              C={C}
            />
            <StatCard label='Shared Links' value={0} trend={{ value: 0, dir: 'flat' }} C={C} />
            <StatCard
              label='Storage Left'
              value={`${(STORAGE_QUOTA_MB - usedMB).toFixed(1)} MB`}
              trend={{ value: 5, dir: 'down' }}
              C={C}
            />
          </div>

          {/* Charts */}
          <div className='grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 shrink-0'>
            <FileTypesChart files={files} />
            <UploadActivityChart files={files} />
            <DownloadActivityChart files={files} />
          </div>

          {/* Files Table - TAKES REST OF HEIGHT, SCROLLS INTERNALLY */}
          <div
            className='rounded-xl flex flex-col overflow-hidden flex-1'
            style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}
          >
            <div
              className='p-5 flex items-center justify-between shrink-0'
              style={{ borderBottom: `1px solid ${C.border}` }}
            >
              <h2 className='text-lg font-bold' style={{ color: C.text }}>
                My Files
              </h2>
            </div>

            {loadingFiles ? (
              <p className='text-center py-8 text-sm' style={{ color: C.muted }}>
                Loading files...
              </p>
            ) : (
              <div className='flex-1 overflow-y-auto'>
                <table className='w-full'>
                  <thead style={{ backgroundColor: C.bg }} className='sticky top-0 z-10'>
                    <tr className='text-left text-xs uppercase font-semibold' style={{ color: C.muted }}>
                      <th className='px-5 py-3'>Name</th>
                      <th className='px-5 py-3'>Size</th>
                      <th className='px-5 py-3'>Uploaded</th>
                      <th className='px-5 py-3'>Downloads</th>
                      <th className='px-5 py-3'>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredFiles.map((file) => (
                      <tr
                        key={file.id}
                        className='transition'
                        style={{ borderTop: `1px solid ${C.border}` }}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = C.bg)}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                      >
                        <td className='px-5 py-3 font-medium text-sm' style={{ color: C.text }}>
                          {file.original_name}
                        </td>
                        <td className='px-5 py-3 text-sm' style={{ color: C.muted }}>
                          {formatSize(file.file_size)}
                        </td>
                        <td className='px-5 py-3 text-sm' style={{ color: C.muted }}>
                          {formatDate(file.uploaded_at)}
                        </td>
                        <td className='px-5 py-3 text-sm' style={{ color: C.muted }}>
                          {file.download_count || 0}
                        </td>
                        <td className='px-5 py-3 space-x-3'>
                          <button
                            onClick={() => handleDownload(file)}
                            className='hover:underline text-sm font-medium'
                            style={{ color: C.primary }}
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
                
                {filteredFiles.length === 0 && (
                  <p className='text-center py-8 text-sm' style={{ color: C.muted }}>
                    {files.length === 0
                      ? 'No files uploaded yet. Upload your first file!'
                      : 'No files match your search.'}
                  </p>
                )}
              </div>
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

// ===== STAT CARD =====
function StatCard({ label, value, trend, C }) {
  const trendColor =
    trend.dir === 'up' ? '#16a34a' : trend.dir === 'down' ? '#ef4444' : '#94a3b8';
  const trendIcon = trend.dir === 'up' ? '▲' : trend.dir === 'down' ? '▼' : '•';

  return (
    <div
      className='rounded-xl p-5'
      style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}
    >
      <p className='text-sm mb-2' style={{ color: C.muted }}>
        {label}
      </p>
      <p className='text-2xl font-bold mb-1' style={{ color: C.text }}>
        {value}
      </p>
      {trend && (
        <p className='text-xs font-medium flex items-center gap-1' style={{ color: trendColor }}>
          <span>{trendIcon}</span> {trend.value}%{' '}
          <span style={{ color: C.muted, fontWeight: 400 }}>vs last week</span>
        </p>
      )}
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

export default Dashboard;
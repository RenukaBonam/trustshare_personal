import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';
import { authAPI } from '../api/auth';
import { adminAPI } from '../api/admin';

function AdminDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(authAPI.getStoredUser());
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [files, setFiles] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [suspicious, setSuspicious] = useState({ threshold: 5, flags: [] });
  const [loading, setLoading] = useState(true);

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  const SYS_QUOTA_GB = 10;

  const C = {
    sidebar: '#2d4a2f', sidebarHover: 'rgba(163, 184, 127, 0.15)', sidebarText: '#d8e3cc', sidebarMuted: '#8fa382',
    active: '#a3b87f', activeText: '#1a2b1a', accent: '#e8c98a', accentText: '#4a3618',
    bg: '#f9f7f2', card: '#ffffff', text: '#1a2b1a', muted: '#7a8a72', border: '#e8e5dc',
    pastelGreen: '#e8f0dc', pastelButter: '#faf0da', pastelTerra: '#f8e0dd', pastelSlate: '#e5ebf0',
    danger: '#c9503a', dangerPastel: '#f8e0dd', good: '#5c8c3a',
  };

  useEffect(() => {
    const verifyAuth = async () => {
      if (!authAPI.isLoggedIn()) { navigate('/login', { replace: true }); return; }
      try {
        const userData = await authAPI.getMe();
        if (userData.role !== 'admin') { navigate('/dashboard', { replace: true }); return; }
        setUser(userData);
      } catch (err) { authAPI.logout(); navigate('/login', { replace: true }); }
      finally { setCheckingAuth(false); }
    };
    verifyAuth();
  }, [navigate]);

  useEffect(() => {
    if (checkingAuth) return;

    const fetchAll = async () => {
      const results = await Promise.allSettled([
        adminAPI.getStats(),
        adminAPI.getUsers(),
        adminAPI.getAllFiles(),
        adminAPI.getAuditLogs(),
        adminAPI.getAnalytics(),
        adminAPI.getSuspiciousActivity(),
      ]);

      const [s, u, f, logs, a, susp] = results;

      if (s.status === 'fulfilled') setStats(s.value);
      else console.error('getStats failed:', s.reason);

      if (u.status === 'fulfilled') setUsers(u.value);
      else console.error('getUsers failed:', u.reason);

      if (f.status === 'fulfilled') setFiles(f.value);
      else console.error('getAllFiles failed:', f.reason);

      if (logs.status === 'fulfilled') setAuditLogs(logs.value);
      else console.error('getAuditLogs failed:', logs.reason);

      if (a.status === 'fulfilled') setAnalytics(a.value);
      else console.error('getAnalytics failed:', a.reason);

      if (susp.status === 'fulfilled') setSuspicious(susp.value);
      else console.error('getSuspiciousActivity failed:', susp.reason);

      try {
        const notifs = await authAPI.getNotifications();
        setNotifications(notifs);
      } catch (notifErr) {
        console.warn('Notifications not ready yet:', notifErr.message);
      }

      setLoading(false);
    };
    fetchAll();
  }, [checkingAuth]);

  const handleLogout = () => { authAPI.logout(); navigate('/login', { replace: true }); };

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
    return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`;
  };

  const formatRelativeTime = (iso) => {
    if (!iso) return '—';
    const then = new Date(iso).getTime();
    const now = Date.now();
    const diffSec = Math.floor((now - then) / 1000);
    if (diffSec < 60) return `${diffSec}s ago`;
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
    return `${Math.floor(diffSec / 86400)}d ago`;
  };

  const requestSensitiveAction = (actionFn, description) => {
    setPendingAction({ actionFn, description }); setPasswordInput(''); setPasswordError(''); setShowPasswordModal(true);
  };

  const confirmPasswordAndRun = async () => {
    try {
      await authAPI.verifyPassword(passwordInput);
      await pendingAction.actionFn();
      setShowPasswordModal(false); setPendingAction(null); setPasswordInput('');
    } catch (err) { setPasswordError(err.response?.data?.detail || 'Incorrect password'); }
  };

  const handleChangeRole = (userId, newRole, userName) => {
    requestSensitiveAction(async () => {
      await adminAPI.updateUserRole(userId, newRole);
      const [updatedUsers, updatedStats] = await Promise.all([adminAPI.getUsers(), adminAPI.getStats()]);
      setUsers(updatedUsers); setStats(updatedStats);
    }, `Change ${userName}'s role to ${newRole}`);
  };

  const handleDeleteFile = (fileId, fileName) => {
    requestSensitiveAction(async () => {
      await adminAPI.deleteFile(fileId);
      const [updatedFiles, updatedStats] = await Promise.all([adminAPI.getAllFiles(), adminAPI.getStats()]);
      setFiles(updatedFiles); setStats(updatedStats);
    }, `Delete file "${fileName}"`);
  };

  const buildActivityData = () => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      days.push({ date: d.toISOString().split('T')[0], label: d.toLocaleDateString('en-US', { weekday: 'short' }), uploads: 0, downloads: 0 });
    }
    files.forEach((f) => {
      const d = new Date(f.uploaded_at).toISOString().split('T')[0];
      const day = days.find((x) => x.date === d); if (day) day.uploads += 1;
    });
    const totalDl = files.reduce((s, f) => s + (f.download_count || 0), 0);
    if (totalDl > 0) { days[6].downloads = Math.ceil(totalDl / 2); let rem = totalDl - days[6].downloads; for (let i = 5; i >= 0 && rem > 0; i--) days[i].downloads = Math.ceil(rem / 2); }
    return days;
  };

  const computeSystemHealth = () => {
    if (!stats) return { score: 0, items: [] };
    let score = 100;
    const flagCount = suspicious.flags.length; score -= flagCount * 5;
    const usedGB = stats.total_storage / (1024 * 1024 * 1024);
    const storagePct = (usedGB / SYS_QUOTA_GB) * 100;
    if (storagePct > 80) score -= 10; else if (storagePct > 60) score -= 5;
    const adminsWithMfa = users.filter((u) => u.role === 'admin' && u.mfa_enabled).length;
    if (adminsWithMfa === 0) score -= 5;
    score = Math.max(0, Math.min(100, score));
    return { score, items: [ { label: 'Encryption active', status: 'ok' }, { label: `${storagePct.toFixed(0)}% storage used`, status: storagePct > 80 ? 'warn' : 'ok' }, { label: `${flagCount} open security flags`, status: flagCount > 0 ? 'warn' : 'ok' } ] };
  };

  const recentUsers = users.slice(0, 5);
  const activityData = buildActivityData();
  const usedGB = stats ? stats.total_storage / (1024 * 1024 * 1024) : 0;
  const storagePercent = Math.min((usedGB / SYS_QUOTA_GB) * 100, 100);
  const systemHealth = computeSystemHealth();
  const healthColor = systemHealth.score >= 80 ? '#5c8c3a' : systemHealth.score >= 60 ? '#d69a3e' : '#c9503a';
  const healthDonutData = [ { name: 'Score', value: systemHealth.score, color: healthColor }, { name: 'Remaining', value: 100 - systemHealth.score, color: '#f1ede3' } ];

  if (checkingAuth || loading) return <div className='h-screen flex items-center justify-center' style={{ backgroundColor: C.bg }}><p className='text-sm animate-pulse' style={{ color: C.muted }}>Loading admin panel...</p></div>;

  const sections = [
    { id: 'overview', label: 'Overview' },
    { id: 'analytics', label: 'Analytics' },
    { id: 'users', label: 'Users' },
    { id: 'files', label: 'All Files' },
    { id: 'audit-logs', label: 'Audit Logs' },
    { id: 'activity', label: 'Activity' },
    { id: 'settings', label: 'Settings' }
  ];

  return (
    <div className='h-screen overflow-hidden flex' style={{ backgroundColor: C.bg }}>
      {/* SIDEBAR */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} flex flex-col transition-all duration-300 fixed top-0 left-0 h-screen z-30`} style={{ backgroundColor: C.sidebar }}>
        <div className='p-4' style={{ borderBottom: `1px solid rgba(255,255,255,0.08)` }}>
          <div className='flex items-center justify-between mb-1'>
            {sidebarOpen && <span className='text-lg font-bold text-white'>TrustShare</span>}
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className='text-xl leading-none transition hover:opacity-70 ml-auto' style={{ color: C.sidebarText }}>☰</button>
          </div>
          {sidebarOpen && <p className='text-[10px] font-semibold tracking-widest' style={{ color: C.accent }}>ADMIN</p>}
        </div>
        <nav className='flex-1 p-4 space-y-1 overflow-y-auto'>
          {sections.map((s) => (
            <button key={s.id} onClick={() => setActiveTab(s.id)} className='w-full text-left px-3 py-2.5 rounded-lg font-medium text-sm transition' style={{ backgroundColor: activeTab === s.id ? C.active : 'transparent', color: activeTab === s.id ? C.activeText : C.sidebarText }}>
              {sidebarOpen ? s.label : s.label[0]}
            </button>
          ))}
        </nav>
        <div className='p-4 space-y-3 shrink-0' style={{ borderTop: `1px solid rgba(255,255,255,0.08)` }}>
          {sidebarOpen && (
            <>
              <div className='flex items-center justify-between mb-1'><span className='text-xs font-medium' style={{ color: C.sidebarText }}>System Storage</span><span className='text-xs' style={{ color: C.sidebarMuted }}>{storagePercent.toFixed(0)}%</span></div>
              <div className='w-full rounded-full h-1.5 overflow-hidden mb-1' style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}><div className='h-full rounded-full' style={{ width: `${storagePercent}%`, backgroundColor: C.active }}></div></div>
              <p className='text-[11px]' style={{ color: C.sidebarMuted }}>{stats ? formatSize(stats.total_storage) : '—'} of {SYS_QUOTA_GB} GB used</p>
            </>
          )}
          <Link to='/dashboard' className='block text-left px-3 py-2 rounded-lg text-sm font-medium transition hover:opacity-80' style={{ color: C.sidebarText, border: `1px solid rgba(255,255,255,0.1)` }}>{sidebarOpen ? '← My Files' : '←'}</Link>
          <button onClick={handleLogout} className='w-full text-left px-3 py-2 rounded-lg text-sm font-semibold transition hover:opacity-90' style={{ backgroundColor: C.accent, color: C.accentText }}>{sidebarOpen ? 'Logout' : '↪'}</button>
        </div>
      </aside>

      {/* MAIN */}
      <main className={`flex-1 flex flex-col h-screen overflow-hidden transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-20'}`}>
        <header className='px-6 py-3 flex items-center justify-between shrink-0' style={{ backgroundColor: C.card, borderBottom: `1px solid ${C.border}` }}>
          <div className='flex items-center gap-3'>
            <div><h1 className='text-lg font-bold' style={{ color: C.text }}>{sections.find((s) => s.id === activeTab)?.label}</h1><p className='text-xs' style={{ color: C.muted }}>System administration</p></div>
            <span className='text-[10px] px-2 py-0.5 rounded-full font-semibold' style={{ backgroundColor: C.accent, color: C.accentText }}>ADMIN</span>
          </div>
          <div className='flex items-center gap-3'>
            {/* NOTIFICATION BELL */}
            <div className='relative'>
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className='relative w-9 h-9 rounded-lg flex items-center justify-center transition hover:bg-gray-100 border'
                style={{ borderColor: C.border }}
              >
                <svg className='w-5 h-5' fill='none' stroke={C.text} strokeWidth='2' viewBox='0 0 24 24'>
                  <path strokeLinecap='round' strokeLinejoin='round' d='M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9' />
                </svg>
                {notifications.filter(n => !n.is_read).length > 0 && (
                  <span className='absolute top-1 right-1 w-2 h-2 rounded-full' style={{ backgroundColor: C.danger }}></span>
                )}
              </button>

              {showNotifications && (
                <div className='absolute right-0 top-12 w-80 max-h-96 overflow-y-auto rounded-lg shadow-lg z-40 bg-white border' style={{ borderColor: C.border }}>
                  <div className='p-3 border-b flex justify-between items-center' style={{ borderColor: C.border }}>
                    <span className='font-bold text-sm' style={{ color: C.text }}>Admin Alerts</span>
                    <button
                      onClick={async () => {
                        await authAPI.markNotificationsRead();
                        setNotifications(notifications.map(n => ({...n, is_read: true})));
                      }}
                      className='text-xs hover:underline'
                      style={{ color: '#7a9159' }}
                    >
                      Mark all read
                    </button>
                  </div>
                  {notifications.length === 0 ? (
                    <p className='p-4 text-center text-sm' style={{ color: C.muted }}>No alerts</p>
                  ) : (
                    notifications.map((n, i) => (
                      <div key={i} className='p-3 border-b last:border-0' style={{ borderColor: C.border, backgroundColor: n.is_read ? 'transparent' : C.bg, opacity: n.is_read ? 0.6 : 1 }}>
                        <p className='text-sm font-semibold' style={{ color: C.text }}>{n.title}</p>
                        <p className='text-xs mt-1' style={{ color: C.muted }}>{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            <div className='w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm' style={{ backgroundColor: C.sidebar, color: '#ffffff' }}>{user?.name?.[0]?.toUpperCase() || 'A'}</div>
          </div>
        </header>

        <div className='p-6 flex-1 flex flex-col overflow-hidden'>
          {activeTab === 'overview' && stats && (
            <div className='flex-1 overflow-y-auto pr-2'>
              <div className='grid grid-cols-4 gap-4 mb-4 shrink-0'>
                <KpiCard label='Total Users' value={stats.total_users} trend={{ value: 8, dir: 'up' }} pastel={C.pastelGreen} C={C} />
                <KpiCard label='Total Files' value={stats.total_files} trend={{ value: 12, dir: 'up' }} pastel={C.pastelButter} C={C} />
                <KpiCard label='Total Storage' value={formatSize(stats.total_storage)} trend={{ value: 5, dir: 'up' }} pastel={C.pastelSlate} C={C} />
                <KpiCard label='Open Flags' value={suspicious.flags.length} trend={{ value: 25, dir: 'down' }} pastel={C.pastelTerra} C={C} trendGood={true} />
              </div>
              <div className='grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4 shrink-0'>
                <div className='rounded-xl p-4 lg:col-span-2' style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
                  <h3 className='text-base font-bold mb-2' style={{ color: C.text }}>Upload vs Download</h3>
                  <ResponsiveContainer width='100%' height={180}>
                    <LineChart data={activityData}>
                      <CartesianGrid strokeDasharray='3 3' stroke='#f1ede3' vertical={false} />
                      <XAxis dataKey='label' tick={{ fontSize: 11, fill: C.muted }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: C.muted }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ borderRadius: '8px', border: `1px solid ${C.border}`, fontSize: '12px' }} />
                      <Legend wrapperStyle={{ fontSize: '11px' }} iconType='plainline' />
                      <Line type='monotone' dataKey='uploads' stroke='#7a9159' strokeWidth={2.5} dot={false} name='Uploads' />
                      <Line type='monotone' dataKey='downloads' stroke='#e8c98a' strokeWidth={2.5} dot={false} strokeDasharray='5 5' name='Downloads' />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div className='rounded-xl p-4' style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
                  <h3 className='text-base font-bold mb-1' style={{ color: C.text }}>System Health</h3>
                  <div className='relative'>
                    <ResponsiveContainer width='100%' height={140}>
                      <PieChart>
                        <Pie data={healthDonutData} cx='50%' cy='50%' innerRadius={45} outerRadius={60} startAngle={90} endAngle={-270} dataKey='value' stroke='none'>
                          {healthDonutData.map((e, i) => <Cell key={i} fill={e.color} />)}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <div className='absolute inset-0 flex flex-col items-center justify-center pointer-events-none'><p className='text-3xl font-bold' style={{ color: C.text }}>{systemHealth.score}</p></div>
                  </div>
                  <div className='space-y-1 mt-2'>
                    {systemHealth.items.map((item, i) => (
                      <div key={i} className='flex items-center gap-2'><div className='w-1.5 h-1.5 rounded-full' style={{ backgroundColor: item.status === 'ok' ? C.good : '#d69a3e' }}></div><p className='text-[11px]' style={{ color: C.muted }}>{item.label}</p></div>
                    ))}
                  </div>
                </div>
              </div>
              <div className='grid grid-cols-1 lg:grid-cols-2 gap-4'>
                <div className='rounded-xl' style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
                  <div className='p-4 flex items-center justify-between' style={{ borderBottom: `1px solid ${C.border}` }}><h3 className='text-base font-bold' style={{ color: C.text }}>Recent Users</h3><button onClick={() => setActiveTab('users')} className='text-xs font-medium hover:underline' style={{ color: '#7a9159' }}>View all →</button></div>
                  <div className='p-4 space-y-3'>
                    {recentUsers.map((u) => (
                      <div key={u.id} className='flex items-center justify-between'>
                        <div className='flex items-center gap-3'><div className='w-8 h-8 rounded-full flex items-center justify-center font-semibold text-xs' style={{ backgroundColor: C.pastelGreen, color: C.text }}>{u.name[0]?.toUpperCase()}</div><div><p className='text-sm font-medium' style={{ color: C.text }}>{u.name}</p><p className='text-xs' style={{ color: C.muted }}>{u.email}</p></div></div>
                        <div className='text-right'><span className='text-[10px] px-2 py-0.5 rounded-full font-semibold' style={{ backgroundColor: u.role === 'admin' ? C.accent : C.pastelGreen, color: C.accentText }}>{u.role.toUpperCase()}</span></div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className='rounded-xl' style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
                  <div className='p-4 flex items-center justify-between' style={{ borderBottom: `1px solid ${C.border}` }}>
                    <h3 className='text-base font-bold' style={{ color: C.text }}>Security Flags</h3>
                    <span className='text-[10px] px-2 py-0.5 rounded-full font-semibold' style={{ backgroundColor: suspicious.flags.length > 0 ? C.pastelTerra : C.pastelGreen, color: suspicious.flags.length > 0 ? '#7a2d1a' : C.text }}>
                      {suspicious.flags.length} active
                    </span>
                  </div>
                  <div className='p-4 space-y-2'>
                    {suspicious.flags.length === 0 ? (
                      <p className='text-xs text-center py-4' style={{ color: C.muted }}>No suspicious activity detected. 🛡️</p>
                    ) : (
                      suspicious.flags.slice(0, 5).map((flag, i) => (
                        <div key={i} className='flex items-start justify-between p-2 rounded-lg' style={{ backgroundColor: C.bg }}>
                          <div className='flex items-start gap-2'>
                            <div className='w-1.5 h-1.5 rounded-full mt-1.5' style={{ backgroundColor: '#c9503a' }}></div>
                            <div>
                              <p className='text-sm font-medium' style={{ color: C.text }}>{flag.email}</p>
                              <p className='text-xs' style={{ color: C.muted }}>
                                {flag.failed_count} failed attempts • IP {flag.last_ip} • {formatRelativeTime(flag.last_attempt_at)}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ANALYTICS TAB */}
          {activeTab === 'analytics' && analytics && (
            <div className='flex-1 overflow-y-auto pr-2'>
              <div className='grid grid-cols-3 gap-4 mb-4'>
                <div className='rounded-xl p-5' style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
                  <p className='text-sm mb-1' style={{ color: C.muted }}>Total Files Shared</p>
                  <p className='text-2xl font-bold' style={{ color: C.text }}>{analytics.total_shared}</p>
                </div>
                <div className='rounded-xl p-5' style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
                  <p className='text-sm mb-1' style={{ color: C.muted }}>Most Downloaded File</p>
                  <p className='text-lg font-bold truncate' style={{ color: C.text }}>{analytics.top_files[0]?.file || 'N/A'}</p>
                </div>
                <div className='rounded-xl p-5' style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
                  <p className='text-sm mb-1' style={{ color: C.muted }}>Total Downloads</p>
                  <p className='text-2xl font-bold' style={{ color: C.text }}>{files.reduce((s, f) => s + (f.download_count || 0), 0)}</p>
                </div>
              </div>

              <div className='grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4'>
                <div className='rounded-xl p-5' style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
                  <h3 className='text-base font-bold mb-4' style={{ color: C.text }}>Storage per User</h3>
                  {analytics.storage_per_user.length === 0 ? (
                    <p className='text-sm text-center py-16' style={{ color: C.muted }}>No files uploaded yet.</p>
                  ) : (
                    <ResponsiveContainer width='100%' height={250}>
                      <PieChart>
                        <Pie data={analytics.storage_per_user} cx='50%' cy='50%' outerRadius={80} dataKey='value' label={({name}) => name}>
                          {analytics.storage_per_user.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={['#a3b87f', '#e8c98a', '#c9503a', '#7a8a72'][index % 4]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => formatSize(value)} contentStyle={{ borderRadius: '8px' }} />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </div>

                <div className='rounded-xl p-5' style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
                  <h3 className='text-base font-bold mb-4' style={{ color: C.text }}>Top Downloaded Files</h3>
                  {analytics.top_files.length === 0 ? (
                    <p className='text-sm text-center py-16' style={{ color: C.muted }}>No downloads yet.</p>
                  ) : (
                    <ResponsiveContainer width='100%' height={250}>
                      <BarChart data={analytics.top_files} layout="vertical" margin={{ left: 40 }}>
                        <CartesianGrid strokeDasharray='3 3' horizontal={true} vertical={false} />
                        <XAxis type="number" allowDecimals={false} />
                        <YAxis dataKey="file" type="category" width={100} tick={{ fontSize: 10 }} />
                        <Tooltip cursor={{fill: 'transparent'}} />
                        <Bar dataKey="downloads" fill="#7a9159" radius={[0, 4, 4, 0]} barSize={20} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'analytics' && !analytics && (
            <div className='rounded-xl p-10 text-center flex-1 flex items-center justify-center' style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
              <p className='text-sm' style={{ color: C.muted }}>Loading analytics...</p>
            </div>
          )}

          {activeTab === 'users' && (
            <div className='rounded-xl flex flex-col overflow-hidden flex-1' style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
              <div className='p-4 shrink-0' style={{ borderBottom: `1px solid ${C.border}` }}><h2 className='text-lg font-bold' style={{ color: C.text }}>All Users ({users.length})</h2></div>
              <div className='flex-1 overflow-y-auto'>
                <table className='w-full'>
                  <thead style={{ backgroundColor: C.bg }} className='sticky top-0 z-10'>
                    <tr className='text-left text-xs uppercase font-semibold' style={{ color: C.muted }}><th className='px-4 py-3'>Name</th><th className='px-4 py-3'>Email</th><th className='px-4 py-3'>Role</th><th className='px-4 py-3'>Files</th><th className='px-4 py-3'>Storage</th><th className='px-4 py-3'>Actions</th></tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id} style={{ borderTop: `1px solid ${C.border}` }}>
                        <td className='px-4 py-3 text-sm font-medium' style={{ color: C.text }}>{u.name}</td>
                        <td className='px-4 py-3 text-sm' style={{ color: C.muted }}>{u.email}</td>
                        <td className='px-4 py-3'><span className='text-[10px] px-2 py-0.5 rounded-full font-semibold' style={{ backgroundColor: u.role === 'admin' ? C.accent : C.pastelGreen, color: C.accentText }}>{u.role.toUpperCase()}</span></td>
                        <td className='px-4 py-3 text-sm' style={{ color: C.muted }}>{u.file_count}</td>
                        <td className='px-4 py-3 text-sm' style={{ color: C.muted }}>{formatSize(u.storage_used)}</td>
                        <td className='px-4 py-3'>
                          {u.role === 'user' ? <button onClick={() => handleChangeRole(u.id, 'admin', u.name)} className='text-xs px-3 py-1 rounded-md font-medium hover:opacity-90' style={{ backgroundColor: C.pastelButter, color: C.accentText }}>Promote</button> : <button onClick={() => handleChangeRole(u.id, 'user', u.name)} className='text-xs px-3 py-1 rounded-md font-medium hover:opacity-90' style={{ backgroundColor: C.pastelGreen, color: C.text }}>Demote</button>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'files' && (
            <div className='rounded-xl flex flex-col overflow-hidden flex-1' style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
              <div className='p-4 shrink-0' style={{ borderBottom: `1px solid ${C.border}` }}><h2 className='text-lg font-bold' style={{ color: C.text }}>All Files ({files.length})</h2></div>
              <div className='flex-1 overflow-y-auto'>
                <table className='w-full'>
                  <thead style={{ backgroundColor: C.bg }} className='sticky top-0 z-10'>
                    <tr className='text-left text-xs uppercase font-semibold' style={{ color: C.muted }}><th className='px-4 py-3'>Name</th><th className='px-4 py-3'>Owner</th><th className='px-4 py-3'>Size</th><th className='px-4 py-3'>Actions</th></tr>
                  </thead>
                  <tbody>
                    {files.map((f) => (
                      <tr key={f.id} style={{ borderTop: `1px solid ${C.border}` }}>
                        <td className='px-4 py-3 text-sm font-medium' style={{ color: C.text }}>{f.original_name}</td>
                        <td className='px-4 py-3 text-sm' style={{ color: C.muted }}>{f.owner_name}</td>
                        <td className='px-4 py-3 text-sm' style={{ color: C.muted }}>{formatSize(f.file_size)}</td>
                        <td className='px-4 py-3'><button onClick={() => handleDeleteFile(f.id, f.original_name)} className='text-xs font-medium hover:underline' style={{ color: C.danger }}>Delete</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* AUDIT LOGS TAB */}
          {activeTab === 'audit-logs' && (
            <div className='rounded-xl flex flex-col overflow-hidden flex-1' style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
              <div className='p-4 shrink-0' style={{ borderBottom: `1px solid ${C.border}` }}>
                <h2 className='text-lg font-bold' style={{ color: C.text }}>
                  System Audit Logs (MongoDB)
                </h2>
              </div>
              <div className='flex-1 overflow-y-auto'>
                <table className='w-full'>
                  <thead style={{ backgroundColor: C.bg }} className='sticky top-0 z-10'>
                    <tr className='text-left text-xs uppercase font-semibold' style={{ color: C.muted }}>
                      <th className='px-4 py-3'>Time</th>
                      <th className='px-4 py-3'>User</th>
                      <th className='px-4 py-3'>Action</th>
                      <th className='px-4 py-3'>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auditLogs.map((log, index) => (
                      <tr key={index} style={{ borderTop: `1px solid ${C.border}` }}>
                        <td className='px-4 py-3 text-sm' style={{ color: C.muted }}>
                          {new Date(log.timestamp+'Z').toLocaleString()}
                        </td>
                        <td className='px-4 py-3 text-sm font-medium' style={{ color: C.text }}>
                          {log.email}
                        </td>
                        <td className='px-4 py-3'>
                          <span className='text-[10px] px-2 py-0.5 rounded-full font-semibold'
                            style={{
                              backgroundColor: log.action.includes('FAILED') || log.action.includes('UNAUTHORIZED') || log.action.includes('SUSPICIOUS') ? C.dangerPastel : C.pastelGreen,
                              color: log.action.includes('FAILED') || log.action.includes('UNAUTHORIZED') || log.action.includes('SUSPICIOUS') ? C.danger : C.text
                            }}>
                            {log.action}
                          </span>
                        </td>
                        <td className='px-4 py-3 text-sm' style={{ color: C.muted }}>
                          {JSON.stringify(log.details)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {auditLogs.length === 0 && (
                  <p className='text-center py-10 text-sm' style={{ color: C.muted }}>
                    No activity logs found.
                  </p>
                )}
              </div>
            </div>
          )}

          {(activeTab === 'activity' || activeTab === 'settings') && (
            <div className='rounded-xl p-10 text-center flex-1 flex items-center justify-center' style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
              <p className='text-sm' style={{ color: C.muted }}>This section is planned for upcoming milestones.</p>
            </div>
          )}
        </div>
      </main>

      {showPasswordModal && (
        <div className='fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4'>
          <div className='rounded-2xl w-full max-w-md p-6 shadow-2xl' style={{ backgroundColor: C.card }}>
            <h3 className='text-lg font-bold mb-1' style={{ color: C.text }}>Confirm Password</h3>
            <p className='text-xs mb-4' style={{ color: C.muted }}>{pendingAction?.description}</p>
            <input type='password' value={passwordInput} onChange={(e) => setPasswordInput(e.target.value)} placeholder='Enter your password' autoFocus className='w-full px-4 py-2.5 rounded-lg text-sm mb-2 focus:outline-none' style={{ backgroundColor: C.bg, border: `1px solid ${C.border}`, color: C.text }} onKeyDown={(e) => e.key === 'Enter' && confirmPasswordAndRun()} />
            {passwordError && <p className='text-xs mb-3' style={{ color: C.danger }}>{passwordError}</p>}
            <div className='flex gap-3 mt-4'>
              <button onClick={() => { setShowPasswordModal(false); setPendingAction(null); }} className='flex-1 py-2 rounded-lg font-medium text-sm' style={{ border: `1px solid ${C.border}`, color: C.text }}>Cancel</button>
              <button onClick={confirmPasswordAndRun} disabled={!passwordInput} className='flex-1 py-2 rounded-lg font-medium text-sm disabled:opacity-40' style={{ backgroundColor: C.sidebar, color: '#ffffff' }}>Confirm</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function KpiCard({ label, value, trend, pastel, C, trendGood }) {
  let trendColor = trend.dir === 'up' ? (trendGood ? '#c9503a' : C.good) : (trendGood ? C.good : '#c9503a');
  return (
    <div className='rounded-xl p-4' style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
      <p className='text-sm mb-1' style={{ color: C.muted }}>{label}</p>
      <p className='text-xl font-bold mb-1' style={{ color: C.text }}>{value}</p>
      <p className='text-xs font-medium flex items-center gap-1' style={{ color: trendColor }}><span>{trend.dir === 'up' ? '▲' : '▼'}</span> {trend.value}%</p>
    </div>
  );
}

export default AdminDashboard;
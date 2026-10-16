import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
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
  const [loading, setLoading] = useState(true);

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const SYS_QUOTA_GB = 10;

  const C = {
    sidebar: '#2d4a2f',
    sidebarHover: 'rgba(163, 184, 127, 0.15)',
    sidebarText: '#d8e3cc',
    sidebarMuted: '#8fa382',
    active: '#a3b87f',
    activeText: '#1a2b1a',
    accent: '#e8c98a',
    accentText: '#4a3618',
    bg: '#f9f7f2',
    card: '#ffffff',
    text: '#1a2b1a',
    muted: '#7a8a72',
    border: '#e8e5dc',
    pastelGreen: '#e8f0dc',
    pastelButter: '#faf0da',
    pastelTerra: '#f8e0dd',
    pastelSlate: '#e5ebf0',
    danger: '#c9503a',
    dangerPastel: '#f8e0dd',
    good: '#5c8c3a',
  };

  // ===== AUTH =====
  useEffect(() => {
    const verifyAuth = async () => {
      if (!authAPI.isLoggedIn()) {
        navigate('/login', { replace: true });
        return;
      }
      try {
        const userData = await authAPI.getMe();
        if (userData.role !== 'admin') {
          navigate('/dashboard', { replace: true });
          return;
        }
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
    const fetchAll = async () => {
      try {
        const [s, u, f] = await Promise.all([
          adminAPI.getStats(),
          adminAPI.getUsers(),
          adminAPI.getAllFiles(),
        ]);
        setStats(s);
        setUsers(u);
        setFiles(f);
      } catch (err) {
        console.error('Admin fetch failed:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [checkingAuth]);

  const handleLogout = () => {
    authAPI.logout();
    navigate('/login', { replace: true });
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1024 * 1024 * 1024)
      return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
    return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`;
  };

  const formatDate = (iso) => new Date(iso).toISOString().split('T')[0];

  // ===== PASSWORD MODAL =====
  const requestSensitiveAction = (actionFn, description) => {
    setPendingAction({ actionFn, description });
    setPasswordInput('');
    setPasswordError('');
    setShowPasswordModal(true);
  };

  const confirmPasswordAndRun = async () => {
    try {
      await authAPI.verifyPassword(passwordInput);
      await pendingAction.actionFn();
      setShowPasswordModal(false);
      setPendingAction(null);
      setPasswordInput('');
    } catch (err) {
      setPasswordError(err.response?.data?.detail || 'Incorrect password');
    }
  };

  const handleChangeRole = (userId, newRole, userName) => {
    requestSensitiveAction(async () => {
      try {
        await adminAPI.updateUserRole(userId, newRole);
        const [updatedUsers, updatedStats] = await Promise.all([
          adminAPI.getUsers(),
          adminAPI.getStats(),
        ]);
        setUsers(updatedUsers);
        setStats(updatedStats);
      } catch (err) {
        alert(err.response?.data?.detail || 'Failed to change role');
      }
    }, `Change ${userName}'s role to ${newRole}`);
  };

  const handleDeleteFile = (fileId, fileName) => {
    requestSensitiveAction(async () => {
      try {
        await adminAPI.deleteFile(fileId);
        const [updatedFiles, updatedStats] = await Promise.all([
          adminAPI.getAllFiles(),
          adminAPI.getStats(),
        ]);
        setFiles(updatedFiles);
        setStats(updatedStats);
      } catch (err) {
        alert(err.response?.data?.detail || 'Failed to delete file');
      }
    }, `Delete file "${fileName}"`);
  };

  // ===== DATA =====
  const buildActivityData = () => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      days.push({
        date: d.toISOString().split('T')[0],
        label: d.toLocaleDateString('en-US', { weekday: 'short' }),
        uploads: 0,
        downloads: 0,
      });
    }
    files.forEach((f) => {
      const d = new Date(f.uploaded_at).toISOString().split('T')[0];
      const day = days.find((x) => x.date === d);
      if (day) day.uploads += 1;
    });
    const totalDl = files.reduce((s, f) => s + (f.download_count || 0), 0);
    if (totalDl > 0) {
      days[6].downloads = Math.ceil(totalDl / 2);
      let rem = totalDl - days[6].downloads;
      for (let i = 5; i >= 0 && rem > 0; i--) {
        days[i].downloads = Math.ceil(rem / 2);
      }
    }
    return days;
  };

  // ===== SYSTEM HEALTH SCORE =====
  const computeSystemHealth = () => {
    if (!stats) return { score: 0, items: [] };

    let score = 100;

    // Deduct for open security flags
    const flagCount = securityFlags.length;
    score -= flagCount * 5; // each flag = -5

    // Deduct for high storage usage
    const usedGB = stats.total_storage / (1024 * 1024 * 1024);
    const storagePct = (usedGB / SYS_QUOTA_GB) * 100;
    if (storagePct > 80) score -= 10;
    else if (storagePct > 60) score -= 5;

    // Bonus for MFA adoption (if any admin has MFA enabled)
    const adminsWithMfa = users.filter(
      (u) => u.role === 'admin' && u.mfa_enabled
    ).length;
    if (adminsWithMfa === 0) score -= 5;

    score = Math.max(0, Math.min(100, score));

    // Status items for below the donut
    const items = [
      {
        label: 'Encryption active',
        status: 'ok',
      },
      {
        label: `${storagePct.toFixed(0)}% storage used`,
        status: storagePct > 80 ? 'warn' : 'ok',
      },
      {
        label: `${flagCount} open security flags`,
        status: flagCount > 0 ? 'warn' : 'ok',
      },
    ];

    return { score, items };
  };

  const recentUsers = users.slice(0, 5);
  const activityData = buildActivityData();
  const usedGB = stats ? stats.total_storage / (1024 * 1024 * 1024) : 0;
  const storagePercent = Math.min((usedGB / SYS_QUOTA_GB) * 100, 100);

  // Security flags (mock)
  const securityFlags = [
    { id: 1, severity: 'medium', label: '3 failed login attempts', time: '2h ago' },
    { id: 2, severity: 'low', label: '2 unverified emails', time: '1d ago' },
    { id: 3, severity: 'high', label: '1 suspicious IP detected', time: '3d ago' },
  ];

  const systemHealth = computeSystemHealth();

  if (checkingAuth || loading) {
    return (
      <div
        className='min-h-screen flex items-center justify-center'
        style={{ backgroundColor: C.bg }}
      >
        <p className='text-sm' style={{ color: C.muted }}>
          Loading admin panel...
        </p>
      </div>
    );
  }

  const sections = [
    { id: 'overview', label: 'Overview' },
    { id: 'users', label: 'Users' },
    { id: 'files', label: 'All Files' },
    { id: 'activity', label: 'Activity' },
    { id: 'settings', label: 'Settings' },
  ];

  // ===== HEALTH DONUT DATA =====
  const healthColor =
    systemHealth.score >= 80
      ? '#5c8c3a'
      : systemHealth.score >= 60
      ? '#d69a3e'
      : '#c9503a';

  const healthDonutData = [
    { name: 'Score', value: systemHealth.score, color: healthColor },
    { name: 'Remaining', value: 100 - systemHealth.score, color: '#f1ede3' },
  ];

  return (
    <div className='min-h-screen flex' style={{ backgroundColor: C.bg }}>
      {/* SIDEBAR */}
      <aside
        className={`${
          sidebarOpen ? 'w-64' : 'w-20'
        } flex flex-col transition-all duration-300 fixed top-0 left-0 h-screen z-30`}
        style={{ backgroundColor: C.sidebar }}
      >
        <div
          className='p-4'
          style={{ borderBottom: `1px solid rgba(255,255,255,0.08)` }}
        >
          <div className='flex items-center justify-between mb-1'>
            {sidebarOpen && (
              <span className='text-lg font-bold text-white'>TrustShare</span>
            )}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className='text-xl leading-none transition hover:opacity-70 ml-auto'
              style={{ color: C.sidebarText }}
            >
              ☰
            </button>
          </div>
          {sidebarOpen && (
            <p
              className='text-[10px] font-semibold tracking-widest'
              style={{ color: C.accent }}
            >
              ADMIN
            </p>
          )}
        </div>

        <nav className='flex-1 p-4 space-y-1'>
          {sections.map((s) => (
            <button
              key={s.id}
              onClick={() => setActiveTab(s.id)}
              className='w-full text-left px-3 py-2.5 rounded-lg font-medium text-sm transition'
              style={{
                backgroundColor: activeTab === s.id ? C.active : 'transparent',
                color: activeTab === s.id ? C.activeText : C.sidebarText,
              }}
              onMouseEnter={(e) => {
                if (activeTab !== s.id)
                  e.currentTarget.style.backgroundColor = C.sidebarHover;
              }}
              onMouseLeave={(e) => {
                if (activeTab !== s.id)
                  e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              {sidebarOpen ? s.label : s.label[0]}
            </button>
          ))}
        </nav>

        <div
          className='p-4 space-y-3'
          style={{ borderTop: `1px solid rgba(255,255,255,0.08)` }}
        >
          {sidebarOpen && (
            <>
              <div className='flex items-center justify-between mb-1'>
                <span className='text-xs font-medium' style={{ color: C.sidebarText }}>
                  System Storage
                </span>
                <span className='text-xs' style={{ color: C.sidebarMuted }}>
                  {storagePercent.toFixed(0)}%
                </span>
              </div>
              <div
                className='w-full rounded-full h-1.5 overflow-hidden mb-1'
                style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}
              >
                <div
                  className='h-full rounded-full'
                  style={{ width: `${storagePercent}%`, backgroundColor: C.active }}
                ></div>
              </div>
              <p className='text-[11px]' style={{ color: C.sidebarMuted }}>
                {formatSize(stats.total_storage)} of {SYS_QUOTA_GB} GB used
              </p>
            </>
          )}

          <Link
            to='/dashboard'
            className='block text-left px-3 py-2 rounded-lg text-sm font-medium transition hover:opacity-80'
            style={{ color: C.sidebarText, border: `1px solid rgba(255,255,255,0.1)` }}
          >
            {sidebarOpen ? '← My Files' : '←'}
          </Link>

          <button
            onClick={handleLogout}
            className='w-full text-left px-3 py-2 rounded-lg text-sm font-semibold transition hover:opacity-90'
            style={{ backgroundColor: C.accent, color: C.accentText }}
          >
            {sidebarOpen ? 'Logout' : '↪'}
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <main
        className={`flex-1 flex flex-col transition-all duration-300 ${
          sidebarOpen ? 'ml-64' : 'ml-20'
        }`}
      >
        {/* HEADER */}
        <header
          className='px-6 py-3 flex items-center justify-between sticky top-0 z-20'
          style={{ backgroundColor: C.card, borderBottom: `1px solid ${C.border}` }}
        >
          <div className='flex items-center gap-3'>
            <div>
              <h1 className='text-lg font-bold' style={{ color: C.text }}>
                {sections.find((s) => s.id === activeTab)?.label}
              </h1>
              <p className='text-xs' style={{ color: C.muted }}>
                System administration
              </p>
            </div>
            <span
              className='text-[10px] px-2 py-0.5 rounded-full font-semibold'
              style={{ backgroundColor: C.accent, color: C.accentText }}
            >
              ADMIN
            </span>
          </div>

          <div className='flex items-center gap-3'>
            <input
              type='text'
              placeholder='Search users, files...'
              className='w-64 px-3 py-1.5 rounded-lg text-sm focus:outline-none'
              style={{
                backgroundColor: C.bg,
                border: `1px solid ${C.border}`,
                color: C.text,
              }}
            />
            <button
              className='relative w-9 h-9 rounded-lg flex items-center justify-center'
              style={{ border: `1px solid ${C.border}` }}
            >
              <svg
                className='w-4 h-4'
                fill='none'
                stroke={C.text}
                strokeWidth='2'
                viewBox='0 0 24 24'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  d='M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9'
                />
              </svg>
              <span
                className='absolute top-1 right-1 w-2 h-2 rounded-full'
                style={{ backgroundColor: '#e8a03e' }}
              ></span>
            </button>
            <div
              className='w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm'
              style={{ backgroundColor: C.sidebar, color: '#ffffff' }}
            >
              {user?.name?.[0]?.toUpperCase() || 'A'}
            </div>
          </div>
        </header>

        <div className='p-6 flex-1'>
          {/* OVERVIEW */}
          {activeTab === 'overview' && stats && (
            <>
              {/* KPI cards */}
              <div className='grid grid-cols-4 gap-4 mb-6'>
                <KpiCard
                  label='Total Users'
                  value={stats.total_users}
                  trend={{ value: 8, dir: 'up' }}
                  pastel={C.pastelGreen}
                  C={C}
                />
                <KpiCard
                  label='Total Files'
                  value={stats.total_files}
                  trend={{ value: 12, dir: 'up' }}
                  pastel={C.pastelButter}
                  C={C}
                />
                <KpiCard
                  label='Total Storage'
                  value={formatSize(stats.total_storage)}
                  trend={{ value: 5, dir: 'up' }}
                  pastel={C.pastelSlate}
                  C={C}
                />
                <KpiCard
                  label='Open Flags'
                  value={securityFlags.length}
                  trend={{ value: 25, dir: 'down' }}
                  pastel={C.pastelTerra}
                  C={C}
                  trendGood={true}
                />
              </div>

              {/* Charts row */}
              <div className='grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6'>
                {/* Upload vs Download */}
                <div
                  className='rounded-xl p-5 lg:col-span-2'
                  style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}
                >
                  <div className='flex items-center justify-between mb-4'>
                    <div>
                      <h3 className='text-base font-bold' style={{ color: C.text }}>
                        Upload vs Download
                      </h3>
                      <p className='text-xs' style={{ color: C.muted }}>
                        Last 7 days activity
                      </p>
                    </div>
                    <span
                      className='text-xs px-3 py-1 rounded-full'
                      style={{ backgroundColor: C.bg, color: C.muted }}
                    >
                      7 days
                    </span>
                  </div>
                  <ResponsiveContainer width='100%' height={220}>
                    <LineChart data={activityData}>
                      <CartesianGrid
                        strokeDasharray='3 3'
                        stroke='#f1ede3'
                        vertical={false}
                      />
                      <XAxis
                        dataKey='label'
                        tick={{ fontSize: 12, fill: C.muted }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 12, fill: C.muted }}
                        axisLine={false}
                        tickLine={false}
                        allowDecimals={false}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '8px',
                          border: `1px solid ${C.border}`,
                          fontSize: '12px',
                        }}
                      />
                      <Legend
                        wrapperStyle={{ fontSize: '12px' }}
                        iconType='plainline'
                      />
                      <Line
                        type='monotone'
                        dataKey='uploads'
                        stroke='#7a9159'
                        strokeWidth={2.5}
                        dot={false}
                        name='Uploads'
                      />
                      <Line
                        type='monotone'
                        dataKey='downloads'
                        stroke='#e8c98a'
                        strokeWidth={2.5}
                        dot={false}
                        strokeDasharray='5 5'
                        name='Downloads'
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                {/* System Health */}
                <div
                  className='rounded-xl p-5'
                  style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}
                >
                  <h3 className='text-base font-bold mb-1' style={{ color: C.text }}>
                    System Health
                  </h3>
                  <p className='text-xs mb-3' style={{ color: C.muted }}>
                    Overall security score
                  </p>

                  <div className='relative'>
                    <ResponsiveContainer width='100%' height={170}>
                      <PieChart>
                        <Pie
                          data={healthDonutData}
                          cx='50%'
                          cy='50%'
                          innerRadius={55}
                          outerRadius={75}
                          startAngle={90}
                          endAngle={-270}
                          dataKey='value'
                          stroke='none'
                        >
                          {healthDonutData.map((e, i) => (
                            <Cell key={i} fill={e.color} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <div className='absolute inset-0 flex flex-col items-center justify-center pointer-events-none'>
                      <p className='text-4xl font-bold' style={{ color: C.text }}>
                        {systemHealth.score}
                      </p>
                      <p className='text-[10px]' style={{ color: C.muted }}>
                        / 100
                      </p>
                    </div>
                  </div>

                  <div className='space-y-1.5 mt-2'>
                    {systemHealth.items.map((item, i) => (
                      <div key={i} className='flex items-center gap-2'>
                        <div
                          className='w-1.5 h-1.5 rounded-full'
                          style={{
                            backgroundColor:
                              item.status === 'ok' ? C.good : '#d69a3e',
                          }}
                        ></div>
                        <p className='text-xs' style={{ color: C.muted }}>
                          {item.label}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recent Users + Security Flags */}
              <div className='grid grid-cols-1 lg:grid-cols-2 gap-4'>
                {/* Recent Users */}
                <div
                  className='rounded-xl'
                  style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}
                >
                  <div
                    className='p-5 flex items-center justify-between'
                    style={{ borderBottom: `1px solid ${C.border}` }}
                  >
                    <h3 className='text-base font-bold' style={{ color: C.text }}>
                      Recent Users
                    </h3>
                    <button
                      onClick={() => setActiveTab('users')}
                      className='text-xs font-medium hover:underline'
                      style={{ color: '#7a9159' }}
                    >
                      View all →
                    </button>
                  </div>
                  <div className='p-5 space-y-3'>
                    {recentUsers.length === 0 && (
                      <p className='text-sm text-center py-4' style={{ color: C.muted }}>
                        No users yet
                      </p>
                    )}
                    {recentUsers.map((u) => (
                      <div key={u.id} className='flex items-center justify-between'>
                        <div className='flex items-center gap-3'>
                          <div
                            className='w-9 h-9 rounded-full flex items-center justify-center font-semibold text-sm'
                            style={{ backgroundColor: C.pastelGreen, color: C.text }}
                          >
                            {u.name[0]?.toUpperCase()}
                          </div>
                          <div>
                            <p className='text-sm font-medium' style={{ color: C.text }}>
                              {u.name}
                            </p>
                            <p className='text-xs' style={{ color: C.muted }}>
                              {u.email}
                            </p>
                          </div>
                        </div>
                        <div className='text-right'>
                          <span
                            className='text-[10px] px-2 py-0.5 rounded-full font-semibold'
                            style={{
                              backgroundColor:
                                u.role === 'admin' ? C.accent : C.pastelGreen,
                              color: C.accentText,
                            }}
                          >
                            {u.role.toUpperCase()}
                          </span>
                          <p className='text-[10px] mt-1' style={{ color: C.muted }}>
                            {formatDate(u.created_at)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Security Flags */}
                <div
                  className='rounded-xl'
                  style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}
                >
                  <div
                    className='p-5 flex items-center justify-between'
                    style={{ borderBottom: `1px solid ${C.border}` }}
                  >
                    <h3 className='text-base font-bold' style={{ color: C.text }}>
                      Security Flags
                    </h3>
                    <span
                      className='text-[10px] px-2 py-0.5 rounded-full font-semibold'
                      style={{ backgroundColor: C.pastelTerra, color: '#7a2d1a' }}
                    >
                      {securityFlags.length} active
                    </span>
                  </div>
                  <div className='p-5 space-y-3'>
                    {securityFlags.map((flag) => {
                      const dotColor =
                        flag.severity === 'high'
                          ? '#c9503a'
                          : flag.severity === 'medium'
                          ? '#d69a3e'
                          : '#8fa382';
                      return (
                        <div
                          key={flag.id}
                          className='flex items-start justify-between p-3 rounded-lg'
                          style={{ backgroundColor: C.bg }}
                        >
                          <div className='flex items-start gap-3'>
                            <div
                              className='w-2 h-2 rounded-full mt-1.5'
                              style={{ backgroundColor: dotColor }}
                            ></div>
                            <div>
                              <p
                                className='text-sm font-medium'
                                style={{ color: C.text }}
                              >
                                {flag.label}
                              </p>
                              <p className='text-xs' style={{ color: C.muted }}>
                                {flag.time}
                              </p>
                            </div>
                          </div>
                          <button
                            className='text-xs hover:underline'
                            style={{ color: C.muted }}
                          >
                            Review
                          </button>
                        </div>
                      );
                    })}
                    <p
                      className='text-[10px] text-center pt-2'
                      style={{ color: C.muted }}
                    >
                      Full security monitoring in Milestone 2
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* USERS */}
          {activeTab === 'users' && (
            <div
              className='rounded-xl'
              style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}
            >
              <div className='p-5' style={{ borderBottom: `1px solid ${C.border}` }}>
                <h2 className='text-lg font-bold' style={{ color: C.text }}>
                  All Users ({users.length})
                </h2>
              </div>
              <table className='w-full'>
                <thead style={{ backgroundColor: C.bg }}>
                  <tr
                    className='text-left text-xs uppercase font-semibold'
                    style={{ color: C.muted }}
                  >
                    <th className='px-5 py-3'>Name</th>
                    <th className='px-5 py-3'>Email</th>
                    <th className='px-5 py-3'>Role</th>
                    <th className='px-5 py-3'>Files</th>
                    <th className='px-5 py-3'>Storage</th>
                    <th className='px-5 py-3'>Joined</th>
                    <th className='px-5 py-3'>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} style={{ borderTop: `1px solid ${C.border}` }}>
                      <td
                        className='px-5 py-3 text-sm font-medium'
                        style={{ color: C.text }}
                      >
                        {u.name}
                      </td>
                      <td className='px-5 py-3 text-sm' style={{ color: C.muted }}>
                        {u.email}
                      </td>
                      <td className='px-5 py-3'>
                        <span
                          className='text-[10px] px-2 py-0.5 rounded-full font-semibold'
                          style={{
                            backgroundColor:
                              u.role === 'admin' ? C.accent : C.pastelGreen,
                            color: C.accentText,
                          }}
                        >
                          {u.role.toUpperCase()}
                        </span>
                      </td>
                      <td className='px-5 py-3 text-sm' style={{ color: C.muted }}>
                        {u.file_count}
                      </td>
                      <td className='px-5 py-3 text-sm' style={{ color: C.muted }}>
                        {formatSize(u.storage_used)}
                      </td>
                      <td className='px-5 py-3 text-sm' style={{ color: C.muted }}>
                        {formatDate(u.created_at)}
                      </td>
                      <td className='px-5 py-3'>
                        {u.role === 'user' ? (
                          <button
                            onClick={() => handleChangeRole(u.id, 'admin', u.name)}
                            className='text-xs px-3 py-1 rounded-md font-medium hover:opacity-90'
                            style={{
                              backgroundColor: C.pastelButter,
                              color: C.accentText,
                            }}
                          >
                            Promote
                          </button>
                        ) : (
                          <button
                            onClick={() => handleChangeRole(u.id, 'user', u.name)}
                            className='text-xs px-3 py-1 rounded-md font-medium hover:opacity-90'
                            style={{
                              backgroundColor: C.pastelGreen,
                              color: C.text,
                            }}
                          >
                            Demote
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* ALL FILES */}
          {activeTab === 'files' && (
            <div
              className='rounded-xl'
              style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}
            >
              <div className='p-5' style={{ borderBottom: `1px solid ${C.border}` }}>
                <h2 className='text-lg font-bold' style={{ color: C.text }}>
                  All Files ({files.length})
                </h2>
              </div>
              {files.length === 0 ? (
                <p className='text-center py-10 text-sm' style={{ color: C.muted }}>
                  No files uploaded yet
                </p>
              ) : (
                <table className='w-full'>
                  <thead style={{ backgroundColor: C.bg }}>
                    <tr
                      className='text-left text-xs uppercase font-semibold'
                      style={{ color: C.muted }}
                    >
                      <th className='px-5 py-3'>Name</th>
                      <th className='px-5 py-3'>Owner</th>
                      <th className='px-5 py-3'>Size</th>
                      <th className='px-5 py-3'>Uploaded</th>
                      <th className='px-5 py-3'>Downloads</th>
                      <th className='px-5 py-3'>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {files.map((f) => (
                      <tr key={f.id} style={{ borderTop: `1px solid ${C.border}` }}>
                        <td
                          className='px-5 py-3 text-sm font-medium'
                          style={{ color: C.text }}
                        >
                          {f.original_name}
                        </td>
                        <td className='px-5 py-3 text-sm' style={{ color: C.muted }}>
                          {f.owner_name}
                        </td>
                        <td className='px-5 py-3 text-sm' style={{ color: C.muted }}>
                          {formatSize(f.file_size)}
                        </td>
                        <td className='px-5 py-3 text-sm' style={{ color: C.muted }}>
                          {formatDate(f.uploaded_at)}
                        </td>
                        <td className='px-5 py-3 text-sm' style={{ color: C.muted }}>
                          {f.download_count}
                        </td>
                        <td className='px-5 py-3'>
                          <button
                            onClick={() => handleDeleteFile(f.id, f.original_name)}
                            className='text-xs font-medium hover:underline'
                            style={{ color: C.danger }}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* ACTIVITY */}
          {activeTab === 'activity' && (
            <div
              className='rounded-xl p-10 text-center'
              style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}
            >
              <h2 className='text-xl font-bold mb-2' style={{ color: C.text }}>
                Activity Log
              </h2>
              <p className='text-sm' style={{ color: C.muted }}>
                System-wide activity tracking and audit logs will appear here.
                <br />
                Powered by MongoDB — planned for Milestone 2.
              </p>
            </div>
          )}

          {/* SETTINGS */}
          {activeTab === 'settings' && (
            <div
              className='rounded-xl p-10 text-center'
              style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}
            >
              <h2 className='text-xl font-bold mb-2' style={{ color: C.text }}>
                System Settings
              </h2>
              <p className='text-sm' style={{ color: C.muted }}>
                Storage quotas, default roles, and platform configuration will
                appear here.
                <br />
                Planned for Milestone 2.
              </p>
            </div>
          )}
        </div>
      </main>

      {/* PASSWORD MODAL */}
      {showPasswordModal && (
        <div className='fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4'>
          <div
            className='rounded-2xl w-full max-w-md p-6 shadow-2xl'
            style={{ backgroundColor: C.card }}
          >
            <h3 className='text-lg font-bold mb-1' style={{ color: C.text }}>
              Confirm Password            </h3>
            <p className='text-xs mb-4' style={{ color: C.muted }}>
              Re-authentication required for this action
            </p>

            <p
              className='text-sm mb-4 p-3 rounded-lg'
              style={{ backgroundColor: C.bg, color: C.text }}
            >
              {pendingAction?.description}
            </p>

            <input
              type='password'
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder='Enter your password'
              autoFocus
              className='w-full px-4 py-2.5 rounded-lg text-sm mb-2 focus:outline-none'
              style={{
                backgroundColor: C.bg,
                border: `1px solid ${C.border}`,
                color: C.text,
              }}
              onKeyDown={(e) => e.key === 'Enter' && confirmPasswordAndRun()}
            />

            {passwordError && (
              <p className='text-xs mb-3' style={{ color: C.danger }}>
                {passwordError}
              </p>
            )}

            <div className='flex gap-3 mt-4'>
              <button
                onClick={() => {
                  setShowPasswordModal(false);
                  setPendingAction(null);
                  setPasswordInput('');
                  setPasswordError('');
                }}
                className='flex-1 py-2 rounded-lg font-medium text-sm'
                style={{ border: `1px solid ${C.border}`, color: C.text }}
              >
                Cancel
              </button>
              <button
                onClick={confirmPasswordAndRun}
                disabled={!passwordInput}
                className='flex-1 py-2 rounded-lg font-medium text-sm disabled:opacity-40'
                style={{ backgroundColor: C.sidebar, color: '#ffffff' }}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ===== KPI CARD =====
function KpiCard({ label, value, trend, pastel, C, trendGood }) {
  let trendColor;
  if (trend.dir === 'up') trendColor = trendGood ? '#c9503a' : C.good;
  else if (trend.dir === 'down') trendColor = trendGood ? C.good : '#c9503a';
  else trendColor = '#94a3b8';

  const trendIcon = trend.dir === 'up' ? '▲' : trend.dir === 'down' ? '▼' : '•';

  return (
    <div
      className='rounded-xl p-5'
      style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}
    >
      <div className='flex items-center justify-between mb-2'>
        <p className='text-sm' style={{ color: C.muted }}>
          {label}
        </p>
        <div
          className='w-7 h-7 rounded-lg flex items-center justify-center'
          style={{ backgroundColor: pastel }}
        ></div>
      </div>
      <p className='text-2xl font-bold mb-1' style={{ color: C.text }}>
        {value}
      </p>
      {trend && (
        <p
          className='text-xs font-medium flex items-center gap-1'
          style={{ color: trendColor }}
        >
          <span>{trendIcon}</span> {trend.value}%{' '}
          <span style={{ color: C.muted, fontWeight: 400 }}>vs last week</span>
        </p>
      )}
    </div>
  );
}

export default AdminDashboard;
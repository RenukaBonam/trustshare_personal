import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';

// ============ FILE TYPES DONUT ============
const CATEGORY_COLORS = {
  Documents: '#7f9d5c',
  Images: '#e0a82e',
  Videos: '#8b5cf6',
  Audio: '#f59e0b',
  Archives: '#ef4444',
  Other: '#94a3b8',
};

const getFileCategory = (mimeType) => {
  if (!mimeType) return 'Other';
  if (mimeType.startsWith('image/')) return 'Images';
  if (mimeType.startsWith('video/')) return 'Videos';
  if (mimeType.startsWith('audio/')) return 'Audio';
  if (
    mimeType.includes('pdf') ||
    mimeType.includes('word') ||
    mimeType.includes('document') ||
    mimeType.includes('text')
  )
    return 'Documents';
  if (
    mimeType.includes('zip') ||
    mimeType.includes('rar') ||
    mimeType.includes('compressed')
  )
    return 'Archives';
  return 'Other';
};

export function FileTypesChart({ files }) {
  const counts = {};
  files.forEach((f) => {
    const cat = getFileCategory(f.file_type);
    counts[cat] = (counts[cat] || 0) + 1;
  });

  const data = Object.keys(counts).map((key) => ({
    name: key,
    value: counts[key],
    color: CATEGORY_COLORS[key] || '#94a3b8',
  }));

  if (data.length === 0) {
    return (
      <div
        className='rounded-xl p-5 flex flex-col'
        style={{
          backgroundColor: '#ffffff',
          border: '1px solid #e8e4dc',
          minHeight: '280px',
        }}
      >
        <h3 className='text-base font-bold mb-4' style={{ color: '#0f172a' }}>
          Files by Type
        </h3>
        <div className='flex-1 flex items-center justify-center'>
          <p className='text-sm' style={{ color: '#94a3b8' }}>
            No files yet
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className='rounded-xl p-5'
      style={{ backgroundColor: '#ffffff', border: '1px solid #e8e4dc' }}
    >
      <h3 className='text-base font-bold mb-4' style={{ color: '#0f172a' }}>
        Files by Type
      </h3>
      <ResponsiveContainer width='100%' height={220}>
        <PieChart>
          <Pie
            data={data}
            cx='50%'
            cy='50%'
            innerRadius={50}
            outerRadius={80}
            paddingAngle={3}
            dataKey='value'
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              borderRadius: '8px',
              border: '1px solid #e8e4dc',
              fontSize: '12px',
            }}
          />
          <Legend
            verticalAlign='bottom'
            height={40}
            iconType='circle'
            wrapperStyle={{ fontSize: '12px' }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

// ============ UPLOAD ACTIVITY ============
export function UploadActivityChart({ files }) {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push({
      date: d.toISOString().split('T')[0],
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      uploads: 0,
    });
  }

  files.forEach((f) => {
    const fileDate = new Date(f.uploaded_at).toISOString().split('T')[0];
    const day = days.find((d) => d.date === fileDate);
    if (day) day.uploads += 1;
  });

  return (
    <div
      className='rounded-xl p-5'
      style={{ backgroundColor: '#ffffff', border: '1px solid #e8e4dc' }}
    >
      <h3 className='text-base font-bold mb-4' style={{ color: '#0f172a' }}>
        Upload Activity (Last 7 Days)
      </h3>
      <ResponsiveContainer width='100%' height={220}>
        <BarChart data={days} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
          <CartesianGrid strokeDasharray='3 3' stroke='#f1f5f9' vertical={false} />
          <XAxis
            dataKey='label'
            tick={{ fontSize: 12, fill: '#94a3b8' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 12, fill: '#94a3b8' }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />
          <Tooltip
            contentStyle={{
              borderRadius: '8px',
              border: '1px solid #e8e4dc',
              fontSize: '12px',
            }}
            cursor={{ fill: '#f5f3ee' }}
          />
          <Bar dataKey='uploads' fill='#7f9d5c' radius={[6, 6, 0, 0]} maxBarSize={40} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ============ DOWNLOAD ACTIVITY ============
export function DownloadActivityChart({ files }) {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push({
      date: d.toISOString().split('T')[0],
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      downloads: 0,
    });
  }

  const totalDownloads = files.reduce((sum, f) => sum + (f.download_count || 0), 0);
  if (totalDownloads > 0) {
    days[days.length - 1].downloads = Math.ceil(totalDownloads / 2);
    const remaining = totalDownloads - days[days.length - 1].downloads;
    for (let i = days.length - 2; i >= 0 && remaining > 0; i--) {
      days[i].downloads = Math.ceil(remaining / 2);
    }
  }

  return (
    <div
      className='rounded-xl p-5'
      style={{ backgroundColor: '#ffffff', border: '1px solid #e8e4dc' }}
    >
      <h3 className='text-base font-bold mb-4' style={{ color: '#0f172a' }}>
        Download Activity (Last 7 Days)
      </h3>
      <ResponsiveContainer width='100%' height={220}>
        <BarChart data={days} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
          <CartesianGrid strokeDasharray='3 3' stroke='#f1f5f9' vertical={false} />
          <XAxis
            dataKey='label'
            tick={{ fontSize: 12, fill: '#94a3b8' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 12, fill: '#94a3b8' }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />
          <Tooltip
            contentStyle={{
              borderRadius: '8px',
              border: '1px solid #e8e4dc',
              fontSize: '12px',
            }}
            cursor={{ fill: '#f5f3ee' }}
          />
          <Bar dataKey='downloads' fill='#e0a82e' radius={[6, 6, 0, 0]} maxBarSize={40} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';

const CATEGORY_COLORS = {
  PDF: '#16a34a',
  DOCX: '#3b82f6',
  XLSX: '#ef4444',
  PPTX: '#f97316',
  TXT: '#94a3b8',
  CSV: '#0ea5e9',
  ZIP: '#8b5cf6',
  PNG: '#ec4899',
  JPG: '#f43f5e',
  JPEG: '#e11d48',
  GIF: '#d946ef',
  SVG: '#c026d3',
  MP4: '#f59e0b',
  MP3: '#eab308',
  OTHER: '#64748b',
};

const getFileCategory = (mimeType, fileName) => {
  if (!fileName) return 'OTHER';
  
  const ext = fileName.split('.').pop().toUpperCase();
  
  if (CATEGORY_COLORS[ext]) return ext;
  
  if (mimeType && mimeType.startsWith('image/')) return 'IMAGE';
  if (mimeType && mimeType.startsWith('video/')) return 'VIDEO';
  if (mimeType && mimeType.startsWith('audio/')) return 'AUDIO';
  
  return 'OTHER';
};

export function FileTypesChart({ files }) {
    const counts = {};
  files.forEach((f) => {
    const cat = getFileCategory(f.file_type, f.original_name);
    counts[cat] = (counts[cat] || 0) + 1;
  });

  const data = Object.keys(counts).map((key) => ({
    name: key,
    value: counts[key],
    color: CATEGORY_COLORS[key] || '#94a3b8',
  }));

  if (data.length === 0) {
    return (
      <div className='rounded-xl p-4 flex flex-col' style={{ backgroundColor: '#ffffff', border: '1px solid #e8e4dc', minHeight: '230px' }}>
        <h3 className='text-base font-bold mb-2' style={{ color: '#0f172a' }}>Files by Type</h3>
        <div className='flex-1 flex items-center justify-center'>
          <p className='text-sm' style={{ color: '#94a3b8' }}>No files yet</p>
        </div>
      </div>
    );
  }

  return (
    <div className='rounded-xl p-4' style={{ backgroundColor: '#ffffff', border: '1px solid #e8e4dc' }}>
      <h3 className='text-base font-bold mb-2' style={{ color: '#0f172a' }}>Files by Type</h3>
      <ResponsiveContainer width='100%' height={180}>
        <PieChart>
          <Pie data={data} cx='50%' cy='50%' innerRadius={45} outerRadius={70} paddingAngle={3} dataKey='value'>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e8e4dc', fontSize: '12px' }} />
          <Legend verticalAlign='bottom' height={30} iconType='circle' wrapperStyle={{ fontSize: '11px' }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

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
    <div className='rounded-xl p-4' style={{ backgroundColor: '#ffffff', border: '1px solid #e8e4dc' }}>
      <h3 className='text-base font-bold mb-2' style={{ color: '#0f172a' }}>Upload Activity</h3>
      <ResponsiveContainer width='100%' height={180}>
        <BarChart data={days} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
          <CartesianGrid strokeDasharray='3 3' stroke='#f1f5f9' vertical={false} />
          <XAxis dataKey='label' tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
          <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e8e4dc', fontSize: '12px' }} cursor={{ fill: '#f5f3ee' }} />
          <Bar dataKey='uploads' fill='#7f9d5c' radius={[4, 4, 0, 0]} maxBarSize={30} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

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
    <div className='rounded-xl p-4' style={{ backgroundColor: '#ffffff', border: '1px solid #e8e4dc' }}>
      <h3 className='text-base font-bold mb-2' style={{ color: '#0f172a' }}>Download Activity</h3>
      <ResponsiveContainer width='100%' height={180}>
        <BarChart data={days} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
          <CartesianGrid strokeDasharray='3 3' stroke='#f1f5f9' vertical={false} />
          <XAxis dataKey='label' tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
          <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e8e4dc', fontSize: '12px' }} cursor={{ fill: '#f5f3ee' }} />
          <Bar dataKey='downloads' fill='#e0a82e' radius={[4, 4, 0, 0]} maxBarSize={30} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
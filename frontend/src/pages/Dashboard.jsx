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
    <div className='min-h-screen bg-gray-100 flex'>
      <aside
        className={`${
          sidebarOpen ? 'w-64' : 'w-20'
        } bg-gray-900 text-white flex flex-col transition-all duration-300`}
      >
        <div className='p-4 border-b border-gray-700 flex items-center justify-between'>
          {sidebarOpen && (
            <div>
              <h1 className='text-2xl font-bold text-white'>TrustShare</h1>
              <p className='text-xs text-gray-400 mt-1'>Secure File Sharing</p>
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className='text-white hover:text-gray-300 text-2xl leading-none'
            title='Toggle Sidebar'
          >
            ☰
          </button>
        </div>

        <nav className='flex-1 p-4 space-y-2'>
          <button className='w-full text-left px-4 py-2 bg-blue-600 rounded-lg font-medium flex items-center gap-3'>
            <svg className='w-5 h-5 shrink-0' fill='none' stroke='currentColor' strokeWidth='2' viewBox='0 0 24 24'>
              <path strokeLinecap='round' strokeLinejoin='round' d='M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z' />
            </svg>
            {sidebarOpen && 'My Files'}
          </button>
          <button className='w-full text-left px-4 py-2 hover:bg-gray-800 rounded-lg flex items-center gap-3'>
            <svg className='w-5 h-5 shrink-0' fill='none' stroke='currentColor' strokeWidth='2' viewBox='0 0 24 24'>
              <path strokeLinecap='round' strokeLinejoin='round' d='M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1' />
            </svg>
            {sidebarOpen && 'Share Links'}
          </button>
          <button className='w-full text-left px-4 py-2 hover:bg-gray-800 rounded-lg flex items-center gap-3'>
            <svg className='w-5 h-5 shrink-0' fill='none' stroke='currentColor' strokeWidth='2' viewBox='0 0 24 24'>
              <path strokeLinecap='round' strokeLinejoin='round' d='M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' />
            </svg>
            {sidebarOpen && 'Activity'}
          </button>
          <button className='w-full text-left px-4 py-2 hover:bg-gray-800 rounded-lg flex items-center gap-3'>
            <svg className='w-5 h-5 shrink-0' fill='none' stroke='currentColor' strokeWidth='2' viewBox='0 0 24 24'>
              <path strokeLinecap='round' strokeLinejoin='round' d='M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z' />
              <path strokeLinecap='round' strokeLinejoin='round' d='M15 12a3 3 0 11-6 0 3 3 0 016 0z' />
            </svg>
            {sidebarOpen && 'Settings'}
          </button>
        </nav>

        <div className='p-4 border-t border-gray-700'>
          <button
            onClick={handleLogout}
            className='w-full text-left px-4 py-2 hover:bg-red-600 rounded-lg text-red-300 hover:text-white flex items-center gap-3'
          >
            <svg className='w-5 h-5 shrink-0' fill='none' stroke='currentColor' strokeWidth='2' viewBox='0 0 24 24'>
              <path strokeLinecap='round' strokeLinejoin='round' d='M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1' />
            </svg>
            {sidebarOpen && 'Logout'}
          </button>
        </div>
      </aside>
      
      <main className='flex-1 flex flex-col'>
        <header className='bg-white shadow-sm px-6 py-4 flex items-center justify-between'>
          <input
            type='text'
            placeholder='Search files...'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className='w-96 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500'
          />
          <div className='flex items-center gap-3'>
            <span className='text-sm text-gray-600'>Welcome</span>
            <div className='w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold'>
              R
            </div>
          </div>
        </header>

        <div className='p-6 flex-1'>
          <div className='grid grid-cols-3 gap-4 mb-6'>
            <div className='bg-white rounded-xl p-5 shadow-sm'>
              <p className='text-sm text-gray-500'>Total Files</p>
              <p className='text-2xl font-bold text-gray-800'>{files.length}</p>
            </div>
            <div className='bg-white rounded-xl p-5 shadow-sm'>
              <p className='text-sm text-gray-500'>Storage Used</p>
              <p className='text-2xl font-bold text-gray-800'>7.7MB</p>
            </div>
            <div className='bg-white rounded-xl p-5 shadow-sm'>
              <p className='text-sm text-gray-500'>Shared Links</p>
              <p className='text-2xl font-bold text-gray-800'>0</p>
            </div>
          </div>

          <div className='bg-white rounded-xl shadow-sm'>
            <div className='p-5 border-b border-gray-200 flex items-center justify-between'>
              <h2 className='text-lg font-bold text-gray-800'>My Files</h2>
              <button
                onClick={() => setIsModelOpen(true)}
                className='bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium'
              >
                Upload File
              </button>
            </div>

            <table className='w-full'>
              <thead className='bg-gray-50 text-left text-xs uppercase text-gray-500'>
                <tr>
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
                    className='border-t border-gray-100 hover:bg-gray-50'
                  >
                    <td className='px-5 py-3 font-medium text-gray-800'>
                      {file.name}
                    </td>
                    <td className='px-5 py-3 text-gray-600'>{file.size}</td>
                    <td className='px-5 py-3 text-gray-600'>{file.date}</td>
                    <td className='px-5 py-3 space-x-2'>
                      <button
                        onClick={() => handleDownload(file)}
                        className='text-blue-600 hover:underline text-sm'
                      >
                        Download
                      </button>
                      <button
                        onClick={() => handleDelete(file.id)}
                        className='text-red-600 hover:underline text-sm'
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredFiles.length === 0 && (
              <p className='text-center text-gray-500 py-8'>No files found</p>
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
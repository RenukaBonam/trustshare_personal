import React from 'react'
import {useState} from 'react';
import {useNavigate} from 'react-router-dom';

function Dashboard(){

  const navigate = useNavigate();
  const [files, setFiles] = useState([
    {id:1, name: 'project-report.pdf', size: '2.4MB', date: '2026-10-11'},
    {id:2, name: 'presentation.pptx', size: '5.1MB', date: '2026-10-10'},
    {id:3, name: 'notes.docx', size: '245KB', date: '2026-10-09'},
  ])
  const [search, setSearch] = useState('');

  const handleLogout=()=>{
    navigate('/login')
  }

  const filteredFiles = files.filter((f)=>
    f.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className='min-h-screen bg-gray-100 flex'>
      <aside className='w-64 bg-gray-900 text-white flex flex-col'>
        <div className='p-6 border-b border-gray-700'>
          <h1 className='text-2xl font-bold'>TrustShare</h1>
          <p className='text-xs text-gray-400 mt-1'>Secure File Sharing</p>
        </div>

        <nav className='flex-1 p-4 space-y-2'>
          <button className='w-full text-left px-4 py-2 bg-blue-600 rounded-lg font-medium'>My Files</button>
          <button className='w-full text-left px-4 py-2 hover:bg-gray-800 rounded-lg'>Share Links</button>
          <button className='w-full text-left px-4 py-2 hover:bg-gray-800 rounded-lg'>Activity</button>
          <button className='w-full text-left px-4 py-2 hover:bg-gray-800 rounded-lg'>Settings</button>
        </nav>

        <div className='p-4 border-t border-gray-700'>
          <button onClick={handleLogout} className='w-full text-left px-4 py-2 hover:bg-red-600 rounded-lg text-red-300 hover:text:white'>Logout</button>
        </div>
      </aside>

      <main className='flex-1 flex flex-col'>
        <header className='bg-white shadow-sm px-6 py-4 flex items-center justify-between'>
          <input type="text" placeholder='Search files...' value={search} onChange={(e)=> setSearch(e.target.value)} className='w-96 px-4 py-2 border border-gray-300' rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/>
          <div className='flex items-center gap-3'>
            <span className='text-sm text-gray-600'>Welcome</span>
            <div className='w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold'>R</div>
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
              <h2 className='text-;g font-bold text-gray-800'>My Files</h2>
              <button className='bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium'>Upload File</button>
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
                {filteredFiles.map((file)=>(
                  <tr key={file.id} className='border-t border-gray-100 hover:bg-gray-50'>
                    <td className="px-5 py-3 font-medium text-gray-800">{file.name}</td>
                    <td className="px-5 py-3 text-gray-600">{file.size}</td>
                    <td className="px-5 py-3 text-gray-600">{file.date}</td>
                    <td className="px-5 py-3 space-x-2">
                      <button className='text-blue-600 hover:underline text-sm'>Download</button>
                      <button className='text-red-600 hover:underline text-sm'>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredFiles.length===0 && (
              <p className='text-center text-gray-500 py-8'>No files found</p>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

export default Dashboard

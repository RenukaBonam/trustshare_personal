import { useState } from 'react';

function UploadModal({ isOpen, onClose, onUpload }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };

 const handleUpload = async () => {
  if (!selectedFile) return;

  setUploading(true);
  setProgress(10);

  let current = 10;
  const progressInterval = setInterval(() => {
    current += 15;
    if (current < 90) setProgress(current);
  }, 100);

  try {
    await onUpload(selectedFile);
    clearInterval(progressInterval);
    setProgress(100);

    setTimeout(() => {
      setUploading(false);
      setSelectedFile(null);
      setProgress(0);
      onClose();
    }, 500);
  } catch (err) {
    clearInterval(progressInterval);
    setUploading(false);
    setProgress(0);
    alert('Upload failed: ' + (err.response?.data?.detail || err.message));
  }
};

  return (
    <div className='fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4'>
      <div
        className='rounded-2xl w-full max-w-md p-6 shadow-2xl'
        style={{ backgroundColor: '#ffffff' }}
      >
        <div className='flex items-center justify-between mb-4'>
          <h2 className='text-xl font-bold' style={{ color: '#0f172a' }}>
            Upload File
          </h2>
          <button
            onClick={onClose}
            className='text-2xl leading-none transition hover:opacity-70'
            style={{ color: '#64748b' }}
          >
            ×
          </button>
        </div>

        {!uploading ? (
          <>
            <label
              className='block rounded-2xl p-8 text-center cursor-pointer transition'
              style={{
                border: '2px dashed #cbd5e1',
                backgroundColor: '#f8fafc',
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.borderColor = '#2563eb')
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.borderColor = '#cbd5e1')
              }
            >
              <input
                type='file'
                onChange={handleFileChange}
                className='hidden'
              />
              <div className='text-5xl mb-2'>📁</div>
              <p className='font-medium' style={{ color: '#0f172a' }}>
                {selectedFile ? selectedFile.name : 'Click to select a file'}
              </p>
              <p className='text-xs mt-1' style={{ color: '#94a3b8' }}>
                Max Size: 10 MB
              </p>
            </label>

            <div className='flex gap-3 mt-6'>
              <button
                onClick={onClose}
                className='flex-1 py-2 rounded-lg font-medium text-sm transition hover:bg-gray-50'
                style={{
                  border: '1px solid #e2e8f0',
                  color: '#0f172a',
                  backgroundColor: 'transparent',
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleUpload}
                disabled={!selectedFile}
                className='flex-1 py-2 rounded-lg font-medium text-sm transition hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed'
                style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
              >
                Upload
              </button>
            </div>
          </>
        ) : (
          <div className='py-6'>
            <p
              className='text-center font-medium mb-3'
              style={{ color: '#0f172a' }}
            >
              Uploading {selectedFile?.name}
            </p>
            <div
              className='w-full rounded-full h-3 overflow-hidden'
              style={{ backgroundColor: '#e2e8f0' }}
            >
              <div
                className='h-full transition-all duration-100'
                style={{ width: `${progress}%`, backgroundColor: '#2563eb' }}
              ></div>
            </div>
            <p
              className='text-center text-sm mt-3'
              style={{ color: '#64748b' }}
            >
              {progress}%
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default UploadModal;
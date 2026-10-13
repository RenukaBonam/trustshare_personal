import { useState } from 'react';

function UploadModal({ isOpen, onClose, onUpload }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  const handleUpload = () => {
    if (!selectedFile) return;

    setUploading(true);
    setProgress(0);

    let current = 0;
    const interval = setInterval(() => {
      current += 10;

      if (current >= 100) {
        clearInterval(interval);
        setProgress(100);

        setTimeout(() => {
          onUpload({
            id: Date.now(),
            name: selectedFile.name,
            size: (selectedFile.size / 1024 / 1024).toFixed(2) + ' MB',
            date: new Date().toISOString().split('T')[0],
          });
          setUploading(false);
          setSelectedFile(null);
          setProgress(0);
          onClose();
        }, 500);
      } else {
        setProgress(current);
      }
    }, 150);
  };

  return (
    <div className='fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4'>
      <div
        className='rounded-2xl w-full max-w-md p-6 shadow-2xl'
        style={{ backgroundColor: '#faf6f2' }}
      >
        <div className='flex items-center justify-between mb-4'>
          <h2 className='text-xl font-bold' style={{ color: '#683b2b' }}>
            Upload File
          </h2>
          <button
            onClick={onClose}
            className='text-2xl leading-none transition hover:opacity-70'
            style={{ color: '#683b2b' }}
          >
            ×
          </button>
        </div>

        {!uploading ? (
          <>
            <label
              className='block rounded-2xl p-8 text-center cursor-pointer transition'
              style={{
                border: '2px dashed #ded1bd',
                backgroundColor: '#ffffff',
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.borderColor = '#d49e8d')
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.borderColor = '#ded1bd')
              }
            >
              <input
                type='file'
                onChange={handleFileChange}
                className='hidden'
              />
              <div className='text-5xl mb-2'>📁</div>
              <p className='font-medium' style={{ color: '#683b2b' }}>
                {selectedFile ? selectedFile.name : 'Click to select a file'}
              </p>
              <p className='text-xs mt-1' style={{ color: '#683b2b', opacity: 0.5 }}>
                Max Size: 10 MB
              </p>
            </label>

            <div className='flex gap-3 mt-6'>
              <button
                onClick={onClose}
                className='flex-1 py-2 rounded-lg font-medium transition hover:opacity-80'
                style={{
                  border: '1px solid #ded1bd',
                  color: '#683b2b',
                  backgroundColor: 'transparent',
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleUpload}
                disabled={!selectedFile}
                className='flex-1 py-2 rounded-lg font-medium transition hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed'
                style={{ backgroundColor: '#683b2b', color: '#faf6f2' }}
              >
                Upload
              </button>
            </div>
          </>
        ) : (
          <div className='py-6'>
            <p
              className='text-center font-medium mb-3'
              style={{ color: '#683b2b' }}
            >
              Uploading {selectedFile?.name}
            </p>
            <div
              className='w-full rounded-full h-3 overflow-hidden'
              style={{ backgroundColor: '#ded1bd' }}
            >
              <div
                className='h-full transition-all duration-100'
                style={{ width: `${progress}%`, backgroundColor: '#d49e8d' }}
              ></div>
            </div>
            <p
              className='text-center text-sm mt-3'
              style={{ color: '#683b2b', opacity: 0.7 }}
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
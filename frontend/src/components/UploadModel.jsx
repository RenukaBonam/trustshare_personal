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
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-800">Upload File</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
          >
            ×
          </button>
        </div>

        {!uploading ? (
          <>
            <label className="block border-2 border-dashed border-gray-300 rounded-2xl p-8 text-center hover:border-blue-500 cursor-pointer transition">
              <input
                type="file"
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="text-5xl mb-2">📁</div>
              <p className="text-gray-600 font-medium">
                {selectedFile ? selectedFile.name : 'Click to select a file'}
              </p>
              <p className="text-xs text-gray-400 mt-1">Max Size: 10 MB</p>
            </label>

            <div className="flex gap-3 mt-6">
              <button
                onClick={onClose}
                className="flex-1 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleUpload}
                disabled={!selectedFile}
                className="flex-1 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                Upload
              </button>
            </div>
          </>
        ) : (
          <div className="py-6">
            <p className="text-center text-gray-600 font-medium mb-3">
              Uploading {selectedFile?.name}
            </p>
            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <div
                className="bg-blue-600 h-full transition-all duration-100"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <p className="text-center text-sm text-gray-500 mt-3">{progress}%</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default UploadModal;
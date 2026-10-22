import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:8000';

function SharedFile() {
  const { token } = useParams();
  const [status, setStatus] = useState('loading'); // loading, ready, error
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const verifyLink = async () => {
      try {
        // Use GET with Range header to verify without downloading the whole file
        await axios.get(`${API_BASE_URL}/files/share/${token}`, {
          headers: { Range: 'bytes=0-0' },
        });
        setStatus('ready');
      } catch (err) {
        setStatus('error');
        // Handle CORS or 404 errors
        const msg = err.response?.data?.detail || 'Invalid or expired link';
        setErrorMessage(msg);
      }
    };
    verifyLink();
  }, [token]);

  const handleDownload = () => {
    // Triggers the browser to download the file
    window.location.href = `${API_BASE_URL}/files/share/${token}`;
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: '#f9f7f2' }}>
      <div className="bg-white p-10 rounded-2xl shadow-xl max-w-md w-full text-center border" style={{ borderColor: '#e8e5dc' }}>
        
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 bg-green-100 text-green-600 text-3xl">
          🔒
        </div>
        
        <h1 className="text-2xl font-bold mb-2 text-gray-800">Secure File Share</h1>
        
        {status === 'loading' && <p className="text-gray-500">Verifying secure link...</p>}
        
        {status === 'error' && (
          <div>
            <p className="text-red-500 mb-6">{errorMessage}</p>
            <p className="text-sm text-gray-500">Please ask the sender for a new link.</p>
          </div>
        )}

        {status === 'ready' && (
          <div>
            <p className="text-gray-500 mb-6">This file has been shared securely. It is decrypted in memory and will never be stored in plain text.</p>
            <button
              onClick={handleDownload}
              className="w-full py-3 rounded-xl font-semibold text-white transition hover:opacity-90"
              style={{ backgroundColor: '#2d4a2f' }}
            >
              Download File
            </button>
          </div>
        )}

        <div className="mt-8 pt-6 border-t" style={{ borderColor: '#e8e5dc' }}>
          <p className="text-xs text-gray-400">Powered by TrustShare</p>
        </div>
      </div>
    </div>
  );
}

export default SharedFile;
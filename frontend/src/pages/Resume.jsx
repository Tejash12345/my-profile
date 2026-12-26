import { useState, useEffect, useCallback } from 'react';
import { api } from '../lib/api';

const MAX_SIZE = 4 * 1024 * 1024;

const Resume = () => {
  const [resumeUrl, setResumeUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ text: '', isError: false });
  const [pendingFile, setPendingFile] = useState(null);
  const [adminToken, setAdminToken] = useState('');

  const fetchResume = useCallback(async () => {
    try {
      const res = await api.get('/profile/resume/pdf', { responseType: 'blob' });
      setResumeUrl(window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' })));
    } catch {
      setResumeUrl('');
    } finally {
      setLoading(false);
    }
  }, []);

  const uploadResume = async file => {
    const formData = new FormData();
    formData.append('resume', file);
    setMessage({ text: 'Uploading...', isError: false });
    try {
      await api.post('/profile/resume/pdf', formData, {
        headers: adminToken ? { 'x-admin-token': adminToken } : {}
      });
      setPendingFile(null);
      setMessage({ text: 'Resume PDF uploaded!', isError: false });
      fetchResume();
    } catch (err) {
      const needsToken = err.response?.status === 401;
      setPendingFile(needsToken ? file : null);
      setMessage({
        text: needsToken
          ? 'Enter the admin token to upload.'
          : err.response?.data?.error || 'Error uploading resume PDF.',
        isError: true
      });
    }
  };

  const handleResumeChange = e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (file.type !== 'application/pdf') {
      setMessage({ text: 'Please upload a PDF file.', isError: true });
    } else if (file.size > MAX_SIZE) {
      setMessage({ text: 'File is too large (maximum 4 MB).', isError: true });
    } else {
      uploadResume(file);
    }
  };

  useEffect(() => {
    fetchResume();
  }, [fetchResume]);

  useEffect(() => () => {
    if (resumeUrl) window.URL.revokeObjectURL(resumeUrl);
  }, [resumeUrl]);

  return (
    <section className="max-w-2xl mx-auto py-10 px-4">
      <h2 className="text-3xl font-bold mb-6 text-center">Resume</h2>
      <div className="bg-gray-900 rounded-xl shadow-lg p-6 mb-8">
        <input type="file" accept=".pdf" aria-label="Upload resume PDF" onChange={handleResumeChange} className="mb-4 text-white max-w-full" />
        {message.text && (
          <div role="status" className={`mb-4 text-center ${message.isError ? 'text-red-400' : 'text-green-400'}`}>{message.text}</div>
        )}
        {pendingFile && (
          <form onSubmit={e => { e.preventDefault(); uploadResume(pendingFile); }} className="mb-4 flex gap-2 justify-center">
            <input
              type="password"
              value={adminToken}
              onChange={e => setAdminToken(e.target.value)}
              placeholder="Admin token"
              aria-label="Admin token"
              autoComplete="off"
              required
              className="px-3 py-2 rounded bg-gray-800 text-white min-w-0"
            />
            <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-semibold">Upload</button>
          </form>
        )}
        {resumeUrl ? (
          <div className="flex flex-col items-center">
            <a
              href={resumeUrl}
              download="resume.pdf"
              className="mt-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-semibold"
            >
              Download Resume (PDF)
            </a>
          </div>
        ) : (
          <div className="text-gray-400">{loading ? 'Loading...' : 'No resume PDF uploaded yet.'}</div>
        )}
      </div>
    </section>
  );
};

export default Resume;

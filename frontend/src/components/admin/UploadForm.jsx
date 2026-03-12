import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { useForm } from 'react-hook-form';
import { Upload, FileText, X, Sparkles, Loader } from 'lucide-react';
import api from '../../api/axios';

const INDUSTRIES = [
  'Technology', 'Finance', 'Healthcare', 'Marketing',
  'Engineering', 'Education', 'Legal', 'Sales', 'Design', 'Other'
];

export default function UploadForm({ onSuccess }) {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [parsed, setParsed] = useState(false);
  const [error, setError] = useState('');

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

  const runParse = async (selectedFile) => {
    setParsing(true);
    setParsed(false);
    setError('');
    try {
      const fd = new FormData();
      fd.append('cv', selectedFile);
      const { data } = await api.post('/cvs/parse', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (data.candidateName) setValue('candidateName', data.candidateName);
      if (data.email)         setValue('email', data.email);
      if (data.industry)      setValue('industry', data.industry);
      if (data.experienceYears != null) setValue('experienceYears', data.experienceYears);
      if (data.skills?.length) setValue('skills', data.skills.join(', '));
      if (data.summary)       setValue('summary', data.summary);

      setParsed(true);
    } catch {
      setError('AI parsing failed — you can still fill the fields manually.');
    } finally {
      setParsing(false);
    }
  };

  const onDrop = useCallback((accepted) => {
    const f = accepted[0];
    if (!f) return;
    setFile(f);
    setError('');
    runParse(f);
  }, []);

  const handleRemoveFile = (e) => {
    e.stopPropagation();
    setFile(null);
    setParsed(false);
    setError('');
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
  });

  const onSubmit = async (formData) => {
    if (!file) return setError('Please select a CV file');
    setUploading(true);
    setError('');

    const data = new FormData();
    data.append('cv', file);
    Object.entries(formData).forEach(([k, v]) => v && data.append(k, v));

    try {
      await api.post('/cvs/upload', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      reset();
      setFile(null);
      setParsed(false);
      onSuccess?.();
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors
          ${isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-blue-400'}`}
      >
        <input {...getInputProps()} />
        {file ? (
          <div className="flex flex-col items-center gap-2">
            <div className="flex items-center gap-3 text-green-700">
              <FileText size={20} />
              <span className="font-medium">{file.name}</span>
              <button type="button" onClick={handleRemoveFile} className="text-gray-400 hover:text-red-500">
                <X size={16} />
              </button>
            </div>
            {parsing && (
              <div className="flex items-center gap-2 text-blue-600 text-sm">
                <Loader size={14} className="animate-spin" />
                AI is reading the CV…
              </div>
            )}
            {parsed && !parsing && (
              <div className="flex items-center gap-1.5 text-green-600 text-sm font-medium">
                <Sparkles size={14} />
                Fields auto-filled by AI — review and edit if needed
              </div>
            )}
          </div>
        ) : (
          <div className="text-gray-500">
            <Upload size={28} className="mx-auto mb-2 text-gray-400" />
            <p className="font-medium">Drop CV here or click to browse</p>
            <p className="text-sm text-gray-400 mt-1">PDF or DOCX · max 10 MB · fields auto-filled by AI</p>
          </div>
        )}
      </div>

      {/* Fields */}
      <div className={`space-y-4 transition-opacity ${parsing ? 'opacity-50 pointer-events-none' : ''}`}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Candidate Name <span className="text-red-500">*</span>
            </label>
            <input
              {...register('candidateName', { required: 'Required' })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="John Doe"
            />
            {errors.candidateName && <p className="text-red-500 text-xs mt-1">{errors.candidateName.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              {...register('email')}
              type="email"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="john@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Industry <span className="text-red-500">*</span>
            </label>
            <select
              {...register('industry', { required: 'Required' })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select industry...</option>
              {INDUSTRIES.map((i) => <option key={i}>{i}</option>)}
            </select>
            {errors.industry && <p className="text-red-500 text-xs mt-1">{errors.industry.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Years of Experience</label>
            <input
              {...register('experienceYears')}
              type="number"
              min="0"
              max="60"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="5"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Skills <span className="text-gray-400 font-normal">(comma-separated)</span>
          </label>
          <input
            {...register('skills')}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="React, Node.js, AWS"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Summary</label>
          <textarea
            {...register('summary')}
            rows={3}
            maxLength={500}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            placeholder="Brief description of the candidate..."
          />
        </div>
      </div>

      {error && <p className="text-red-500 text-sm bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>}

      <button
        type="submit"
        disabled={uploading || parsing}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium py-2.5 rounded-lg transition-colors"
      >
        {uploading ? 'Uploading...' : 'Upload CV'}
      </button>
    </form>
  );
}

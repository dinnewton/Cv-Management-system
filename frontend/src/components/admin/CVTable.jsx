import { Trash2, Download, FileText } from 'lucide-react';
import api from '../../api/axios';

const BASE = import.meta.env.VITE_API_BASE_URL || '/api';

export default function CVTable({ cvs, onDelete }) {
  const handleDownload = (cv) => {
    window.open(`${BASE}/cvs/${cv._id}/download`, '_blank');
  };

  const handleDelete = async (cv) => {
    if (!window.confirm(`Delete CV for "${cv.candidateName}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/cvs/${cv._id}`);
      onDelete?.();
    } catch {
      alert('Delete failed');
    }
  };

  if (!cvs?.length) {
    return (
      <div className="text-center py-16 text-gray-400">
        <FileText size={40} className="mx-auto mb-3 opacity-40" />
        <p>No CVs uploaded yet</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wide">
          <tr>
            <th className="px-4 py-3 text-left">Candidate</th>
            <th className="px-4 py-3 text-left">Industry</th>
            <th className="px-4 py-3 text-left">Skills</th>
            <th className="px-4 py-3 text-left">Exp.</th>
            <th className="px-4 py-3 text-left">File</th>
            <th className="px-4 py-3 text-left">Uploaded</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {cvs.map((cv) => (
            <tr key={cv._id} className="hover:bg-gray-50 transition-colors">
              <td className="px-4 py-3">
                <p className="font-medium text-gray-900">{cv.candidateName}</p>
                {cv.email && <p className="text-gray-400 text-xs">{cv.email}</p>}
              </td>
              <td className="px-4 py-3">
                <span className="bg-blue-50 text-blue-700 text-xs px-2 py-0.5 rounded-full">
                  {cv.industry}
                </span>
              </td>
              <td className="px-4 py-3 text-gray-600">
                {cv.skills?.slice(0, 3).join(', ')}
                {cv.skills?.length > 3 && <span className="text-gray-400"> +{cv.skills.length - 3}</span>}
              </td>
              <td className="px-4 py-3 text-gray-600">
                {cv.experienceYears !== undefined ? `${cv.experienceYears}y` : '—'}
              </td>
              <td className="px-4 py-3 text-gray-400">
                {cv.fileName?.split('.').pop().toUpperCase()} · {(cv.fileSize / 1024).toFixed(0)} KB
              </td>
              <td className="px-4 py-3 text-gray-400">
                {new Date(cv.createdAt).toLocaleDateString()}
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-2">
                  <button
                    onClick={() => handleDownload(cv)}
                    className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Download"
                  >
                    <Download size={15} />
                  </button>
                  <button
                    onClick={() => handleDelete(cv)}
                    className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

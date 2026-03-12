import { Download, Briefcase, FileText } from 'lucide-react';

const BASE = import.meta.env.VITE_API_BASE_URL || '/api';

export default function CVCard({ cv }) {
  const handleDownload = () => {
    window.open(`${BASE}/cvs/${cv._id}/download`, '_blank');
  };

  const fileSizeKB = cv.fileSize ? (cv.fileSize / 1024).toFixed(0) : '?';
  const ext = cv.fileName?.split('.').pop().toUpperCase() || 'FILE';

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold text-gray-900 text-lg leading-tight">{cv.candidateName}</h3>
          {cv.email && <p className="text-gray-400 text-sm mt-0.5">{cv.email}</p>}
        </div>
        <span className="shrink-0 bg-blue-50 text-blue-700 text-xs font-medium px-2.5 py-1 rounded-full">
          {cv.industry}
        </span>
      </div>

      {/* Summary */}
      {cv.summary && (
        <p className="text-gray-600 text-sm line-clamp-2">{cv.summary}</p>
      )}

      {/* Skills */}
      {cv.skills?.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {cv.skills.slice(0, 5).map((skill) => (
            <span
              key={skill}
              className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full"
            >
              {skill}
            </span>
          ))}
          {cv.skills.length > 5 && (
            <span className="text-gray-400 text-xs py-0.5">+{cv.skills.length - 5} more</span>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between mt-auto pt-2 border-t border-gray-100">
        <div className="flex items-center gap-3 text-gray-400 text-xs">
          {cv.experienceYears !== undefined && (
            <span className="flex items-center gap-1">
              <Briefcase size={12} />
              {cv.experienceYears} yr{cv.experienceYears !== 1 ? 's' : ''}
            </span>
          )}
          <span className="flex items-center gap-1">
            <FileText size={12} />
            {ext} · {fileSizeKB} KB
          </span>
        </div>

        <button
          onClick={handleDownload}
          className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm px-3 py-1.5 rounded-lg font-medium transition-colors"
        >
          <Download size={14} />
          Download
        </button>
      </div>
    </div>
  );
}

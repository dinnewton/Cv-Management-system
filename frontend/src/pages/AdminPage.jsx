import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Upload, List, ChevronLeft, ChevronRight } from 'lucide-react';
import Navbar from '../components/common/Navbar';
import UploadForm from '../components/admin/UploadForm';
import CVTable from '../components/admin/CVTable';
import api from '../api/axios';

export default function AdminPage() {
  const [tab, setTab] = useState('list');
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-cvs', page],
    queryFn: async () => {
      const { data } = await api.get(`/cvs?page=${page}&limit=10`);
      return data;
    },
  });

  const handleSuccess = () => {
    queryClient.invalidateQueries(['admin-cvs']);
    setTab('list');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-gray-500 text-sm mt-0.5">Manage CV uploads</p>
          </div>
          <div className="flex bg-white border border-gray-200 rounded-xl p-1 gap-1">
            <button
              onClick={() => setTab('list')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors
                ${tab === 'list' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}
            >
              <List size={15} />
              All CVs {data?.total !== undefined && `(${data.total})`}
            </button>
            <button
              onClick={() => setTab('upload')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors
                ${tab === 'upload' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}
            >
              <Upload size={15} />
              Upload CV
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          {tab === 'upload' ? (
            <>
              <h2 className="text-lg font-semibold text-gray-800 mb-5">Upload New CV</h2>
              <UploadForm onSuccess={handleSuccess} />
            </>
          ) : (
            <>
              <h2 className="text-lg font-semibold text-gray-800 mb-5">CV Library</h2>
              {isLoading ? (
                <div className="animate-pulse space-y-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="h-12 bg-gray-100 rounded-lg" />
                  ))}
                </div>
              ) : (
                <>
                  <CVTable cvs={data?.cvs} onDelete={refetch} />

                  {data?.pages > 1 && (
                    <div className="flex items-center justify-center gap-2 mt-6">
                      <button
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        disabled={page === 1}
                        className="p-2 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50 transition-colors"
                      >
                        <ChevronLeft size={16} />
                      </button>
                      <span className="text-sm text-gray-600 px-3">
                        Page {page} of {data.pages}
                      </span>
                      <button
                        onClick={() => setPage((p) => Math.min(data.pages, p + 1))}
                        disabled={page === data.pages}
                        className="p-2 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50 transition-colors"
                      >
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

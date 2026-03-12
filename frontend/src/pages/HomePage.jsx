import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, Filter, ChevronLeft, ChevronRight } from 'lucide-react';
import Navbar from '../components/common/Navbar';
import CVCard from '../components/common/CVCard';
import api from '../api/axios';

const INDUSTRIES = [
  'All', 'Technology', 'Finance', 'Healthcare', 'Marketing',
  'Engineering', 'Education', 'Legal', 'Sales', 'Design', 'Other'
];

export default function HomePage() {
  const [query, setQuery] = useState('');
  const [industry, setIndustry] = useState('');
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState({ q: '', industry: '' });

  const { data, isLoading } = useQuery({
    queryKey: ['cvs', search, page],
    queryFn: async () => {
      const params = new URLSearchParams({ page, limit: 9 });
      if (search.q) params.append('q', search.q);
      if (search.industry) params.append('industry', search.industry);
      const { data } = await api.get(`/search?${params}`);
      return data;
    },
  });

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setSearch({ q: query, industry: industry === 'All' ? '' : industry });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Hero */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-12 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">CV Library</h1>
          <p className="text-gray-500 mb-8">Search and download CVs across industries</p>

          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name, skills, or keywords..."
                className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="relative">
              <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <select
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="border border-gray-300 rounded-lg pl-8 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                {INDUSTRIES.map((i) => (
                  <option key={i} value={i === 'All' ? '' : i}>{i}</option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg text-sm font-medium transition-colors"
            >
              Search
            </button>
          </form>
        </div>
      </div>

      {/* Results */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-200 p-5 animate-pulse h-52" />
            ))}
          </div>
        ) : data?.cvs?.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <Search size={40} className="mx-auto mb-3 opacity-30" />
            <p className="text-lg font-medium">No CVs found</p>
            <p className="text-sm mt-1">Try different keywords or industry</p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-gray-500">
                {data?.total ?? 0} CV{data?.total !== 1 ? 's' : ''} found
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {data?.cvs?.map((cv) => (
                <CVCard key={cv._id} cv={cv} />
              ))}
            </div>

            {/* Pagination */}
            {data?.pages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8">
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
      </div>
    </div>
  );
}

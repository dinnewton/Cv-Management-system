import { Link, useNavigate } from 'react-router-dom';
import { FileText, LogOut, Settings } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const { isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-blue-600 font-bold text-xl">
          <FileText size={24} />
          CV Manager
        </Link>

        <div className="flex items-center gap-3">
          {isAdmin ? (
            <>
              <Link
                to="/admin"
                className="flex items-center gap-1 text-gray-600 hover:text-blue-600 text-sm font-medium"
              >
                <Settings size={16} />
                Dashboard
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1 text-gray-500 hover:text-red-500 text-sm"
              >
                <LogOut size={16} />
                Logout
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="text-sm text-gray-500 hover:text-blue-600 font-medium"
            >
              Admin Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}

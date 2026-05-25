import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContexts";
import { LogOut, Plus, User, Activity } from "lucide-react";

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen">
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-200/80 sticky top-0 z-50 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-9 h-9 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl flex items-center justify-center shadow-md shadow-green-500/30 group-hover:scale-105 transition-transform">
                <span className="text-white font-bold text-sm">FM</span>
              </div>
              <span className="font-bold text-gray-800 text-lg tracking-tight">FitMeet</span>
            </Link>

            <div className="hidden md:flex items-center gap-1">
              <Link
                to="/"
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive("/")
                    ? "bg-green-50 text-green-600"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                Explorar
              </Link>
              <Link
                to="/my-activities"
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive("/my-activities")
                    ? "bg-green-50 text-green-600"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                <Activity size={15} />
                Minhas atividades
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {user && (
              <span className="hidden sm:inline text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                Nv. {user.level} · {user.xp} XP
              </span>
            )}
            <button
              onClick={() => navigate("/activities/new")}
              className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white px-4 py-2 rounded-xl text-sm font-medium shadow-md shadow-green-500/25 transition-all"
            >
              <Plus size={16} />
              <span className="hidden sm:inline">Criar atividade</span>
            </button>

            <button
              onClick={() => navigate("/profile")}
              className="relative"
            >
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-9 h-9 rounded-full object-cover border-2 border-green-500"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-green-500 flex items-center justify-center">
                  <User size={18} className="text-white" />
                </div>
              )}
              <div className="absolute -bottom-1 -right-1 bg-green-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold">
                {user?.level}
              </div>
            </button>

            <button
              onClick={logout}
              className="p-2 text-gray-500 hover:text-red-500 transition-colors"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>

        <div className="md:hidden border-t border-gray-100">
          <div className="flex">
            <Link
              to="/"
              className={`flex-1 py-2 text-center text-sm font-medium transition-colors ${
                isActive("/")
                  ? "text-green-600 border-b-2 border-green-500"
                  : "text-gray-500"
              }`}
            >
              Explorar
            </Link>
            <Link
              to="/my-activities"
              className={`flex-1 py-2 text-center text-sm font-medium transition-colors ${
                isActive("/my-activities")
                  ? "text-green-600 border-b-2 border-green-500"
                  : "text-gray-500"
              }`}
            >
              Minhas atividades
            </Link>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 py-6">
        {children}
      </main>
    </div>
  );
}
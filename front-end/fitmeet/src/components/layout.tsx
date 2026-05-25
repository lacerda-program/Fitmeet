import { Link, useNavigate } from "react-router";
import { useAuth } from "../../src/contexts/AuthContexts";
import { LogOut, Plus, User } from "lucide-react";

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">FM</span>
            </div>
            <span className="font-bold text-gray-800 text-lg">FitMeet</span>
          </Link>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/activities/new")}
              className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              <Plus size={16} />
              <span className="hidden sm:inline">Criar atividade</span>
            </button>

            <div className="flex items-center gap-2">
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
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 py-6">
        {children}
      </main>
    </div>
  );
}
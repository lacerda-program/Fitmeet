import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContexts.tsx";
import { useState } from "react";
import NewActivityModal from "../ActivityModal/NewActivityModal";

export default function Header() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [showNewActivity, setShowNewActivity] = useState(false);

  return (
    <>
      <header className="flex items-center justify-between px-8 py-4 border-b border-gray-100 bg-white sticky top-0 z-40">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl">🏃</span>
          <span className="font-extrabold text-primary text-lg tracking-wide uppercase">
            FitMeet
          </span>
        </Link>

        {/* Right side */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setShowNewActivity(true)}
            className="flex items-center gap-2 border border-primary text-primary text-sm font-semibold px-4 py-2 rounded-full hover:bg-primary hover:text-white transition-colors"
          >
            <span className="text-base">⊕</span> Criar atividade
          </button>

          {/* Avatar + level badge */}
          <Link to="/perfil" className="relative">
            <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-primary">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gray-100 flex items-center justify-center text-gray-500 font-bold text-sm">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <span className="absolute -bottom-1 -right-1 bg-warning text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center shadow">
              {user?.level ?? 1}
            </span>
          </Link>
        </div>
      </header>

      {showNewActivity && (
        <NewActivityModal
          onClose={() => setShowNewActivity(false)}
          onSuccess={() => {
            setShowNewActivity(false);
            navigate(0); // refresh
          }}
        />
      )}
    </>
  );
}
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { useAuth } from "../../contexts/AuthContexts.tsx";
import Header from "../../components/Header";
import ActivityCard from "../../components/ActivityCard";
import ActivityDetailModal from "../../components/ActivityModal/ActivityDetailModal";
import { Activity } from "../../types";

const INITIAL_SIZE = 12;
const PAGE_SIZE = 8;

export default function Profile() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [created, setCreated] = useState<Activity[]>([]);
  const [participated, setParticipated] = useState<Activity[]>([]);
  const [partPage, setPartPage] = useState(1);
  const [partHasMore, setPartHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);

  async function loadData() {
    try {
      const [createdRes, participatedRes] = await Promise.all([
        api.get("/activities/user/creator/all"),
        api.get(`/activities/user/participant?page=1&pageSize=${INITIAL_SIZE}`),
      ]);
      setCreated(createdRes.data);
      setParticipated(participatedRes.data.activities);
      setPartHasMore(
        !!participatedRes.data.next &&
          participatedRes.data.activities.length >= INITIAL_SIZE
      );
      setPartPage(2);
    } catch {}
  }

  useEffect(() => {
    loadData();
  }, []);

  async function loadMoreParticipated() {
    setLoadingMore(true);
    try {
      const res = await api.get(
        `/activities/user/participant?page=${partPage}&pageSize=${PAGE_SIZE}`
      );
      setParticipated((prev) => [...prev, ...res.data.activities]);
      setPartHasMore(
        !!res.data.next && res.data.activities.length === PAGE_SIZE
      );
      setPartPage((p) => p + 1);
    } finally {
      setLoadingMore(false);
    }
  }

  const xpForNextLevel = 100;
  const currentXp = (user?.xp ?? 0) % xpForNextLevel;

  return (
    <>
      <Header />
      <main className="max-w-5xl mx-auto px-8 py-8">
        {/* Edit button */}
        <div className="flex justify-end mb-4">
          <button
            onClick={() => navigate("/perfil/editar")}
            className="flex items-center gap-2 text-sm text-gray-600 border border-gray-200 px-4 py-2 rounded hover:bg-gray-50 transition-colors"
          >
            ✏️ Editar perfil
          </button>
        </div>

        {/* Avatar */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-primary mb-3">
            {user?.avatar ? (
              <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-primary/10 flex items-center justify-center text-4xl font-bold text-primary">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <h1 className="font-extrabold text-xl text-gray-900 uppercase tracking-wider">
            {user?.name}
          </h1>
        </div>

        {/* Level + Achievements */}
        <div className="grid grid-cols-2 gap-8 mb-10 border border-gray-100 rounded-xl p-6 bg-gray-50">
          {/* Level */}
          <div>
            <p className="text-xs text-gray-500 mb-1">Seu nível é</p>
            <p className="text-4xl font-extrabold text-gray-900">{user?.level ?? 1}</p>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-2xl">🏆</span>
              <span className="text-2xl">🥇</span>
            </div>
            <p className="text-xs text-gray-500 mt-3">Pontos para o próximo nível</p>
            <div className="flex items-center gap-3 mt-1">
              <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all"
                  style={{ width: `${(currentXp / xpForNextLevel) * 100}%` }}
                />
              </div>
              <span className="text-xs font-bold text-gray-700">{currentXp}/{xpForNextLevel} pts</span>
            </div>
          </div>

          {/* Achievements */}
          <div>
            <div className="flex gap-4 flex-wrap">
              {user?.achievements?.map((ach, i) => (
                <div key={i} className="flex flex-col items-center gap-1">
                  <div className="w-12 h-12 rounded-full bg-warning/20 flex items-center justify-center text-2xl">
                    🥇
                  </div>
                  <span className="text-[10px] text-gray-500 text-center max-w-[60px] leading-tight">
                    {ach.name}
                  </span>
                </div>
              ))}
              {(!user?.achievements || user.achievements.length === 0) && (
                <p className="text-sm text-gray-400 italic">Nenhuma conquista ainda</p>
              )}
            </div>
          </div>
        </div>

        {/* My Activities */}
        <section className="mb-8">
          <h2 className="section-title mb-4">Minhas atividades</h2>
          {created.length === 0 ? (
            <p className="text-sm text-gray-400 italic">Você ainda não criou nenhuma atividade.</p>
          ) : (
            <div className="grid grid-cols-3 gap-4">
              {created.map((a) => (
                <ActivityCard key={a.id} activity={a} onClick={() => setSelectedActivity(a)} compact />
              ))}
            </div>
          )}
        </section>

        {/* Activity History */}
        <section>
          <h2 className="section-title mb-4">Histórico de atividades</h2>
          {participated.length === 0 ? (
            <p className="text-sm text-gray-400 italic">Você ainda não participou de nenhuma atividade.</p>
          ) : (
            <>
              <div className="grid grid-cols-4 gap-3 mb-6">
                {participated.map((a) => (
                  <ActivityCard key={a.id} activity={a} onClick={() => setSelectedActivity(a)} compact />
                ))}
              </div>
              {partHasMore && (
                <div className="flex justify-center">
                  <button
                    onClick={loadMoreParticipated}
                    disabled={loadingMore}
                    className="flex items-center gap-2 border border-gray-300 text-gray-700 px-8 py-2.5 rounded-full text-sm font-semibold hover:bg-gray-50 transition-colors disabled:opacity-50"
                  >
                    {loadingMore ? "Carregando..." : "Ver mais ∨"}
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </main>

      {selectedActivity && (
        <ActivityDetailModal
          activity={selectedActivity}
          onClose={() => setSelectedActivity(null)}
          onRefresh={() => { setSelectedActivity(null); loadData(); }}
        />
      )}
    </>
  );
}
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../api/axios";
import Header from "../../components/Header";
import ActivityCard from "../../components/ActivityCard";
import ActivityDetailModal from "../../components/ActivityModal/ActivityDetailModal";
import { Activity, ActivityType } from "../../types";

const PAGE_SIZE = 8;

export default function ActivityTypePage() {
  const { typeId } = useParams<{ typeId: string }>();
  const navigate = useNavigate();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [allTypes, setAllTypes] = useState<ActivityType[]>([]);
  const [currentType, setCurrentType] = useState<ActivityType | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);

  async function loadInitial() {
    setLoading(true);
    try {
      const [typesRes, activitiesRes] = await Promise.all([
        api.get("/activities/types"),
        api.get(`/activities/all?typeId=${typeId}&orderBy=createdAt&order=desc`),
      ]);
      setAllTypes(typesRes.data);
      const type = typesRes.data.find((t: ActivityType) => t.id === typeId);
      setCurrentType(type ?? null);

      const active = activitiesRes.data.filter((a: Activity) => !a.completedAt);
      setActivities(active.slice(0, 16));
      setHasMore(active.length >= 16);
      setPage(2);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadInitial();
  }, [typeId]);

  async function loadMore() {
    setLoadingMore(true);
    try {
      const res = await api.get(
        `/activities?page=${page}&pageSize=${PAGE_SIZE}&typeId=${typeId}&orderBy=createdAt&order=desc`
      );
      const newItems = res.data.activities.filter((a: Activity) => !a.completedAt);
      setActivities((prev) => [...prev, ...newItems]);
      setHasMore(!!res.data.next && newItems.length === PAGE_SIZE);
      setPage((p) => p + 1);
    } finally {
      setLoadingMore(false);
    }
  }

  const bigCards = activities.slice(0, 8);
  const smallCards = activities.slice(8);

  return (
    <>
      <Header />
      <main className="max-w-7xl mx-auto px-8 py-8">
        {/* Header Section */}
        <h2 className="section-title mb-6">
          Popular em {currentType?.name ?? "..."}
        </h2>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            {/* Big cards grid */}
            <div className="grid grid-cols-4 gap-4 mb-4">
              {bigCards.map((a) => (
                <ActivityCard key={a.id} activity={a} onClick={() => setSelectedActivity(a)} />
              ))}
            </div>

            {/* Compact cards grid */}
            {smallCards.length > 0 && (
              <div className="grid grid-cols-4 gap-3 mb-6">
                {smallCards.map((a) => (
                  <ActivityCard key={a.id} activity={a} onClick={() => setSelectedActivity(a)} compact />
                ))}
              </div>
            )}

            {/* Ver mais button */}
            {hasMore && (
              <div className="flex justify-center mb-10">
                <button
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="flex items-center gap-2 border border-gray-300 text-gray-700 px-8 py-2.5 rounded-full text-sm font-semibold hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  {loadingMore ? "Carregando..." : "Ver mais ∨"}
                </button>
              </div>
            )}
          </>
        )}

        {/* Other types */}
        <section>
          <h2 className="section-title mb-4">Outros tipos de atividade</h2>
          <div className="flex gap-6 overflow-x-auto pb-2">
            {allTypes
              .filter((t) => t.id !== typeId)
              .map((t) => (
                <button
                  key={t.id}
                  onClick={() => navigate(`/atividades/${t.id}`)}
                  className="flex flex-col items-center gap-2 flex-shrink-0 hover:opacity-80 transition-opacity"
                >
                  <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-100">
                    {t.image ? (
                      <img src={t.image} alt={t.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-primary/20 flex items-center justify-center text-2xl">🏃</div>
                    )}
                  </div>
                  <span className="text-xs font-medium text-gray-700">{t.name}</span>
                </button>
              ))}
          </div>
        </section>
      </main>

      {selectedActivity && (
        <ActivityDetailModal
          activity={selectedActivity}
          onClose={() => setSelectedActivity(null)}
          onRefresh={() => { setSelectedActivity(null); loadInitial(); }}
        />
      )}
    </>
  );
}
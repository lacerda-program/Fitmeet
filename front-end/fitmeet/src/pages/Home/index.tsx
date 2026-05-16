import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { useAuth } from "../../contexts/AuthContexts.tsx";
import Header from "../../components/Header";
import ActivityCard from "../../components/ActivityCard";
import PreferencesModal from "../../components/PreferencesModal";
import ActivityDetailModal from "../../components/ActivityModal/ActivityDetailModal";
import { Activity, ActivityType } from "../../types";

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [recommended, setRecommended] = useState<Activity[]>([]);
  const [activityTypes, setActivityTypes] = useState<ActivityType[]>([]);
  const [byType, setByType] = useState<Record<string, Activity[]>>({});
  const [showPreferences, setShowPreferences] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadData() {
    try {
      const [recRes, typesRes] = await Promise.all([
        api.get("/activities?page=1&pageSize=8&orderBy=createdAt&order=desc"),
        api.get("/activities/types"),
      ]);

      // Filter out completed/cancelled
      const active = recRes.data.activities.filter(
        (a: Activity) => !a.completedAt
      );
      setRecommended(active);
      setActivityTypes(typesRes.data);

      // Load 3 activities per each type (show first 4 types)
      const topTypes: ActivityType[] = typesRes.data.slice(0, 4);
      const byTypeResults: Record<string, Activity[]> = {};
      await Promise.all(
        topTypes.map(async (t) => {
          const res = await api.get(
            `/activities/all?typeId=${t.id}&orderBy=createdAt&order=desc`
          );
          byTypeResults[t.id] = res.data
            .filter((a: Activity) => !a.completedAt)
            .slice(0, 6);
        })
      );
      setByType(byTypeResults);
    } catch {
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    // Show preferences modal if user has no preferences
    async function checkPreferences() {
      try {
        const { data } = await api.get("/user/preferences");
        if (!data || data.length === 0) {
          setShowPreferences(true);
        }
      } catch {
        setShowPreferences(true);
      }
    }
    checkPreferences();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <>
      <Header />
      <main className="max-w-7xl mx-auto px-8 py-8">
        {/* Recommended */}
        <section className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title">Recomendado para você</h2>
            <button
              onClick={() => navigate(`/atividades/${activityTypes[0]?.id ?? ""}`)}
              className="text-sm text-primary hover:underline font-medium"
            >
              Ver mais
            </button>
          </div>
          <div className="grid grid-cols-4 gap-4">
            {recommended.slice(0, 8).map((a) => (
              <ActivityCard key={a.id} activity={a} onClick={() => setSelectedActivity(a)} />
            ))}
          </div>
        </section>

        {/* Activity Types */}
        <section className="mb-10">
          <h2 className="section-title">Tipos de atividade</h2>
          <div className="flex gap-6 overflow-x-auto pb-2">
            {activityTypes.map((t) => (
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

        {/* By Type Sections */}
        {activityTypes.slice(0, 4).map((t) => (
          <section key={t.id} className="mb-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="section-title">{t.name}</h2>
              <button
                onClick={() => navigate(`/atividades/${t.id}`)}
                className="text-sm text-primary hover:underline font-medium"
              >
                Ver mais
              </button>
            </div>
            <div className="grid grid-cols-4 gap-3">
              {(byType[t.id] ?? []).map((a) => (
                <ActivityCard key={a.id} activity={a} onClick={() => setSelectedActivity(a)} compact />
              ))}
            </div>
          </section>
        ))}
      </main>

      {showPreferences && (
        <PreferencesModal onClose={() => setShowPreferences(false)} />
      )}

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
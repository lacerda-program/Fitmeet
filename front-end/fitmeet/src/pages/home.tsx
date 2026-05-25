import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import Layout from "../components/layout";
import ActivityCard from "../components/ActivityCard";
import LoadingSpinner from "../components/LoadingSpinner";
import { Activity } from "../types";
import api from "../api/axios";

export default function Home() {
  const navigate = useNavigate();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchActivities();
  }, []);

  const fetchActivities = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get<Activity[]>("/activities/all");
      setActivities(response.data);
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { error?: string } } })?.response?.data
          ?.error || "Erro ao carregar atividades.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="hero-gradient rounded-2xl p-6 sm:p-8 mb-8 text-white shadow-lg shadow-green-500/20">
        <h1 className="text-2xl sm:text-3xl font-bold">Explorar atividades</h1>
        <p className="text-green-100 mt-2 max-w-lg">
          Encontre parceiros para treinar, participe de eventos e ganhe XP a cada check-in.
        </p>
        <button
          onClick={() => navigate("/activities/new")}
          className="mt-4 bg-white text-green-700 hover:bg-green-50 px-5 py-2.5 rounded-xl text-sm font-semibold shadow-sm transition-colors"
        >
          + Criar nova atividade
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-6 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <LoadingSpinner />
      ) : activities.length === 0 ? (
        <div className="card-elevated text-center py-16 px-6">
          <span className="text-6xl mb-4 block">🏃</span>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            Nenhuma atividade disponível
          </h3>
          <p className="text-gray-500 mb-6">
            Seja o primeiro a criar uma atividade esportiva!
          </p>
          <button
            onClick={() => navigate("/activities/new")}
            className="bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            Criar atividade
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {activities.map((activity) => (
            <ActivityCard
              key={activity.id}
              activity={activity}
              onClick={() => navigate(`/activities/${activity.id}`)}
            />
          ))}
        </div>
      )}
    </Layout>
  );
}

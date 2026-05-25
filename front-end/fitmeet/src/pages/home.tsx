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
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Explorar atividades</h1>
        <p className="text-gray-500 text-sm mt-1">
          Encontre atividades esportivas perto de você
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-6 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <LoadingSpinner />
      ) : activities.length === 0 ? (
        <div className="text-center py-16">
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

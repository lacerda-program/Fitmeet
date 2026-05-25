import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import Layout from "../components/layout";
import ActivityCard from "../components/ActivityCard";
import LoadingSpinner from "../components/LoadingSpinner";
import { Activity } from "../types";
import api from "../api/axios";

export default function MyActivities() {
  const navigate = useNavigate();
  const [created, setCreated] = useState<Activity[]>([]);
  const [participating, setParticipating] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"created" | "participating">("created");

  useEffect(() => {
    fetchActivities();
  }, []);

  const fetchActivities = async () => {
    setLoading(true);
    try {
      const [createdRes, participatingRes] = await Promise.all([
        api.get<Activity[]>("/activities/user/creator/all"),
        api.get<Activity[]>("/activities/user/participant/all"),
      ]);
      setCreated(createdRes.data);
      setParticipating(participatingRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const activities = tab === "created" ? created : participating;

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">
          Minhas atividades
        </h1>

        <div className="flex gap-2 border-b border-gray-200">
          <button
            onClick={() => setTab("created")}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              tab === "created"
                ? "border-green-500 text-green-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            Criadas ({created.length})
          </button>
          <button
            onClick={() => setTab("participating")}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              tab === "participating"
                ? "border-green-500 text-green-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            Participando ({participating.length})
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : activities.length === 0 ? (
        <div className="text-center py-16">
          <span className="text-6xl mb-4 block">
            {tab === "created" ? "🎯" : "🏃"}
          </span>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            {tab === "created"
              ? "Você ainda não criou nenhuma atividade"
              : "Você ainda não está participando de nenhuma atividade"}
          </h3>
          <p className="text-gray-500 mb-6">
            {tab === "created"
              ? "Que tal criar uma nova atividade esportiva?"
              : "Explore as atividades disponíveis e se inscreva!"}
          </p>
          <button
            onClick={() =>
              navigate(tab === "created" ? "/activities/new" : "/")
            }
            className="bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            {tab === "created" ? "Criar atividade" : "Explorar atividades"}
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
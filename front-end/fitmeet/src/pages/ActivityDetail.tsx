import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import Layout from "../components/layout";
import LoadingSpinner from "../components/LoadingSpinner";
import { Activity, Participant } from "../types";
import { useAuth } from "../contexts/AuthContexts";
import api from "../api/axios";
import {
  Calendar,
  Users,
  Lock,
  Unlock,
  MapPin,
  Check,
  X,
  Trophy,
} from "lucide-react";

export default function ActivityDetail() {
  const { id } = useParams<{ id: string }>();
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [activity, setActivity] = useState<Activity | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [checkInCode, setCheckInCode] = useState("");
  const [showCheckIn, setShowCheckIn] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchActivity();
  }, [id]);

  const fetchActivity = async () => {
    setLoading(true);
    try {
      const [activitiesRes, participantsRes] = await Promise.all([
        api.get<Activity[]>("/activities/all"),
        api.get<Participant[]>(`/activities/${id}/participants`),
      ]);
      const found = activitiesRes.data.find((a) => a.id === id);
      setActivity(found || null);
      setParticipants(participantsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const isCreator = activity?.creator.id === user?.id;
  const userParticipant = participants.find((p) => p.userId === user?.id);
  const isSubscribed = !!userParticipant;
  const isCompleted = !!activity?.completedAt;

  const handleSubscribe = async () => {
    setActionLoading(true);
    setError("");
    try {
      await api.post(`/activities/${id}/subscribe`);
      setSuccess("Inscrição realizada com sucesso!");
      fetchActivity();
    } catch (err: any) {
      setError(err.response?.data?.error || "Erro ao se inscrever.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleUnsubscribe = async () => {
    setActionLoading(true);
    setError("");
    try {
      await api.delete(`/activities/${id}/unsubscribe`);
      setSuccess("Inscrição cancelada com sucesso!");
      fetchActivity();
    } catch (err: any) {
      setError(err.response?.data?.error || "Erro ao cancelar inscrição.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckIn = async () => {
    setActionLoading(true);
    setError("");
    try {
      await api.put(`/activities/${id}/check-in`, {
        confirmationCode: checkInCode,
      });
      setSuccess("Check-in realizado com sucesso! +50 XP 🎉");
      setShowCheckIn(false);
      setCheckInCode("");
      await refreshUser();
      fetchActivity();
    } catch (err: any) {
      setError(err.response?.data?.error || "Erro ao fazer check-in.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleApprove = async (participantId: string, approved: boolean) => {
    try {
      await api.put(`/activities/${id}/approve`, { participantId, approved });
      fetchActivity();
    } catch (err: any) {
      setError(err.response?.data?.error || "Erro ao aprovar participante.");
    }
  };

  const handleConclude = async () => {
    if (!confirm("Deseja concluir esta atividade?")) return;
    setActionLoading(true);
    try {
      await api.put(`/activities/${id}/conclude`);
      setSuccess("Atividade concluída com sucesso!");
      fetchActivity();
    } catch (err: any) {
      setError(err.response?.data?.error || "Erro ao concluir atividade.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Deseja excluir esta atividade?")) return;
    setActionLoading(true);
    try {
      await api.delete(`/activities/${id}/delete`);
      navigate("/");
    } catch (err: any) {
      setError(err.response?.data?.error || "Erro ao excluir atividade.");
      setActionLoading(false);
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) return <Layout><LoadingSpinner /></Layout>;
  if (!activity) return (
    <Layout>
      <div className="text-center py-16">
        <p className="text-gray-500">Atividade não encontrada.</p>
      </div>
    </Layout>
  );

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-6">

        <div className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100">
          {activity.image ? (
            <img
              src={activity.image}
              alt={activity.title}
              className="w-full h-56 object-cover"
            />
          ) : (
            <div className="w-full h-56 bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center">
              <span className="text-white text-6xl">🏃</span>
            </div>
          )}

          <div className="p-6">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
                    {activity.type}
                  </span>
                  {activity.private_ ? (
                    <span className="flex items-center gap-1 text-xs text-gray-500">
                      <Lock size={12} /> Privada
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-xs text-gray-500">
                      <Unlock size={12} /> Pública
                    </span>
                  )}
                  {isCompleted && (
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                      Concluída
                    </span>
                  )}
                </div>
                <h1 className="text-2xl font-bold text-gray-800">
                  {activity.title}
                </h1>
              </div>
            </div>

            <p className="text-gray-600 mb-4">{activity.description}</p>

            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Calendar size={16} className="text-green-500" />
                <span>{formatDate(activity.scheduledDate)}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Users size={16} className="text-green-500" />
                <span>{activity.participantCount} participantes</span>
              </div>
              {activity.address && (
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <MapPin size={16} className="text-green-500" />
                  <span>
                    {activity.address.latitude}, {activity.address.longitude}
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg mb-4">
              {activity.creator.avatar ? (
                <img
                  src={activity.creator.avatar}
                  alt={activity.creator.name}
                  className="w-10 h-10 rounded-full object-cover"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center">
                  <span className="text-white font-bold">
                    {activity.creator.name.charAt(0)}
                  </span>
                </div>
              )}
              <div>
                <p className="text-xs text-gray-400">Criado por</p>
                <p className="text-sm font-medium text-gray-700">
                  {activity.creator.name}
                </p>
              </div>
            </div>

            {isCreator && activity.confirmationCode && (
              <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg mb-4 border border-green-200">
                <Trophy size={16} className="text-green-600" />
                <div>
                  <p className="text-xs text-green-600 font-medium">
                    Código de confirmação
                  </p>
                  <p className="text-lg font-bold text-green-700 tracking-widest">
                    {activity.confirmationCode}
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-4 text-sm">
                {error}
              </div>
            )}
            {success && (
              <div className="bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-lg mb-4 text-sm">
                {success}
              </div>
            )}

            {!isCreator && !isCompleted && (
              <div className="space-y-3">
                {!isSubscribed ? (
                  <button
                    onClick={handleSubscribe}
                    disabled={actionLoading}
                    className="w-full bg-green-500 hover:bg-green-600 disabled:bg-green-300 text-white py-3 rounded-lg font-medium transition-colors"
                  >
                    {actionLoading ? "Processando..." : "Inscrever-se"}
                  </button>
                ) : (
                  <>
                    {userParticipant?.subscriptionStatus === "APPROVED" &&
                      !userParticipant?.confirmedAt && (
                        <>
                          {showCheckIn ? (
                            <div className="space-y-2">
                              <input
                                type="text"
                                placeholder="Digite o código de confirmação"
                                value={checkInCode}
                                onChange={(e) =>
                                  setCheckInCode(e.target.value.toUpperCase())
                                }
                                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 text-center tracking-widest font-bold"
                                maxLength={6}
                              />
                              <div className="flex gap-2">
                                <button
                                  onClick={() => setShowCheckIn(false)}
                                  className="flex-1 border border-gray-300 text-gray-700 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50"
                                >
                                  Cancelar
                                </button>
                                <button
                                  onClick={handleCheckIn}
                                  disabled={actionLoading || checkInCode.length < 6}
                                  className="flex-1 bg-green-500 hover:bg-green-600 disabled:bg-green-300 text-white py-2.5 rounded-lg text-sm font-medium transition-colors"
                                >
                                  Confirmar
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              onClick={() => setShowCheckIn(true)}
                              className="w-full bg-green-500 hover:bg-green-600 text-white py-3 rounded-lg font-medium transition-colors"
                            >
                              Fazer check-in
                            </button>
                          )}
                        </>
                      )}

                    {userParticipant?.subscriptionStatus === "PENDING" && (
                      <div className="w-full bg-yellow-50 border border-yellow-200 text-yellow-700 py-3 rounded-lg text-center text-sm font-medium">
                        Aguardando aprovação
                      </div>
                    )}

                    {userParticipant?.confirmedAt && (
                      <div className="w-full bg-green-50 border border-green-200 text-green-700 py-3 rounded-lg text-center text-sm font-medium">
                        ✅ Presença confirmada
                      </div>
                    )}

                    {!userParticipant?.confirmedAt && (
                      <button
                        onClick={handleUnsubscribe}
                        disabled={actionLoading}
                        className="w-full border border-red-300 text-red-500 hover:bg-red-50 py-3 rounded-lg font-medium transition-colors text-sm"
                      >
                        Cancelar inscrição
                      </button>
                    )}
                  </>
                )}
              </div>
            )}

            {isCreator && !isCompleted && (
              <div className="flex gap-3">
                <button
                  onClick={handleConclude}
                  disabled={actionLoading}
                  className="flex-1 bg-green-500 hover:bg-green-600 disabled:bg-green-300 text-white py-3 rounded-lg font-medium transition-colors text-sm"
                >
                  Concluir atividade
                </button>
                <button
                  onClick={handleDelete}
                  disabled={actionLoading}
                  className="flex-1 border border-red-300 text-red-500 hover:bg-red-50 py-3 rounded-lg font-medium transition-colors text-sm"
                >
                  Excluir
                </button>
              </div>
            )}
          </div>
        </div>

        {participants.length > 0 && (
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Users size={18} className="text-green-500" />
              Participantes ({participants.length})
            </h3>
            <div className="space-y-3">
              {participants.map((participant) => (
                <div
                  key={participant.id}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    {participant.avatar ? (
                      <img
                        src={participant.avatar}
                        alt={participant.name}
                        className="w-9 h-9 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-green-500 flex items-center justify-center">
                        <span className="text-white text-sm font-bold">
                          {participant.name.charAt(0)}
                        </span>
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-medium text-gray-700">
                        {participant.name}
                      </p>
                      <p className="text-xs text-gray-400">
                        {participant.subscriptionStatus === "CONFIRMED"
                          ? "✅ Confirmado"
                          : participant.subscriptionStatus === "APPROVED"
                          ? "✔ Aprovado"
                          : "⏳ Pendente"}
                      </p>
                    </div>
                  </div>

                  {isCreator &&
                    participant.subscriptionStatus === "PENDING" && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleApprove(participant.id, true)}
                          className="p-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200 transition-colors"
                        >
                          <Check size={16} />
                        </button>
                        <button
                          onClick={() => handleApprove(participant.id, false)}
                          className="p-2 bg-red-100 text-red-500 rounded-lg hover:bg-red-200 transition-colors"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
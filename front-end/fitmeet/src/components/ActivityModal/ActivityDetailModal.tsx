import { useEffect, useState } from "react";
import api from "../../api/axios";
import { Activity, Participant } from "../../types";
import { useAuth } from "../../contexts/AuthContexts.tsx";
import MapPicker from "../MapPicker";
import EditActivityModal from "./EditActivityModal";

interface Props {
  activity: Activity;
  onClose: () => void;
  onRefresh: () => void;
}

export default function ActivityDetailModal({ activity: initialActivity, onClose, onRefresh }: Props) {
  const { user } = useAuth();
  const [activity, setActivity] = useState<Activity>(initialActivity);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [showEdit, setShowEdit] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [checkInCode, setCheckInCode] = useState("");
  const [checkInDone, setCheckInDone] = useState(activity.userSubscriptionStatus === "CONFIRMED");

  const isOrganizer = user?.id === activity.creator.id;
  const now = new Date();
  const scheduledDate = new Date(activity.scheduledDate);
  const minutesUntilStart = (scheduledDate.getTime() - now.getTime()) / 60000;
  const isNearStart = minutesUntilStart <= 30;
  const isCompleted = !!activity.completedAt;

  useEffect(() => {
    api.get(`/activities/${activity.id}/participants`)
      .then(({ data }) => setParticipants(data))
      .catch(() => {});
  }, [activity.id]);

  async function handleSubscribe() {
    setActionLoading(true);
    try {
      const { data } = await api.post(`/activities/${activity.id}/subscribe`);
      setActivity((prev) => ({ ...prev, userSubscriptionStatus: data.userSubscriptionStatus }));
      onRefresh();
    } catch {
    } finally {
      setActionLoading(false);
    }
  }

  async function handleUnsubscribe() {
    setActionLoading(true);
    try {
      await api.delete(`/activities/${activity.id}/unsubscribe`);
      setActivity((prev) => ({ ...prev, userSubscriptionStatus: null }));
      onRefresh();
    } catch {
    } finally {
      setActionLoading(false);
    }
  }

  async function handleCheckIn() {
    if (!checkInCode.trim()) return;
    setActionLoading(true);
    try {
      await api.put(`/activities/${activity.id}/check-in`, { confirmationCode: checkInCode });
      setCheckInDone(true);
      onRefresh();
    } catch {
    } finally {
      setActionLoading(false);
    }
  }

  async function handleApprove(participantId: string, approved: boolean) {
    try {
      await api.put(`/activities/${activity.id}/approve`, { participantId, approved });
      setParticipants((prev) =>
        prev.map((p) =>
          p.id === participantId
            ? { ...p, subscriptionStatus: approved ? "APPROVED" : "REJECTED" }
            : p
        )
      );
    } catch {}
  }

  async function handleConclude() {
    if (!window.confirm("Deseja encerrar esta atividade?")) return;
    try {
      await api.put(`/activities/${activity.id}/conclude`);
      setActivity((prev) => ({ ...prev, completedAt: new Date().toISOString() }));
      onRefresh();
    } catch {}
  }

  function renderParticipantButton() {
    if (isOrganizer) return null;

    if (isCompleted) {
      return (
        <div className="px-5 py-2.5 rounded border border-gray-300 text-gray-500 text-sm font-semibold text-center">
          Atividade encerrada
        </div>
      );
    }

    // Check-in window
    if (activity.userSubscriptionStatus === "APPROVED" && isNearStart) {
      if (checkInDone) {
        return (
          <div className="flex items-center gap-2">
            <p className="text-xs font-bold text-gray-700 uppercase tracking-wider">Faça seu check-in</p>
            <div className="flex items-center gap-2 flex-1">
              <input value={checkInCode} disabled className="input-field flex-1 opacity-60" />
              <div className="bg-primary text-white rounded p-2">✓</div>
            </div>
          </div>
        );
      }
      return (
        <div>
          <p className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Faça seu check-in</p>
          <div className="flex gap-2">
            <input
              value={checkInCode}
              onChange={(e) => setCheckInCode(e.target.value)}
              placeholder="Código de confirmação"
              disabled={actionLoading}
              className="input-field flex-1"
            />
            <button
              onClick={handleCheckIn}
              disabled={actionLoading || !checkInCode.trim()}
              className="bg-primary text-white rounded px-4 py-2 text-sm font-semibold disabled:opacity-50 hover:bg-primary-dark transition-colors"
            >
              Confirmar
            </button>
          </div>
        </div>
      );
    }

    // Subscription buttons
    const status = activity.userSubscriptionStatus;
    if (!status) {
      return (
        <button onClick={handleSubscribe} disabled={actionLoading} className="btn-primary">
          {actionLoading ? "Aguarde..." : "Participar"}
        </button>
      );
    }
    if (status === "PENDING") {
      return (
        <button disabled className="btn-primary opacity-70 cursor-not-allowed">
          Aguardando aprovação
        </button>
      );
    }
    if (status === "REJECTED") {
      return (
        <button disabled className="flex items-center justify-center gap-2 w-full py-2.5 bg-danger text-white rounded font-semibold text-sm cursor-not-allowed opacity-80">
          🚫 Inscrição negada
        </button>
      );
    }
    if (status === "APPROVED") {
      return (
        <button onClick={handleUnsubscribe} disabled={actionLoading}
          className="w-full py-2.5 border-2 border-primary text-primary rounded font-semibold text-sm hover:bg-primary/5 transition-colors disabled:opacity-50">
          {actionLoading ? "Aguarde..." : "Desinscrever"}
        </button>
      );
    }
    return null;
  }

  function renderOrganizerActions() {
    if (!isOrganizer) return null;
    if (isCompleted) {
      return (
        <div className="px-5 py-2.5 rounded border border-gray-300 text-gray-500 text-sm font-semibold text-center">
          Atividade encerrada
        </div>
      );
    }
    if (isNearStart) {
      return (
        <div className="space-y-3">
          <div>
            <p className="text-xs text-gray-500 flex items-center gap-1 mb-1">🔑 Código de check-in</p>
            <p className="text-2xl font-extrabold text-gray-900 tracking-widest">{activity.confirmationCode}</p>
          </div>
          <button onClick={handleConclude} className="flex items-center justify-center gap-2 w-full py-2.5 bg-primary/10 text-primary border border-primary rounded font-semibold text-sm hover:bg-primary/20 transition-colors">
            📋 Encerrar atividade
          </button>
        </div>
      );
    }
    return (
      <button onClick={() => setShowEdit(true)}
        className="flex items-center justify-center gap-2 w-full py-2.5 border border-gray-300 text-gray-700 rounded font-semibold text-sm hover:bg-gray-50 transition-colors">
        ✏️ Editar
      </button>
    );
  }

  if (showEdit) {
    return (
      <EditActivityModal
        activity={activity}
        onClose={() => setShowEdit(false)}
        onSuccess={() => { setShowEdit(false); onRefresh(); onClose(); }}
        onDelete={() => { setShowEdit(false); onRefresh(); onClose(); }}
      />
    );
  }

  const date = new Date(activity.scheduledDate);
  const formattedDate = date.toLocaleDateString("pt-BR", {
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box p-0 overflow-hidden">
        <div className="grid grid-cols-2">
          {/* LEFT */}
          <div className="p-6 flex flex-col gap-4">
            <div className="aspect-video rounded overflow-hidden bg-gray-100">
              {activity.image ? (
                <img src={activity.image} alt={activity.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gray-200 flex items-center justify-center text-4xl">🏃</div>
              )}
            </div>
            <div>
              <h2 className="font-extrabold text-lg uppercase text-gray-900">{activity.title}</h2>
              <p className="text-sm text-gray-600 mt-2 leading-relaxed">{activity.description}</p>
            </div>
            <div className="flex flex-col gap-1.5">
              <p className="text-sm text-gray-600">📅 {formattedDate}</p>
              <p className="text-sm text-gray-600">👥 {activity.participantCount} participantes</p>
              <p className="text-sm text-gray-600">
                {activity.private_ ? "🔒 Mediante aprovação" : "🔓 Entrada livre"}
              </p>
            </div>
            <div className="mt-auto">
              {renderOrganizerActions()}
              {renderParticipantButton()}
            </div>
          </div>

          {/* RIGHT */}
          <div className="p-6 flex flex-col gap-4 border-l border-gray-100">
            <div>
              <p className="section-title">Ponto de encontro</p>
              <MapPicker
                lat={activity.address.latitude}
                lng={activity.address.longitude}
                readOnly
              />
            </div>
            <div>
              <p className="section-title">Participantes</p>
              <div className="flex flex-col gap-2 max-h-64 overflow-y-auto pr-1">
                {/* Creator */}
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-100">
                      {activity.creator.avatar ? (
                        <img src={activity.creator.avatar} alt={activity.creator.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">
                          {activity.creator.name.charAt(0)}
                        </div>
                      )}
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{activity.creator.name}</p>
                    <p className="text-xs text-gray-500">Organizador</p>
                  </div>
                </div>

                {/* Participants */}
                {participants
                  .filter((p) => p.userId !== activity.creator.id)
                  .map((p) => (
                    <div key={p.id} className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-100 flex-shrink-0">
                        {p.avatar ? (
                          <img src={p.avatar} alt={p.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-500">
                            {p.name.charAt(0)}
                          </div>
                        )}
                      </div>
                      <p className="text-sm text-gray-800 flex-1">{p.name}</p>
                      {isOrganizer && !isNearStart && !isCompleted && p.subscriptionStatus === "PENDING" && (
                        <div className="flex gap-1">
                          <button onClick={() => handleApprove(p.id, true)}
                            className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center hover:bg-primary-dark transition-colors">
                            ✓
                          </button>
                          <button onClick={() => handleApprove(p.id, false)}
                            className="w-6 h-6 rounded-full bg-danger text-white flex items-center justify-center hover:opacity-80 transition-colors">
                            ✕
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
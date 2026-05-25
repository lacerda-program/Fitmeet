import { Activity } from "../types";
import { Calendar, Users, Lock } from "lucide-react";

interface Props {
  activity: Activity;
  onClick?: () => void;
}

export default function ActivityCard({ activity, onClick }: Props) {
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusBadge = () => {
    if (!activity.userSubscriptionStatus) return null;
    const styles: Record<string, string> = {
      PENDING: "bg-yellow-100 text-yellow-800",
      APPROVED: "bg-blue-100 text-blue-800",
      CONFIRMED: "bg-green-100 text-green-800",
    };
    const labels: Record<string, string> = {
      PENDING: "Pendente",
      APPROVED: "Aprovado",
      CONFIRMED: "Confirmado",
    };
    return (
      <span className={`text-xs px-2 py-1 rounded-full font-medium ${styles[activity.userSubscriptionStatus]}`}>
        {labels[activity.userSubscriptionStatus]}
      </span>
    );
  };

  return (
    <div
      onClick={onClick}
      className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-100/80 overflow-hidden cursor-pointer hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
    >
      <div className="relative">
        {activity.image ? (
          <img
            src={activity.image}
            alt={activity.title}
            className="w-full h-40 object-cover"
          />
        ) : (
          <div className="w-full h-40 bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center">
            <span className="text-white text-4xl">🏃</span>
          </div>
        )}
        {activity.private_ && (
          <div className="absolute top-2 left-2 bg-black bg-opacity-60 rounded-full p-1">
            <Lock size={14} className="text-white" />
          </div>
        )}
        {activity.completedAt && (
          <div className="absolute top-2 right-2 bg-gray-800 bg-opacity-80 text-white text-xs px-2 py-1 rounded-full">
            Concluída
          </div>
        )}
      </div>

      <div className="p-3">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-semibold text-gray-800 text-sm line-clamp-1">
            {activity.title}
          </h3>
          {getStatusBadge()}
        </div>

        <p className="text-xs text-gray-500 line-clamp-2 mb-3">
          {activity.description}
        </p>

        <div className="flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center gap-1">
            <Calendar size={12} />
            <span>{formatDate(activity.scheduledDate)}</span>
          </div>
          <div className="flex items-center gap-1">
            <Users size={12} />
            <span>{activity.participantCount}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 mt-3">
          {activity.creator.avatar ? (
            <img
              src={activity.creator.avatar}
              alt={activity.creator.name}
              className="w-5 h-5 rounded-full object-cover"
            />
          ) : (
            <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center">
              <span className="text-white text-xs">
                {activity.creator.name.charAt(0)}
              </span>
            </div>
          )}
          <span className="text-xs text-gray-500">{activity.creator.name}</span>
        </div>
      </div>
    </div>
  );
}
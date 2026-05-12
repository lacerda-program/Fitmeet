import { Activity } from "../../types";

interface Props {
  activity: Activity;
  onClick: () => void;
  compact?: boolean;
}

export default function ActivityCard({ activity, onClick, compact = false }: Props) {
  const date = new Date(activity.scheduledDate);
  const formatted = date.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  if (compact) {
    return (
      <button
        onClick={onClick}
        className="flex items-center gap-3 w-full text-left hover:bg-gray-50 rounded p-1 transition-colors"
      >
        <div className="w-14 h-14 rounded overflow-hidden flex-shrink-0 bg-gray-100 relative">
          {activity.image && (
            <img src={activity.image} alt={activity.title} className="w-full h-full object-cover" />
          )}
          {activity.private_ && (
            <span className="absolute top-0.5 left-0.5 bg-warning text-white text-[9px] rounded-full w-4 h-4 flex items-center justify-center font-bold">
              🔒
            </span>
          )}
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-gray-900 truncate">{activity.title}</p>
          <p className="text-[11px] text-gray-500 mt-0.5">📅 {formatted}</p>
          <p className="text-[11px] text-gray-500">👥 {activity.participantCount}</p>
        </div>
      </button>
    );
  }

  return (
    <button
      onClick={onClick}
      className="text-left group w-full"
    >
      <div className="aspect-video rounded overflow-hidden bg-gray-100 relative mb-2">
        {activity.image ? (
          <img
            src={activity.image}
            alt={activity.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full bg-gray-200 flex items-center justify-center text-gray-400 text-3xl">🏃</div>
        )}
        {activity.private_ && (
          <span className="absolute top-2 left-2 bg-warning text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
            🔒
          </span>
        )}
      </div>
      <p className="text-sm font-semibold text-gray-900 truncate">{activity.title}</p>
      <div className="flex items-center gap-3 mt-1">
        <span className="text-xs text-gray-500">📅 {formatted}</span>
        <span className="text-xs text-gray-500">👥 {activity.participantCount}</span>
      </div>
    </button>
  );
}
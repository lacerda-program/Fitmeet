import { useEffect, useState } from "react";
import api from "../../api/axios";
import { ActivityType } from "../../types";

interface Props {
  onClose: () => void;
}

export default function PreferencesModal({ onClose }: Props) {
  const [types, setTypes] = useState<ActivityType[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get("/activities/types").then(({ data }) => setTypes(data));
  }, []);

  function toggle(id: string) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function handleConfirm() {
    if (selected.length === 0) return;
    setLoading(true);
    try {
      await api.post("/user/preferences/define", selected);
      onClose();
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-overlay">
      <div className="bg-white rounded-xl p-8 w-full max-w-lg shadow-2xl">
        <h2 className="text-center font-extrabold text-base uppercase tracking-widest mb-6 text-gray-900">
          Selecione as suas atividades preferidas
        </h2>

        <div className="grid grid-cols-4 gap-4 mb-8">
          {types.map((t) => (
            <button
              key={t.id}
              onClick={() => toggle(t.id)}
              className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-all ${
                selected.includes(t.id)
                  ? "ring-2 ring-primary bg-primary/5"
                  : "hover:bg-gray-50"
              }`}
            >
              <div className="w-14 h-14 rounded-full overflow-hidden bg-gray-100">
                {t.image ? (
                  <img src={t.image} alt={t.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-primary/20 flex items-center justify-center text-xl">🏃</div>
                )}
              </div>
              <span className="text-[11px] font-medium text-gray-700">{t.name}</span>
            </button>
          ))}
        </div>

        <div className="flex gap-3">
          <button onClick={handleConfirm} disabled={loading} className="btn-primary">
            {loading ? "Salvando..." : "Confirmar"}
          </button>
          <button onClick={onClose} className="btn-outline flex-1">
            Pular
          </button>
        </div>
      </div>
    </div>
  );
}
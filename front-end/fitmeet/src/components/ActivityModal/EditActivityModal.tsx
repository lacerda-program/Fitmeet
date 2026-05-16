import { useEffect, useRef, useState } from "react";
import api from "../../api/axios";
import { Activity, ActivityType } from "../../types";
import MapPicker from "../MapPicker";

interface Props {
  activity: Activity;
  onClose: () => void;
  onSuccess: () => void;
  onDelete: () => void;
}

export default function EditActivityModal({ activity, onClose, onSuccess, onDelete }: Props) {
  const [types, setTypes] = useState<ActivityType[]>([]);
  const [preview, setPreview] = useState<string | null>(activity.image || null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [title, setTitle] = useState(activity.title);
  const [description, setDescription] = useState(activity.description);
  const [typeId, setTypeId] = useState("");
  const [scheduledDate, setScheduledDate] = useState(
    activity.scheduledDate
      ? new Date(activity.scheduledDate).toISOString().slice(0, 16)
      : ""
  );
  const [isPrivate, setIsPrivate] = useState(activity.private_);
  const [lat, setLat] = useState(activity.address.latitude);
  const [lng, setLng] = useState(activity.address.longitude);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api.get("/activities/types").then(({ data }) => {
      setTypes(data);
      const match = data.find((t: ActivityType) => t.name === activity.type);
      if (match) setTypeId(match.id);
    });
  }, [activity.type]);

  function handleImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  }

  async function handleSubmit() {
    if (!title.trim() || !description.trim() || !typeId) {
      setErrors({ general: "Preencha todos os campos obrigatórios" });
      return;
    }
    setLoading(true);
    const form = new FormData();
    form.append("title", title);
    form.append("description", description);
    form.append("typeId", typeId);
    form.append("scheduledDate", new Date(scheduledDate).toISOString());
    form.append("isPrivate", String(isPrivate));
    form.append("address", JSON.stringify({ latitude: lat, longitude: lng }));
    if (imageFile) form.append("image", imageFile);

    try {
      await api.put(`/activities/${activity.id}/update`, form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      onSuccess();
    } catch (err: any) {
      setErrors({ general: err.response?.data?.error ?? "Erro ao atualizar" });
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm("Tem certeza que deseja cancelar esta atividade?")) return;
    try {
      await api.delete(`/activities/${activity.id}/delete`);
      onDelete();
    } catch {
      setErrors({ general: "Erro ao cancelar atividade" });
    }
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box p-8">
        <h2 className="font-extrabold text-base uppercase tracking-widest mb-6 text-gray-900">
          Editar Atividade
        </h2>

        <div className="grid grid-cols-2 gap-6">
          <div className="flex flex-col gap-4">
            <div>
              <label className="label">Imagem *</label>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="w-full h-40 border-2 border-dashed border-gray-300 rounded flex items-center justify-center overflow-hidden bg-gray-50 hover:bg-gray-100 transition-colors"
              >
                {preview ? (
                  <img src={preview} alt="preview" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-gray-300 text-4xl">🖼</span>
                )}
              </button>
              <input ref={fileRef} type="file" accept="image/png,image/jpeg" className="hidden" onChange={handleImage} />
            </div>
            <div>
              <label className="label">Título *</label>
              <input className="input-field" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div>
              <label className="label">Descrição *</label>
              <textarea rows={4} className="input-field resize-none" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div>
              <label className="label">Data e hora *</label>
              <input type="datetime-local" className="input-field" value={scheduledDate} onChange={(e) => setScheduledDate(e.target.value)} />
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div>
              <label className="label">Tipo da atividade *</label>
              <div className="flex gap-3 overflow-x-auto pb-2">
                {types.map((t) => (
                  <button key={t.id} type="button" onClick={() => setTypeId(t.id)}
                    className={`flex flex-col items-center gap-1 flex-shrink-0 p-2 rounded-lg transition-all ${typeId === t.id ? "ring-2 ring-primary bg-primary/5" : "hover:bg-gray-50"}`}>
                    <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-100">
                      {t.image ? <img src={t.image} alt={t.name} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-primary/20 flex items-center justify-center text-lg">🏃</div>}
                    </div>
                    <span className="text-[11px] font-medium text-gray-700">{t.name}</span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="label">Ponto de encontro *</label>
              <MapPicker lat={lat} lng={lng} onChange={(la, ln) => { setLat(la); setLng(ln); }} />
            </div>
            <div>
              <label className="label">Requer aprovação para participar? *</label>
              <div className="flex gap-3">
                <button type="button" onClick={() => setIsPrivate(true)}
                  className={`px-5 py-2 rounded text-sm font-semibold transition-colors ${isPrivate ? "bg-primary text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}>
                  Sim
                </button>
                <button type="button" onClick={() => setIsPrivate(false)}
                  className={`px-5 py-2 rounded text-sm font-semibold transition-colors ${!isPrivate ? "bg-primary text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}>
                  Não
                </button>
              </div>
            </div>
          </div>
        </div>

        {errors.general && <p className="error-msg text-center mt-4">{errors.general}</p>}

        <div className="mt-6 flex gap-3 justify-end">
          <button onClick={handleDelete} className="btn-danger px-6 py-2.5">Cancelar</button>
          <button onClick={handleSubmit} disabled={loading} className="btn-primary max-w-xs">
            {loading ? "Salvando..." : "Confirmar"}
          </button>
        </div>
      </div>
    </div>
  );
}
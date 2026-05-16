import { useEffect, useRef, useState } from "react";
import api from "../../api/axios";
import { ActivityType } from "../../types";
import MapPicker from "../MapPicker";

interface Props {
  onClose: () => void;
  onSuccess: () => void;
}

export default function NewActivityModal({ onClose, onSuccess }: Props) {
  const [types, setTypes] = useState<ActivityType[]>([]);
  const [preview, setPreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [typeId, setTypeId] = useState("");
  const [scheduledDate, setScheduledDate] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  const [lat, setLat] = useState(-23.55052);
  const [lng, setLng] = useState(-46.633308);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api.get("/activities/types").then(({ data }) => setTypes(data));
  }, []);

  function handleImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  }

  function validate() {
    const errs: Record<string, string> = {};
    if (!imageFile) errs.image = "Imagem obrigatória";
    if (!title.trim()) errs.title = "Título obrigatório";
    if (!description.trim()) errs.description = "Descrição obrigatória";
    if (!typeId) errs.typeId = "Selecione um tipo";
    if (!scheduledDate) errs.scheduledDate = "Data obrigatória";
    return errs;
  }

  async function handleSubmit() {
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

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
      await api.post("/activities/new", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      onSuccess();
    } catch (err: any) {
      setErrors({ general: err.response?.data?.error ?? "Erro ao criar atividade" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box p-8">
        <h2 className="font-extrabold text-base uppercase tracking-widest mb-6 text-gray-900">
          Nova Atividade
        </h2>

        <div className="grid grid-cols-2 gap-6">
          {/* LEFT */}
          <div className="flex flex-col gap-4">
            {/* Image */}
            <div>
              <label className="label">Imagem *</label>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className={`w-full h-40 border-2 border-dashed rounded flex items-center justify-center overflow-hidden bg-gray-50 hover:bg-gray-100 transition-colors ${errors.image ? "border-danger" : "border-gray-300"}`}
              >
                {preview ? (
                  <img src={preview} alt="preview" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-gray-300 text-4xl">🖼</span>
                )}
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg"
                className="hidden"
                onChange={handleImage}
              />
              {errors.image && <p className="error-msg">{errors.image}</p>}
            </div>

            {/* Title */}
            <div>
              <label className="label">Título *</label>
              <input
                className={`input-field ${errors.title ? "input-error" : ""}`}
                placeholder="Ex: nome@email.com"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              {errors.title && <p className="error-msg">{errors.title}</p>}
            </div>

            {/* Description */}
            <div>
              <label className="label">Descrição *</label>
              <textarea
                rows={4}
                className={`input-field resize-none ${errors.description ? "input-error" : ""}`}
                placeholder="Como será a atividade? Quais as regras? O que é necessário para participar?"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              {errors.description && <p className="error-msg">{errors.description}</p>}
            </div>

            {/* Scheduled Date */}
            <div>
              <label className="label">Data e hora *</label>
              <input
                type="datetime-local"
                className={`input-field ${errors.scheduledDate ? "input-error" : ""}`}
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
              />
              {errors.scheduledDate && <p className="error-msg">{errors.scheduledDate}</p>}
            </div>
          </div>

          {/* RIGHT */}
          <div className="flex flex-col gap-4">
            {/* Activity Type */}
            <div>
              <label className="label">Tipo da atividade *</label>
              <div className="flex gap-3 overflow-x-auto pb-2">
                {types.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTypeId(t.id)}
                    className={`flex flex-col items-center gap-1 flex-shrink-0 p-2 rounded-lg transition-all ${
                      typeId === t.id
                        ? "ring-2 ring-primary bg-primary/5"
                        : "hover:bg-gray-50"
                    }`}
                  >
                    <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-100">
                      {t.image ? (
                        <img src={t.image} alt={t.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-primary/20 flex items-center justify-center text-lg">🏃</div>
                      )}
                    </div>
                    <span className="text-[11px] font-medium text-gray-700">{t.name}</span>
                  </button>
                ))}
              </div>
              {errors.typeId && <p className="error-msg">{errors.typeId}</p>}
            </div>

            {/* Map */}
            <div>
              <label className="label">Ponto de encontro *</label>
              <MapPicker lat={lat} lng={lng} onChange={(la, ln) => { setLat(la); setLng(ln); }} />
              <p className="text-xs text-gray-500 mt-1">Clique no mapa para definir o local</p>
            </div>

            {/* Private */}
            <div>
              <label className="label">Requer aprovação para participar? *</label>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsPrivate(true)}
                  className={`px-5 py-2 rounded text-sm font-semibold transition-colors ${isPrivate ? "bg-primary text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}
                >
                  Sim
                </button>
                <button
                  type="button"
                  onClick={() => setIsPrivate(false)}
                  className={`px-5 py-2 rounded text-sm font-semibold transition-colors ${!isPrivate ? "bg-primary text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}
                >
                  Não
                </button>
              </div>
            </div>
          </div>
        </div>

        {errors.general && (
          <p className="error-msg text-center mt-4">{errors.general}</p>
        )}

        <div className="mt-6 flex justify-end">
          <button onClick={handleSubmit} disabled={loading} className="btn-primary max-w-xs">
            {loading ? "Criando..." : "Criar"}
          </button>
        </div>
      </div>
    </div>
  );
}
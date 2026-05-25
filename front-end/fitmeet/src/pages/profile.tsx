import { useState, useEffect, useRef } from "react";
import Layout from "../components/layout";
import LoadingSpinner from "../components/LoadingSpinner";
import { useAuth } from "../contexts/AuthContexts";
import { ActivityType, Preference } from "../types";
import {
  ACHIEVEMENT_CATALOG,
  getXpProgress,
} from "../constants/achievements";
import api from "../api/axios";
import { Camera, Save, Trophy, Star, Sparkles, Lock, Heart } from "lucide-react";

export default function Profile() {
  const { user, updateUser, refreshUser } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [types, setTypes] = useState<ActivityType[]>([]);
  const [preferences, setPreferences] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    password: "",
  });

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        name: user.name,
        email: user.email,
      }));
    }
  }, [user?.name, user?.email]);

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      await refreshUser();
    } catch (err) {
      console.error(err);
    }
    try {
      const [typesRes, prefsRes] = await Promise.all([
        api.get("/activities/types"),
        api.get("/user/preferences"),
      ]);
      setTypes(typesRes.data);
      setPreferences(prefsRes.data.map((p: Preference) => p.typeId));
    } catch (err) {
      console.error(err);
      setError("Não foi possível carregar seus interesses. Tente recarregar a página.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const body: Record<string, string> = {};
      if (form.name !== user?.name) body.name = form.name;
      if (form.email !== user?.email) body.email = form.email;
      if (form.password) body.password = form.password;

      const response = await api.put("/user/update", body);
      updateUser({ ...user!, ...response.data });
      setSuccess("Perfil atualizado com sucesso!");
      setForm({ ...form, password: "" });
    } catch (err: any) {
      setError(err.response?.data?.error || "Erro ao atualizar perfil.");
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("avatar", file);
      const response = await api.put("/user/avatar", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      await refreshUser();
      updateUser({ ...user!, avatar: response.data.avatar });
      setSuccess("Foto atualizada! + possível conquista desbloqueada.");
    } catch (err: any) {
      setError(
        err.response?.data?.error ||
          "Erro ao enviar foto. Verifique se o LocalStack está rodando."
      );
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handlePreferences = async (typeId: string) => {
    const updated = preferences.includes(typeId)
      ? preferences.filter((id) => id !== typeId)
      : [...preferences, typeId];
    setPreferences(updated);
    try {
      await api.post("/user/preferences/define", updated);
    } catch (err) {
      console.error(err);
    }
  };

  const unlockedNames = new Set(
    (user?.achievements || []).map((a) => a.name)
  );
  const unlockedCount = ACHIEVEMENT_CATALOG.filter((a) =>
    unlockedNames.has(a.name)
  ).length;
  const xp = getXpProgress(user?.xp || 0);

  if (loading) return <Layout><LoadingSpinner /></Layout>;

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="hero-gradient rounded-2xl p-6 text-white shadow-lg shadow-green-500/20">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative shrink-0">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-24 h-24 rounded-full object-cover border-4 border-white/40 shadow-lg"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-white/20 flex items-center justify-center border-4 border-white/40">
                  <span className="text-white text-3xl font-bold">
                    {user?.name.charAt(0)}
                  </span>
                </div>
              )}
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingAvatar}
                className="absolute bottom-0 right-0 bg-white text-green-600 rounded-full p-2 shadow-md hover:bg-green-50 transition-colors"
              >
                <Camera size={14} />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </div>

            <div className="flex-1 text-center sm:text-left">
              <h1 className="text-2xl font-bold">{user?.name}</h1>
              <p className="text-green-100 text-sm mt-0.5">{user?.email}</p>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 mt-3">
                <span className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur px-3 py-1 rounded-full text-sm font-semibold">
                  <Star size={14} className="text-yellow-300" />
                  Nível {user?.level}
                </span>
                <span className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur px-3 py-1 rounded-full text-sm">
                  <Sparkles size={14} />
                  {user?.xp} XP total
                </span>
                <span className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur px-3 py-1 rounded-full text-sm">
                  <Trophy size={14} />
                  {unlockedCount}/{ACHIEVEMENT_CATALOG.length} conquistas
                </span>
              </div>
              <div className="mt-4">
                <div className="flex justify-between text-xs text-green-100 mb-1">
                  <span>Progresso para o nível {(user?.level || 1) + 1}</span>
                  <span>
                    {xp.current}/{xp.max} XP
                  </span>
                </div>
                <div className="w-full bg-white/25 rounded-full h-2.5 overflow-hidden">
                  <div
                    className="bg-white h-2.5 rounded-full transition-all duration-500"
                    style={{ width: `${xp.percent}%` }}
                  />
                </div>
                <p className="text-xs text-green-100/90 mt-1">
                  Ganhe 50 XP por check-in confirmado
                </p>
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-xl text-sm">
            {success}
          </div>
        )}

        <div className="card-elevated p-6">
          <h3 className="font-bold text-gray-800 mb-2 flex items-center gap-2">
            <Heart size={18} className="text-rose-500" />
            Meus interesses
          </h3>
          <p className="text-sm text-gray-500 mb-4">
            Selecione os esportes que você mais gosta. A home prioriza atividades
            do seu primeiro interesse.
          </p>
          {types.length === 0 ? (
            <p className="text-sm text-gray-400 italic">
              Nenhum tipo de atividade disponível no momento.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {types.map((type) => (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => handlePreferences(type.id)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    preferences.includes(type.id)
                      ? "bg-primary text-white shadow-md shadow-green-500/25"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {type.name}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="card-elevated p-6">
          <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Trophy size={18} className="text-amber-500" />
            Conquistas
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {ACHIEVEMENT_CATALOG.map((achievement) => {
              const unlocked = unlockedNames.has(achievement.name);
              return (
                <div
                  key={achievement.name}
                  className={`flex items-start gap-3 p-4 rounded-xl border transition-all ${
                    unlocked
                      ? "bg-gradient-to-br from-amber-50 to-yellow-50 border-amber-200 shadow-sm"
                      : "bg-gray-50 border-gray-100 opacity-80"
                  }`}
                >
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0 ${
                      unlocked ? "bg-amber-100" : "bg-gray-200 grayscale"
                    }`}
                  >
                    {achievement.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p
                        className={`text-sm font-semibold ${
                          unlocked ? "text-gray-800" : "text-gray-500"
                        }`}
                      >
                        {achievement.name}
                      </p>
                      {!unlocked && (
                        <Lock size={12} className="text-gray-400 shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">
                      {achievement.criterion}
                    </p>
                    {!unlocked && (
                      <p className="text-xs text-emerald-600 mt-1 font-medium">
                        {achievement.hint}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card-elevated p-6">
          <h3 className="font-bold text-gray-800 mb-4">Dados da conta</h3>
          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div>
              <label className="label">Nome</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label">E-mail</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label">Nova senha (opcional)</label>
              <input
                type="password"
                placeholder="Deixe em branco para não alterar"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="input-field"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 bg-primary hover:bg-primary-dark disabled:opacity-50 text-white px-6 py-2.5 rounded-lg text-sm font-medium transition-colors"
            >
              <Save size={16} />
              {saving ? "Salvando..." : "Salvar alterações"}
            </button>
          </form>
        </div>
      </div>
    </Layout>
  );
}

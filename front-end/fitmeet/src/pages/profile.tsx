import { useState, useEffect, useRef } from "react";
import Layout from "../components/layout";
import LoadingSpinner from "../components/LoadingSpinner";
import { useAuth } from "../contexts/AuthContexts";
import { ActivityType, Preference } from "../types";
import api from "../api/axios";
import { Camera, Save, Trophy, Star } from "lucide-react";

export default function Profile() {
  const { user, updateUser } = useAuth();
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

  const fetchData = async () => {
    setLoading(true);
    try {
      const [typesRes, prefsRes] = await Promise.all([
        api.get("/activities/types"),
        api.get("/user/preferences"),
      ]);
      setTypes(typesRes.data);
      setPreferences(prefsRes.data.map((p: Preference) => p.typeId));
    } catch (err) {
      console.error(err);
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
      updateUser({ ...user!, avatar: response.data.avatar });
      setSuccess("Foto atualizada com sucesso!");
    } catch (err: any) {
      setError(err.response?.data?.error || "Erro ao atualizar foto.");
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

  const xpForNextLevel = (user?.level || 1) * 100;
  const xpProgress = ((user?.xp || 0) % 100);
  const xpPercentage = (xpProgress / 100) * 100;

  if (loading) return <Layout><LoadingSpinner /></Layout>;

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-6">

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center gap-6 mb-6">
            <div className="relative">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-20 h-20 rounded-full object-cover border-4 border-green-500"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-green-500 flex items-center justify-center border-4 border-green-300">
                  <span className="text-white text-2xl font-bold">
                    {user?.name.charAt(0)}
                  </span>
                </div>
              )}
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingAvatar}
                className="absolute bottom-0 right-0 bg-green-500 rounded-full p-1.5 border-2 border-white hover:bg-green-600 transition-colors"
              >
                <Camera size={12} className="text-white" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </div>

            <div className="flex-1">
              <h2 className="text-xl font-bold text-gray-800">{user?.name}</h2>
              <p className="text-gray-500 text-sm">{user?.email}</p>
              <div className="flex items-center gap-2 mt-2">
                <Star size={14} className="text-yellow-500" />
                <span className="text-sm font-medium text-gray-700">
                  Nível {user?.level}
                </span>
                <span className="text-xs text-gray-400">
                  ({user?.xp} XP)
                </span>
              </div>
              <div className="mt-2">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-500 h-2 rounded-full transition-all"
                    style={{ width: `${xpPercentage}%` }}
                  />
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  {xpProgress}/100 XP para o próximo nível
                </p>
              </div>
            </div>
          </div>

          {success && (
            <div className="bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-lg mb-4 text-sm">
              {success}
            </div>
          )}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-4 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nome
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                E-mail
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nova senha (opcional)
              </label>
              <input
                type="password"
                placeholder="Deixe em branco para não alterar"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 bg-green-500 hover:bg-green-600 disabled:bg-green-300 text-white px-6 py-2.5 rounded-lg text-sm font-medium transition-colors"
            >
              <Save size={16} />
              {saving ? "Salvando..." : "Salvar alterações"}
            </button>
          </form>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-800 mb-4">Meus interesses</h3>
          <div className="flex flex-wrap gap-2">
            {types.map((type) => (
              <button
                key={type.id}
                onClick={() => handlePreferences(type.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  preferences.includes(type.id)
                    ? "bg-green-500 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {type.name}
              </button>
            ))}
          </div>
        </div>

        {user?.achievements && user.achievements.length > 0 && (
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Trophy size={18} className="text-yellow-500" />
              Conquistas
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {user.achievements.map((achievement, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 p-3 bg-yellow-50 rounded-lg border border-yellow-100"
                >
                  <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <Trophy size={18} className="text-yellow-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">
                      {achievement.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {achievement.criterion}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
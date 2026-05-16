import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { useAuth } from "../../contexts/AuthContexts.tsx";
import Header from "../../components/Header";
import { formatCPF } from "../../utils/cpf";

export default function EditProfile() {
  const { user, updateUser, signOut } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(user?.avatar ?? null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showDeactivate, setShowDeactivate] = useState(false);

  const fileRef = useRef<HTMLInputElement>(null);

  function validate() {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = "Nome obrigatório";
    if (!email.trim()) {
      errs.email = "E-mail obrigatório";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errs.email = "E-mail inválido";
    }
    if (password && password.length < 6) {
      errs.password = "Senha deve ter no mínimo 6 caracteres";
    }
    return errs;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setLoading(true);
    try {
      // Update avatar if changed
      if (avatarFile) {
        const form = new FormData();
        form.append("avatar", avatarFile);
        const { data } = await api.put("/user/avatar", form, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        updateUser({ avatar: data.avatar });
      }

      // Update profile
      const payload: Record<string, string> = { name, email };
      if (password) payload.password = password;
      const { data } = await api.put("/user/update", payload);
      updateUser(data);
      navigate("/perfil");
    } catch (err: any) {
      setErrors({ general: err.response?.data?.error ?? "Erro ao atualizar perfil" });
    } finally {
      setLoading(false);
    }
  }

  async function handleDeactivate() {
    try {
      await api.delete("/user/deactivate");
      signOut();
      navigate("/login");
    } catch (err: any) {
      setErrors({ general: err.response?.data?.error ?? "Erro ao desativar conta" });
      setShowDeactivate(false);
    }
  }

  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  }

  return (
    <>
      <Header />
      <main className="max-w-md mx-auto px-8 py-8">
        {/* Back */}
        <button
          onClick={() => navigate("/perfil")}
          className="flex items-center gap-1 text-sm text-gray-600 hover:text-primary transition-colors mb-6"
        >
          ‹ Voltar para o perfil
        </button>

        {/* Avatar */}
        <div className="flex justify-center mb-6">
          <div className="relative">
            <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-primary">
              {avatarPreview ? (
                <img src={avatarPreview} alt="avatar" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-primary/10 flex items-center justify-center text-4xl font-bold text-primary">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="absolute bottom-0 right-0 w-8 h-8 bg-white border border-gray-200 rounded-full flex items-center justify-center shadow hover:bg-gray-50 transition-colors"
            >
              📷
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg"
              className="hidden"
              onChange={handleAvatarChange}
            />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="label">Nome completo *</label>
            <input
              className={`input-field ${errors.name ? "input-error" : ""}`}
              value={name}
              onChange={(e) => { setName(e.target.value); setErrors((p) => ({ ...p, name: "" })); }}
            />
            {errors.name && <p className="error-msg">{errors.name}</p>}
          </div>

          <div>
            <label className="label">CPF *</label>
            <input
              className="input-field opacity-60 cursor-not-allowed bg-gray-50"
              value={formatCPF(user?.cpf ?? "")}
              disabled
            />
          </div>

          <div>
            <label className="label">E-mail *</label>
            <input
              type="email"
              className={`input-field ${errors.email ? "input-error" : ""}`}
              value={email}
              onChange={(e) => { setEmail(e.target.value); setErrors((p) => ({ ...p, email: "" })); }}
            />
            {errors.email && <p className="error-msg">{errors.email}</p>}
          </div>

          <div>
            <label className="label">Senha *</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                className={`input-field pr-10 ${errors.password ? "input-error" : ""}`}
                placeholder="Ex: joao123"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setErrors((p) => ({ ...p, password: "" })); }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? "🙈" : "👁"}
              </button>
            </div>
            {errors.password && <p className="error-msg">{errors.password}</p>}
          </div>

          {errors.general && <p className="error-msg text-center">{errors.general}</p>}

          <div className="flex gap-3 mt-2">
            <button type="submit" disabled={loading} className="btn-primary flex-1">
              {loading ? "Salvando..." : "Editar"}
            </button>
            <button
              type="button"
              onClick={() => navigate("/perfil")}
              className="flex-1 border border-gray-300 text-gray-700 font-semibold py-2.5 px-6 rounded hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
          </div>
        </form>

        {/* Deactivate */}
        <button
          type="button"
          onClick={() => setShowDeactivate(true)}
          className="flex items-center justify-center gap-2 w-full mt-6 text-danger text-sm font-medium hover:opacity-80 transition-opacity"
        >
          🗑 Desativar minha conta
        </button>
      </main>

      {/* Deactivate Confirmation Modal */}
      {showDeactivate && (
        <div className="modal-overlay">
          <div className="bg-white rounded-xl p-8 w-full max-w-md shadow-2xl">
            <h2 className="font-extrabold text-base uppercase tracking-widest text-gray-900 mb-3 text-center">
              Tem certeza que deseja desativar sua conta?
            </h2>
            <p className="text-sm text-gray-500 text-center mb-6 leading-relaxed">
              Ao desativar sua conta, todos os seus dados e histórico de atividades serão permanentemente removidos.{" "}
              <strong>Esta ação é irreversível e não poderá ser desfeita.</strong>
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => setShowDeactivate(false)}
                className="border border-gray-300 text-gray-700 font-semibold py-2.5 px-8 rounded hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
              <button onClick={handleDeactivate} className="btn-danger px-8 py-2.5">
                Desativar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
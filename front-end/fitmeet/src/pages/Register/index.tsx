import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { formatCPF, validateCPF } from "../../utils/cpf";

export default function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [cpf, setCpf] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  function validate() {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = "Nome obrigatório";
    if (!cpf.trim()) {
      errs.cpf = "CPF obrigatório";
    } else if (!validateCPF(cpf)) {
      errs.cpf = "CPF inválido";
    }
    if (!email.trim()) {
      errs.email = "E-mail obrigatório";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errs.email = "E-mail inválido";
    }
    if (!password) {
      errs.password = "Senha obrigatória";
    } else if (password.length < 6) {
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
     await api.post("/auth/register", {
        name,
        cpf: cpf, // com formatação xxx.xxx.xxx-xx
        email,
        password,
      });
      navigate("/login");
    } catch (err: any) {
      const msg = err.response?.data?.error ?? "Erro ao cadastrar";
      if (msg.toLowerCase().includes("email")) setErrors({ email: msg });
      else if (msg.toLowerCase().includes("cpf")) setErrors({ cpf: msg });
      else setErrors({ general: msg });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid grid-cols-2">
      {/* Left — Image */}
      <div className="hidden md:block">
        <img
          src="https://images.unsplash.com/photo-1571008887538-b36bb32f4571?w=900&auto=format&fit=crop"
          alt="Runners"
          className="w-full h-full object-cover"
        />
      </div>

      {/* Right — Form */}
      <div className="flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-sm">
          <div className="flex items-center gap-2 mb-8">
            <span className="text-2xl">🏃</span>
            <span className="font-extrabold text-primary text-xl tracking-wide uppercase">FitMeet</span>
          </div>

          <h1 className="font-extrabold text-xl uppercase tracking-wider text-gray-900 mb-1">
            Crie sua conta
          </h1>
          <p className="text-sm text-gray-500 mb-6">
            Cadastre-se para encontrar parceiros de treino e começar a se exercitar ao ar livre. Vamos juntos! 🏃
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="label">Nome completo *</label>
              <input
                className={`input-field ${errors.name ? "input-error" : ""}`}
                placeholder="Ex: João Silva"
                value={name}
                onChange={(e) => { setName(e.target.value); setErrors((p) => ({ ...p, name: "" })); }}
              />
              {errors.name && <p className="error-msg">{errors.name}</p>}
            </div>

            <div>
              <label className="label">CPF *</label>
              <input
                className={`input-field ${errors.cpf ? "input-error" : ""}`}
                placeholder="Ex: 123.456.789-01"
                value={cpf}
                onChange={(e) => { setCpf(formatCPF(e.target.value)); setErrors((p) => ({ ...p, cpf: "" })); }}
                maxLength={14}
              />
              {errors.cpf && <p className="error-msg">{errors.cpf}</p>}
            </div>

            <div>
              <label className="label">E-mail *</label>
              <input
                type="email"
                className={`input-field ${errors.email ? "input-error" : ""}`}
                placeholder="Ex: joao@email.com"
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

            <button type="submit" disabled={loading} className="btn-primary mt-2">
              {loading ? "Cadastrando..." : "Cadastrar"}
            </button>
          </form>

          <p className="text-sm text-center text-gray-500 mt-6">
            Já tem uma conta?{" "}
            <Link to="/login" className="text-primary font-semibold hover:underline">
              Faça login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
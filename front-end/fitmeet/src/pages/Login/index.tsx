import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContexts.tsx";
import runnerImg from "../../assets/runner.jpg";

export default function Login() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  function validate() {
    const errs: Record<string, string> = {};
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
      await signIn(email, password);
      navigate("/");
    } catch (err: any) {
      setErrors({ general: err.response?.data?.error ?? "Credenciais inválidas" });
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
          {/* Logo */}
          <div className="flex items-center gap-2 mb-8">
            <span className="text-2xl">🏃</span>
            <span className="font-extrabold text-primary text-xl tracking-wide uppercase">FitMeet</span>
          </div>

          <h1 className="font-extrabold text-xl uppercase tracking-wider text-gray-900 mb-1">
            Faça Login
          </h1>
          <p className="text-sm text-gray-500 mb-6">
            Encontre parceiros para treinar ao ar livre. Conecte-se e comece agora! 🏃
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
              {loading ? "Entrando..." : "Cadastrar"}
            </button>
          </form>

          <p className="text-sm text-center text-gray-500 mt-6">
            Ainda não tem uma conta?{" "}
            <Link to="/cadastro" className="text-primary font-semibold hover:underline">
              Cadastre-se
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
import { useState } from "react";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
} from "firebase/auth";
import { auth, googleProvider } from "../firebase";
import { useNavigate } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import { FiMail, FiLock, FiEye, FiEyeOff, FiLink } from "react-icons/fi";
import "./Login.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isRegistering) {
        if (password.length < 6) {
          setError("A senha deve ter pelo menos 6 caracteres.");
          setLoading(false);
          return;
        }
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      navigate("/");
    } catch (err) {
      switch (err.code) {
        case "auth/user-not-found":
          setError("Usuário não encontrado. Crie uma conta.");
          break;
        case "auth/wrong-password":
        case "auth/invalid-credential":
          setError("Email ou senha incorretos.");
          break;
        case "auth/email-already-in-use":
          setError("Este email já está em uso.");
          break;
        case "auth/invalid-email":
          setError("Email inválido.");
          break;
        case "auth/too-many-requests":
          setError("Muitas tentativas. Tente novamente mais tarde.");
          break;
        default:
          setError("Erro ao autenticar. Tente novamente.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError("");
    try {
      await signInWithPopup(auth, googleProvider);
      navigate("/");
    } catch (err) {
      if (err.code !== "auth/popup-closed-by-user") {
        setError("Erro ao entrar com Google.");
      }
    }
  };

  return (
    <div className="login-page">
      {/* Background animated elements */}
      <div className="login-bg">
        <div className="bg-orb bg-orb-1"></div>
        <div className="bg-orb bg-orb-2"></div>
        <div className="bg-orb bg-orb-3"></div>
        <div className="bg-grid"></div>
      </div>

      <div className="login-container">
        <div className="login-card">
          {/* Logo / Branding */}
          <div className="login-header">
            <div className="login-logo">
              <FiLink size={32} />
            </div>
            <h1 className="login-title">Encurta Link Senai</h1>
            <p className="login-subtitle">
              {isRegistering
                ? "Crie sua conta e comece a encurtar links"
                : "Faça login para gerenciar seus links"}
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="login-error">
              <span>⚠️</span>
              <p>{error}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="login-form">
            <div className="input-group">
              <FiMail className="input-icon" />
              <input
                id="email-input"
                type="email"
                placeholder="Seu email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div className="input-group">
              <FiLock className="input-icon" />
              <input
                id="password-input"
                type={showPassword ? "text" : "password"}
                placeholder="Sua senha"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete={isRegistering ? "new-password" : "current-password"}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
              >
                {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
              </button>
            </div>

            <button
              id="submit-btn"
              type="submit"
              className="btn-primary"
              disabled={loading}
            >
              {loading ? (
                <div className="btn-spinner"></div>
              ) : isRegistering ? (
                "Criar Conta"
              ) : (
                "Entrar"
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="login-divider">
            <span>ou</span>
          </div>

          {/* Google */}
          <button
            id="google-btn"
            onClick={handleGoogle}
            className="btn-google"
          >
            <FcGoogle size={22} />
            <span>Continuar com Google</span>
          </button>

          {/* Toggle */}
          <p className="login-toggle">
            {isRegistering ? "Já tem uma conta?" : "Não tem uma conta?"}{" "}
            <button
              type="button"
              onClick={() => {
                setIsRegistering(!isRegistering);
                setError("");
              }}
            >
              {isRegistering ? "Faça login" : "Criar conta"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

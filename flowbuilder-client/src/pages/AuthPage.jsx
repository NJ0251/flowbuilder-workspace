import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Brand from "../components/Brand";
import { api } from "../lib/api";

const INPUT =
  "mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-base outline-none placeholder:text-slate-400 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 aria-invalid:border-red-500";

export default function AuthPage() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [isLogin, setIsLogin] = useState(!state?.signUp);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(
    state?.sessionExpired ? "Your session has expired. Please log in again." : "",
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setIsSubmitting(true);
    try {
      const data = await api(isLogin ? "/api/auth/login" : "/api/auth/register", {
        method: "POST",
        body: { email, password },
      });
      if (isLogin) {
        localStorage.setItem("token", data.token);
        navigate("/dashboard");
      } else {
        setIsLogin(true);
        setPassword("");
        setNotice("Account created. Log in to continue.");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const switchMode = () => {
    setIsLogin(!isLogin);
    setError("");
    setNotice("");
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-10 text-slate-900">
      <main className="w-full max-w-sm">
        <Brand />
        <h1 className="mt-8 text-2xl font-semibold tracking-tight">
          {isLogin ? "Log in" : "Create your account"}
        </h1>

        {notice && (
          <p role="status" className="mt-4 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700">
            {notice}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block text-sm font-medium text-slate-700">
            Email
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(error)}
              className={INPUT}
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Password
            <input
              type="password"
              autoComplete={isLogin ? "current-password" : "new-password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={Boolean(error)}
              className={INPUT}
            />
          </label>

          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full cursor-pointer rounded-md bg-blue-700 py-2.5 text-sm font-medium text-white hover:bg-blue-800 disabled:cursor-default disabled:bg-slate-300"
          >
            {isLogin ? "Log in" : "Sign up"}
          </button>
        </form>

        <p className="mt-6 text-sm text-slate-600">
          {isLogin ? "New to FlowBuilder?" : "Already have an account?"}{" "}
          <button type="button" onClick={switchMode} className="cursor-pointer font-medium text-blue-700 hover:underline">
            {isLogin ? "Create an account" : "Log in instead"}
          </button>
        </p>
      </main>
    </div>
  );
}

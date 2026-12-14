import { useRef, useState } from "react";
import { supabase } from "../lib/superbase";
import { BookOpen, Mail, Lock, User, Loader2 } from "lucide-react";
import { Turnstile } from "@marsidev/react-turnstile";

export default function Auth() {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const captchaRef = useRef(null);
  const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY;

  function switchMode(newMode) {
    setMode(newMode);
    setError("");
    setMessage("");
    setCaptchaToken("");
    captchaRef.current?.reset();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      if (!captchaToken) {
        throw new Error("Please complete the CAPTCHA verification.");
      }

      if (mode === "register") {
        if (name.trim().length < 2) {
          throw new Error("Please enter your full name.");
        }

        if (password.length < 8) {
          throw new Error("Password must contain at least 8 characters.");
        }

        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            captchaToken,
            data: {
              full_name: name.trim(),
            },
          },
        });

        if (error) throw error;

        if (data.session) {
          setMessage("Registration successful! Welcome to StudyRoom.");
        } else {
          setMessage(
            "Registration successful! Please check your email to confirm your account.",
          );
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
          options: {
            captchaToken,
          },
        });

        if (error) throw error;
      }
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
      setCaptchaToken("");
      captchaRef.current?.reset();
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand">
          <div className="brand-icon">
            <BookOpen size={24} />
          </div>
          <h1>StudyRoom</h1>
          <p>Your space. Your focus. Your progress.</p>
        </div>

        <div className="auth-tabs">
          <button
            type="button"
            className={mode === "login" ? "selected" : ""}
            onClick={() => switchMode("login")}
          >
            Login
          </button>

          <button
            type="button"
            className={mode === "register" ? "selected" : ""}
            onClick={() => switchMode("register")}
          >
            Register
          </button>
        </div>

        <div className="auth-heading">
          <h2>{mode === "login" ? "Welcome back" : "Create your account"}</h2>
          <p>
            {mode === "login"
              ? "Sign in to access your study room."
              : "Join your study room community."}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {mode === "register" && (
            <label className="auth-field">
              Full name
              <div>
                <User size={18} />
                <input
                  type="text"
                  placeholder="Your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                  required
                />
              </div>
            </label>
          )}

          <label className="auth-field">
            Email address
            <div>
              <Mail size={18} />
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>
          </label>

          <label className="auth-field">
            Password
            <div>
              <Lock size={18} />
              <input
                type="password"
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
                required
              />
            </div>
          </label>

          <div className="auth-captcha">
            {siteKey ? (
              <Turnstile
                ref={captchaRef}
                siteKey={siteKey}
                onSuccess={(token) => setCaptchaToken(token)}
                onExpire={() => setCaptchaToken("")}
                onError={() => {
                  setCaptchaToken("");
                  setError("CAPTCHA failed to load. Please try again.");
                }}
              />
            ) : (
              <p className="auth-error">
                CAPTCHA site key is missing. Please check your .env file.
              </p>
            )}
          </div>

          {error && <div className="auth-error">{error}</div>}
          {message && <div className="auth-success">{message}</div>}

          <button
            className="auth-submit"
            type="submit"
            disabled={loading || !captchaToken || !siteKey}
          >
            {loading ? (
              <>
                <Loader2 size={17} className="spin" />
                Please wait...
              </>
            ) : mode === "login" ? (
              "Sign in"
            ) : (
              "Create account"
            )}
          </button>
        </form>

        <p className="auth-switch">
          {mode === "login"
            ? "New to StudyRoom? "
            : "Already have an account? "}
          <button
            type="button"
            onClick={() => switchMode(mode === "login" ? "register" : "login")}
          >
            {mode === "login" ? "Register" : "Login"}
          </button>
        </p>

        <div className="auth-security">
          <Lock size={13} />
          Your account is protected by secure authentication.
        </div>
      </section>
    </main>
  );
}

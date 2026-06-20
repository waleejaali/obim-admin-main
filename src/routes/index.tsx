import { useNavigate } from "react-router-dom";
import { useState, type FormEvent } from "react";
import { Helmet } from "react-helmet-async";
import loginBg from "@/assets/login-bg.jpg";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthCard } from "@/components/auth/AuthCard";
import { AuthField } from "@/components/auth/AuthField";
import { AuthButton } from "@/components/auth/AuthButton";
import { GuestRoute } from "@/components/auth/ProtectedRoute";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { getAuthErrorMessage } from "@/lib/auth-errors";

function LoginForm() {
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await signIn(email, password);
      navigate("/dashboard");
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Sign In — Welcome Back</title>
        <meta name="description" content="Sign in to your account" />
      </Helmet>
      <AuthLayout background={loginBg}>
        <AuthCard title="Welcome Back">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error ? (
              <p className="rounded-md bg-red-500/15 px-4 py-3 text-sm text-red-200">{error}</p>
            ) : null}
            <AuthField
              id="email"
              type="email"
              label="Email Address"
              placeholder="Enter your Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
            <AuthField
              id="password"
              type="password"
              label="Password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
            <div className="pt-2">
              <AuthButton type="submit" disabled={submitting}>
                {submitting ? "Signing in..." : "Sign in"}
              </AuthButton>
            </div>
            <div className="text-center">
              <Link
                to="/reset-password"
                className="text-sm font-semibold text-white transition hover:text-white/80"
              >
                Forgot password
              </Link>
            </div>
          </form>
        </AuthCard>
      </AuthLayout>
    </>
  );
}

export default function LoginPage() {
  return (
    <GuestRoute>
      <LoginForm />
    </GuestRoute>
  );
}

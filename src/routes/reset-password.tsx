import { useNavigate } from "react-router-dom";
import { useState, type FormEvent } from "react";
import { Helmet } from "react-helmet-async";
import resetBg from "@/assets/reset-bg.jpg";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthCard } from "@/components/auth/AuthCard";
import { AuthField } from "@/components/auth/AuthField";
import { AuthButton } from "@/components/auth/AuthButton";
import { GuestRoute } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/contexts/AuthContext";
import { getAuthErrorMessage } from "@/lib/auth-errors";

function ResetPasswordForm() {
  const navigate = useNavigate();
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      await resetPassword(email);
      setSuccess("Password reset email sent. Check your inbox.");
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Reset Password</title>
        <meta name="description" content="Reset your account password" />
      </Helmet>
      <AuthLayout background={resetBg}>
        <AuthCard title="Reset Password">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error ? (
              <p className="rounded-md bg-red-500/15 px-4 py-3 text-sm text-red-200">{error}</p>
            ) : null}
            {success ? (
              <p className="rounded-md bg-green-500/15 px-4 py-3 text-sm text-green-200">
                {success}
              </p>
            ) : null}
            <AuthField
              id="email"
              type="email"
              label="Email Address"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
            <div className="grid grid-cols-2 gap-4 pt-2">
              <AuthButton type="button" variant="secondary" onClick={() => navigate("/")}>
                Back
              </AuthButton>
              <AuthButton type="submit" disabled={submitting}>
                {submitting ? "Sending..." : "Send reset link"}
              </AuthButton>
            </div>
          </form>
        </AuthCard>
      </AuthLayout>
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <GuestRoute>
      <ResetPasswordForm />
    </GuestRoute>
  );
}

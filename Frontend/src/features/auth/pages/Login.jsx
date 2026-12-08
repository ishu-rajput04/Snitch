import { useState } from "react";
import { Link, useNavigate } from "react-router";
import AuthLayout from "../components/AuthLayout";
import GoogleSignInButton from "../components/GoogleSignInButton";
import { useAuth } from "../hooks/useAuth";

const Login = () => {
  const { handleLogin } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState(
    new URLSearchParams(window.location.search).get("error") ===
      "google_auth_failed"
      ? "Google sign-in failed. Please try again."
      : "",
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setErrorMsg("");
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!formData.email.trim()) {
      setErrorMsg("Email address is required.");
      return;
    }
    if (!formData.password) {
      setErrorMsg("Password is required.");
      return;
    }

    try {
      setIsSubmitting(true);
      const user = await handleLogin({
        email: formData.email.trim(),
        password: formData.password,
      });
      if (user.role == "buyer") {
        navigate("/");
      } else if (user.role == "seller") {
        navigate("/seller/dashboard");
      }
    } catch (err) {
      const apiMessage =
        err?.response?.data?.message ||
        err?.response?.data?.errors?.[0]?.msg ||
        "Sign in failed. Please check your credentials.";
      setErrorMsg(apiMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Private Vault"
      headlineTop="Return to"
      headlineAccent="your vault."
      description="Unlock your private wardrobe, track releases, or curate your Snitch seller atelier."
    >
      {/* Header */}
      <div className="space-y-1 pb-1">
        <p className="font-body text-[10px] font-medium uppercase tracking-[0.2em] text-primary">
          Member Vault
        </p>
        <h2 className="font-headline text-2xl sm:text-[28px] font-normal tracking-[-0.01em] text-on-surface">
          Enter the Vault
        </h2>
        <p className="text-[13px] text-on-surface-variant">
          Present your credentials to unlock your private collection.
        </p>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="flex items-center gap-2 py-2 border-b border-error/50 text-error text-xs"
        >
          <span className="material-symbols-outlined text-[16px]">error</span>
          <span>{errorMsg}</span>
        </div>
      )}

      <form className="space-y-4" onSubmit={handleSubmit} noValidate>
        {/* Email */}
        <div className="space-y-1.5">
          <label
            htmlFor="login-email"
            className="block font-body text-[10px] font-medium uppercase tracking-[0.18em] text-on-surface-variant"
          >
            Email Address
          </label>
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-3 text-outline text-[17px]">
              mail
            </span>
            <input
              id="login-email"
              name="email"
              type="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              className="w-full bg-surface-container-low border border-outline-variant/80 focus:border-primary focus:bg-surface-container-lowest focus:outline-none rounded pl-10 pr-3 py-2.5 text-sm text-on-surface placeholder:text-outline/75 transition-colors duration-200"
            />
          </div>
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <label
            htmlFor="login-password"
            className="block font-body text-[10px] font-medium uppercase tracking-[0.18em] text-on-surface-variant"
          >
            Password
          </label>
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-3 text-outline text-[17px]">
              lock
            </span>
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              className="w-full bg-surface-container-low border border-outline-variant/80 focus:border-primary focus:bg-surface-container-lowest focus:outline-none rounded pl-10 pr-10 py-2.5 text-sm text-on-surface placeholder:text-outline/75 transition-colors duration-200"
            />
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 text-outline hover:text-primary transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">
                {showPassword ? "visibility_off" : "visibility"}
              </span>
            </button>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-2.5 mt-1 bg-primary hover:bg-primary-container disabled:opacity-60 disabled:cursor-not-allowed text-on-primary font-body text-[11px] font-medium tracking-[0.16em] uppercase rounded transition-colors duration-200 flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>{isSubmitting ? "Unlocking Vault..." : "Unlock Vault"}</span>
          <span className="material-symbols-outlined text-[15px]">
            arrow_forward
          </span>
        </button>
      </form>

      <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.16em] text-outline">
        <span className="h-px flex-1 bg-outline-variant/70" />
        <span>Or continue with</span>
        <span className="h-px flex-1 bg-outline-variant/70" />
      </div>

      <GoogleSignInButton />

      <p className="text-center text-xs text-on-surface-variant pt-1">
        New to the house?{" "}
        <Link
          to="/register"
          className="text-primary hover:text-primary-container underline underline-offset-4 font-medium transition-colors"
        >
          Request vault access
        </Link>
      </p>
    </AuthLayout>
  );
};

export default Login;

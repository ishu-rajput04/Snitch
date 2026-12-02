import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import AuthLayout from '../components/AuthLayout';
import GoogleSignInButton from '../components/GoogleSignInButton';
import { useAuth } from '../hooks/useAuth';

const Login = () => {
  const { handleLogin } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState(
    new URLSearchParams(window.location.search).get('error') ===
      'google_auth_failed'
      ? 'Google sign-in failed. Please try again.'
      : '',
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setErrorMsg('');
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.email.trim()) {
      setErrorMsg('Email address is required.');
      return;
    }
    if (!formData.password) {
      setErrorMsg('Password is required.');
      return;
    }

    try {
      setIsSubmitting(true);
      await handleLogin({
        email: formData.email.trim(),
        password: formData.password,
      });
      navigate('/');
    } catch (err) {
      const apiMessage =
        err?.response?.data?.message ||
        err?.response?.data?.errors?.[0]?.msg ||
        'Sign in failed. Please check your credentials.';
      setErrorMsg(apiMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Welcome Back"
      headlineTop="Return to"
      headlineAccent="Style."
      description="Sign in to track your orders, explore new drops, or manage your Snitch seller storefront."
    >
      {/* Header */}
      <div className="space-y-1">
        <h2 className="font-headline text-2xl font-semibold tracking-tight text-white">
          Sign In
        </h2>
        <p className="text-[13px] text-white/60">
          Enter your credentials to access your account.
        </p>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="flex items-center gap-2 py-2 border-b border-error/60 text-error text-xs"
        >
          <span className="material-symbols-outlined text-[16px]">error</span>
          <span>{errorMsg}</span>
        </div>
      )}

      <form className="space-y-5" onSubmit={handleSubmit} noValidate>
        {/* Email */}
        <div className="space-y-1">
          <label
            htmlFor="login-email"
            className="block font-headline text-[10px] font-medium uppercase tracking-[0.16em] text-white/65"
          >
            Email Address
          </label>
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-0 text-white/40 text-[17px]">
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
              className="w-full bg-transparent text-white border-0 border-b border-white/20 pl-7 pr-2 py-2 text-sm placeholder:text-white/30 focus:outline-none focus:border-[#eab308] transition-colors"
            />
          </div>
        </div>

        {/* Password */}
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label
              htmlFor="login-password"
              className="block font-headline text-[10px] font-medium uppercase tracking-[0.16em] text-white/65"
            >
              Password
            </label>
          </div>
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-0 text-white/40 text-[17px]">
              lock
            </span>
            <input
              id="login-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              required
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              className="w-full bg-transparent text-white border-0 border-b border-white/20 pl-7 pr-8 py-2 text-sm placeholder:text-white/30 focus:outline-none focus:border-[#eab308] transition-colors"
            />
            <button
              type="button"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-0 text-white/40 hover:text-[#facc15] transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">
                {showPassword ? 'visibility_off' : 'visibility'}
              </span>
            </button>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3 mt-2 bg-gradient-to-r from-[#d4a017] via-[#eab308] to-[#facc15] hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed text-[#09090b] font-headline text-xs font-bold tracking-[0.2em] uppercase rounded-full shadow-[0_6px_28px_rgba(234,179,8,0.3)] transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>{isSubmitting ? 'Signing In...' : 'Sign In'}</span>
          <span className="material-symbols-outlined text-[16px]">
            arrow_forward
          </span>
        </button>
      </form>

      <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.16em] text-white/40">
        <span className="h-px flex-1 bg-white/15" />
        <span>Or continue with</span>
        <span className="h-px flex-1 bg-white/15" />
      </div>
      <GoogleSignInButton />

      <p className="text-center text-xs text-white/55 pt-1">
        New to Snitch?{' '}
        <Link
          to="/register"
          className="text-[#facc15] hover:underline font-medium"
        >
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
};

export default Login;

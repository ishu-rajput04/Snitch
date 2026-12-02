import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import AuthLayout from '../components/AuthLayout';
import GoogleSignInButton from '../components/GoogleSignInButton';
import { useAuth } from '../hooks/useAuth';

const Register = () => {
  const { handleRegister } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullname: '',
    email: '',
    contact: '',
    password: '',
    isSeller: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setErrorMsg('');

    if (name === 'contact') {
      const digitsOnly = value.replace(/\D/g, '').slice(0, 10);
      setFormData((prev) => ({ ...prev, contact: digitsOnly }));
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const toggleSeller = () => {
    setErrorMsg('');
    setFormData((prev) => ({ ...prev, isSeller: !prev.isSeller }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.fullname.trim()) {
      setErrorMsg('Full name is required.');
      return;
    }
    if (!formData.email.trim()) {
      setErrorMsg('Email address is required.');
      return;
    }
    if (!/^[0-9]{10}$/.test(formData.contact)) {
      setErrorMsg('Contact number must be 10 digits.');
      return;
    }
    if (formData.password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    try {
      setIsSubmitting(true);
      await handleRegister({
        fullname: formData.fullname.trim(),
        email: formData.email.trim(),
        contact: formData.contact,
        password: formData.password,
        isSeller: formData.isSeller,
      });
      navigate('/');
    } catch (err) {
      const apiMessage =
        err?.response?.data?.message ||
        err?.response?.data?.errors?.[0]?.msg ||
        'Registration failed. Please try again.';
      setErrorMsg(apiMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      {/* Header */}
      <div className="space-y-1">
        <h2 className="font-headline text-2xl font-semibold tracking-tight text-white">
          Create Account
        </h2>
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

      <form className="space-y-3" onSubmit={handleSubmit} noValidate>
        {/* Full Name */}
        <div className="space-y-1">
          <label
            htmlFor="fullname"
            className="block font-headline text-[10px] font-medium uppercase tracking-[0.16em] text-white/65"
          >
            Full Name
          </label>
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-0 text-white/40 text-[17px]">
              person
            </span>
            <input
              id="fullname"
              name="fullname"
              type="text"
              required
              value={formData.fullname}
              onChange={handleChange}
              placeholder="Julian Vance"
              className="w-full bg-transparent text-white border-0 border-b border-white/20 pl-7 pr-2 py-1.5 text-sm placeholder:text-white/30 focus:outline-none focus:border-[#eab308] transition-colors"
            />
          </div>
        </div>

        {/* Email */}
        <div className="space-y-1">
          <label
            htmlFor="email"
            className="block font-headline text-[10px] font-medium uppercase tracking-[0.16em] text-white/65"
          >
            Email Address
          </label>
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-0 text-white/40 text-[17px]">
              mail
            </span>
            <input
              id="email"
              name="email"
              type="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              className="w-full bg-transparent text-white border-0 border-b border-white/20 pl-7 pr-2 py-1.5 text-sm placeholder:text-white/30 focus:outline-none focus:border-[#eab308] transition-colors"
            />
          </div>
        </div>

        {/* Contact */}
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label
              htmlFor="contact"
              className="block font-headline text-[10px] font-medium uppercase tracking-[0.16em] text-white/65"
            >
              Contact Number
            </label>
            <span className="font-headline text-[10px] tracking-wider text-white/40">
              {formData.contact.length}/10
            </span>
          </div>
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-0 text-white/40 text-[17px]">
              call
            </span>
            <input
              id="contact"
              name="contact"
              type="tel"
              inputMode="numeric"
              required
              maxLength={10}
              value={formData.contact}
              onChange={handleChange}
              placeholder="9876543210"
              className="w-full bg-transparent text-white border-0 border-b border-white/20 pl-7 pr-2 py-1.5 text-sm placeholder:text-white/30 focus:outline-none focus:border-[#eab308] transition-colors"
            />
          </div>
        </div>

        {/* Password */}
        <div className="space-y-1">
          <label
            htmlFor="password"
            className="block font-headline text-[10px] font-medium uppercase tracking-[0.16em] text-white/65"
          >
            Password
          </label>
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-0 text-white/40 text-[17px]">
              lock
            </span>
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              required
              minLength={6}
              value={formData.password}
              onChange={handleChange}
              placeholder="Minimum 6 characters"
              className="w-full bg-transparent text-white border-0 border-b border-white/20 pl-7 pr-8 py-1.5 text-sm placeholder:text-white/30 focus:outline-none focus:border-[#eab308] transition-colors"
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

        {/* Unboxed isSeller Flag Row */}
        <div
          onClick={toggleSeller}
          className={`py-2.5 border-b transition-colors cursor-pointer select-none flex items-center justify-between gap-3 ${
            formData.isSeller
              ? 'border-[#eab308]'
              : 'border-white/15 hover:border-white/35'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <span
              className={`material-symbols-outlined text-[19px] transition-colors ${
                formData.isSeller ? 'text-[#facc15]' : 'text-white/45'
              }`}
            >
              storefront
            </span>
            <div>
              <div className="text-[13px] font-medium text-white flex items-center gap-2">
                <span>Register as a Seller</span>
                {formData.isSeller && (
                  <span className="text-[9px] font-headline font-semibold uppercase tracking-[0.14em] text-[#facc15]">
                    · Active
                  </span>
                )}
              </div>
              <p className="text-[11px] text-white/50">
                Sell your clothing drops on Snitch
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={formData.isSeller}
            aria-label="Register as a Seller"
            onClick={(e) => {
              e.stopPropagation();
              toggleSeller();
            }}
            className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full p-0.5 transition-colors ${
              formData.isSeller ? 'bg-[#eab308]' : 'bg-white/20'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full transition-transform ${
                formData.isSeller
                  ? 'translate-x-4 bg-[#09090b]'
                  : 'translate-x-0 bg-white'
              }`}
            />
          </button>
        </div>
             
        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-2.5 mt-2 bg-gradient-to-r from-[#d4a017] via-[#eab308] to-[#facc15] hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed text-[#09090b] font-headline text-xs font-bold tracking-[0.2em] uppercase rounded-full shadow-[0_6px_28px_rgba(234,179,8,0.3)] transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>
            {isSubmitting
              ? 'Creating Account...'
              : formData.isSeller
                ? 'Create Seller Account'
                : 'Create Account'}
          </span>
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
        Already have an account?{' '}
        <Link
          to="/login"
          className="text-[#facc15] hover:underline font-medium"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
};

export default Register;

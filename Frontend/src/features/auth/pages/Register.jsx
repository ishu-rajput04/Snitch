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
    <AuthLayout
      eyebrow="Vault Registration"
      headlineTop="Crafted for the"
      headlineAccent="private vault."
      description="Join the Snitch vault for curated apparel releases or launch your own atelier."
    >
      {/* Header */}
      <div className="space-y-0.5">
        <p className="font-body text-[10px] font-medium uppercase tracking-[0.2em] text-primary">
          Atelier Vault
        </p>
        <h2 className="font-headline text-2xl sm:text-[26px] font-normal tracking-[-0.01em] text-on-surface">
          Claim Your Vault
        </h2>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="flex items-center gap-2 py-1.5 border-b border-error/50 text-error text-xs"
        >
          <span className="material-symbols-outlined text-[16px]">error</span>
          <span>{errorMsg}</span>
        </div>
      )}

      <form className="space-y-2.5" onSubmit={handleSubmit} noValidate>
        {/* Full Name */}
        <div className="space-y-1">
          <label
            htmlFor="fullname"
            className="block font-body text-[10px] font-medium uppercase tracking-[0.18em] text-on-surface-variant"
          >
            Full Name
          </label>
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-3 text-outline text-[16px]">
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
              className="w-full bg-surface-container-low border border-outline-variant/80 focus:border-primary focus:bg-surface-container-lowest focus:outline-none rounded pl-9 pr-3 py-2 text-sm text-on-surface placeholder:text-outline/75 transition-colors duration-200"
            />
          </div>
        </div>

        {/* Email */}
        <div className="space-y-1">
          <label
            htmlFor="email"
            className="block font-body text-[10px] font-medium uppercase tracking-[0.18em] text-on-surface-variant"
          >
            Email Address
          </label>
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-3 text-outline text-[16px]">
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
              className="w-full bg-surface-container-low border border-outline-variant/80 focus:border-primary focus:bg-surface-container-lowest focus:outline-none rounded pl-9 pr-3 py-2 text-sm text-on-surface placeholder:text-outline/75 transition-colors duration-200"
            />
          </div>
        </div>

        {/* Contact */}
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label
              htmlFor="contact"
              className="block font-body text-[10px] font-medium uppercase tracking-[0.18em] text-on-surface-variant"
            >
              Contact Number
            </label>
            <span className="font-body text-[10px] tracking-wider text-outline">
              {formData.contact.length}/10
            </span>
          </div>
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-3 text-outline text-[16px]">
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
              className="w-full bg-surface-container-low border border-outline-variant/80 focus:border-primary focus:bg-surface-container-lowest focus:outline-none rounded pl-9 pr-3 py-2 text-sm text-on-surface placeholder:text-outline/75 transition-colors duration-200"
            />
          </div>
        </div>

        {/* Password */}
        <div className="space-y-1">
          <label
            htmlFor="password"
            className="block font-body text-[10px] font-medium uppercase tracking-[0.18em] text-on-surface-variant"
          >
            Password
          </label>
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-3 text-outline text-[16px]">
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
              className="w-full bg-surface-container-low border border-outline-variant/80 focus:border-primary focus:bg-surface-container-lowest focus:outline-none rounded pl-9 pr-9 py-2 text-sm text-on-surface placeholder:text-outline/75 transition-colors duration-200"
            />
            <button
              type="button"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 text-outline hover:text-primary transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[17px]">
                {showPassword ? 'visibility_off' : 'visibility'}
              </span>
            </button>
          </div>
        </div>

        {/* isSeller Toggle Row */}
        <div
          onClick={toggleSeller}
          className={`px-3 py-2 rounded border transition-colors cursor-pointer select-none flex items-center justify-between gap-3 ${
            formData.isSeller
              ? 'bg-surface-container border-primary'
              : 'bg-surface-container-low border-outline-variant/70 hover:border-outline'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <span
              className={`material-symbols-outlined text-[18px] transition-colors ${
                formData.isSeller ? 'text-primary' : 'text-outline'
              }`}
            >
              storefront
            </span>
            <div>
              <div className="text-[12.5px] font-medium text-on-surface flex items-center gap-2">
                <span>Register as a Seller</span>
                {formData.isSeller && (
                  <span className="text-[9px] font-body font-medium uppercase tracking-[0.16em] text-primary">
                    · Active
                  </span>
                )}
              </div>
              <p className="text-[11px] text-on-surface-variant">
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
              formData.isSeller ? 'bg-primary' : 'bg-outline-variant'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-on-primary transition-transform ${
                formData.isSeller ? 'translate-x-4' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-2.5 mt-1 bg-primary hover:bg-primary-container disabled:opacity-60 disabled:cursor-not-allowed text-on-primary font-body text-[11px] font-medium tracking-[0.16em] uppercase rounded transition-colors duration-200 flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>
            {isSubmitting
              ? 'Opening Vault...'
              : formData.isSeller
                ? 'Claim Seller Vault'
                : 'Claim Vault'}
          </span>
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

      <p className="text-center text-xs text-on-surface-variant">
        Already hold a vault?{' '}
        <Link
          to="/login"
          className="text-primary hover:text-primary-container underline underline-offset-4 font-medium transition-colors"
        >
          Enter the vault
        </Link>
      </p>
    </AuthLayout>
  );
};

export default Register;

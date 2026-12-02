import heroImage from '../../../assets/register-hero.jpg';

const AuthLayout = ({
  eyebrow = 'Curated Streetwear',
  headlineTop = 'Crafted for',
  headlineAccent = 'Bold.',
  description = 'Access limited apparel drops or launch your own label inside the Snitch marketplace.',
  children,
}) => {
  return (
    <main className="relative w-screen min-h-screen lg:h-screen lg:overflow-hidden bg-[#09090b] text-on-surface font-body antialiased selection:bg-primary-container selection:text-on-primary-container">
      {/* Full-Viewport Centered Editorial Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-no-repeat"
        style={{ backgroundImage: `url('${heroImage}')` }}
        aria-hidden="true"
      />

      {/* Smooth Atmospheric Vignettes (no boxy split) */}
      <div
        className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(9,9,11,0.35)_0%,rgba(9,9,11,0.78)_65%,rgba(9,9,11,0.95)_100%)]"
        aria-hidden="true"
      />
      <div
        className="hidden lg:block absolute inset-0 bg-gradient-to-r from-[#09090b]/75 via-[#09090b]/30 to-[#09090b]/90"
        aria-hidden="true"
      />

      {/* Top Gold Hairline Highlight */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#facc15]/50 to-transparent z-20"
        aria-hidden="true"
      />

      <div className="relative z-10 w-full min-h-screen lg:h-full grid grid-cols-1 lg:grid-cols-12">
        {/* LEFT SIDE: MINIMAL EDITORIAL COPY */}
        <section className="lg:col-span-6 flex flex-col justify-between p-7 sm:p-10 lg:p-14 min-h-[220px] lg:h-full">
          {/* Brand Wordmark */}
          <div className="flex items-center gap-3">
            <span className="font-headline text-base uppercase tracking-[0.28em] text-white font-semibold">
              SNITCH
            </span>
          </div>

          {/* Editorial Copy */}
          <div className="space-y-3 my-8 lg:my-0">
            <p className="font-headline text-[10px] font-semibold uppercase tracking-[0.24em] text-[#facc15]">
              {eyebrow}
            </p>
            <h1 className="font-headline text-3xl sm:text-4xl font-semibold uppercase text-white leading-[1.12] tracking-tight">
              {headlineTop} <br />
              the <span className="text-[#facc15] italic">{headlineAccent}</span>
            </h1>
            <div className="w-8 h-px bg-[#eab308]/70" />
            <p className="text-xs sm:text-sm text-white/75 leading-relaxed max-w-xs">
              {description}
            </p>
          </div>

          <div className="hidden lg:flex items-center gap-6 text-[10px] font-headline uppercase tracking-[0.2em] text-white/45">
            <span>Streetwear Edit</span>
            <span className="text-[#eab308]/80">New Season</span>
          </div>
        </section>

        {/* RIGHT SIDE: UNBOXED LUXURY FORM */}
        <section className="lg:col-span-6 p-6 sm:p-10 lg:px-14 lg:py-8 flex flex-col justify-center lg:h-full">
          <div className="w-full max-w-[380px] mx-auto space-y-6">
            {children}
          </div>
        </section>
      </div>
    </main>
  );
};

export default AuthLayout;

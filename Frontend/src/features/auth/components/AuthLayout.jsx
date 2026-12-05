import { Link } from 'react-router';
import heroImage from '../../../assets/atelier-hero.jpg';

const AuthLayout = ({
  eyebrow = 'Curated Atelier',
  headlineTop = 'Crafted for',
  headlineAccent = 'quiet form.',
  description = 'Access curated seasonal drops or manage your label inside the Snitch atelier.',
  children,
}) => {
  return (
    <main className="min-h-screen lg:h-screen lg:overflow-hidden w-full bg-surface text-on-surface font-body antialiased flex flex-col lg:flex-row selection:bg-primary-fixed selection:text-on-background">
      {/* LEFT SIDE: FULL-BLEED EDITORIAL IMAGE WITH TEXT OVERLAY */}
      <section className="relative hidden lg:flex lg:w-[48%] h-full overflow-hidden flex-col justify-between p-10 border-r border-outline-variant/60">
        {/* Background Image */}
        <div
          className="absolute inset-0 bg-cover bg-position-[5%_top] "
          style={{ backgroundImage: `url('${heroImage}')` }}
          aria-hidden="true"
        />

        {/* Warm Editorial Atmospheric Overlay */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#1c1614]/80 via-[#1c1614]/35 to-[#1c1614]/50"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#1c1614]/5 via-transparent to-[#fcf9f4]/15"
          aria-hidden="true"
        />

        {/* Top Bar Overlay */}
        <div className="relative z-10 flex items-center justify-between">
          <Link
            to="/"
            className="font-headline text-lg font-normal uppercase tracking-[0.26em] text-[#fcf9f4] hover:text-primary-fixed transition-colors"
          >
            SNITCH
          </Link>
          <span className="font-body text-[10px] font-medium uppercase tracking-[0.22em] text-primary-fixed">
            Curated Atelier
          </span>
        </div>

        {/* Overlaid Editorial Copy */}
        <div className="relative top-28 z-10 my-auto space-y-3 max-w-sm">
          <p className="font-body text-[10px] font-medium uppercase tracking-[0.24em] text-primary-fixed">
            {eyebrow}
          </p>
          <h1 className="font-headline text-3xl xl:text-[42px] font-normal text-[#fcf9f4] leading-[1.15] tracking-[-0.015em]">
            {headlineTop}{' '}
            <span className="italic text-primary-fixed">{headlineAccent}</span>
          </h1>
          <div className="w-8 h-px bg-primary-fixed-dim/80" />
          <p className="text-xs xl:text-sm text-[#fcf9f4]/80 leading-relaxed max-w-xs">
            {description}
          </p>
        </div>

        {/* Bottom Seasonal Caption Overlay */}
        <div className="relative z-10 flex items-center justify-between pt-4 border-t border-[#fcf9f4]/20 text-[10px] font-body uppercase tracking-[0.2em] text-[#fcf9f4]/65">
          <span>Streetwear Edit</span>
          <span className="text-primary-fixed">New Season</span>
        </div>
      </section>

      {/* RIGHT SIDE: WARM SILK-BEIGE FORM */}
      <section className="flex-1 lg:w-[52%] min-h-screen lg:min-h-0 lg:h-full bg-surface flex flex-col justify-center px-6 sm:px-10 lg:px-14 py-8 lg:py-6">
        <div className="w-full max-w-[380px] mx-auto space-y-4">
          {/* Mobile / Tablet Wordmark */}
          <div className="lg:hidden flex items-center justify-between pb-3 border-b border-outline-variant/50">
            <Link
              to="/"
              className="font-headline text-base font-normal uppercase tracking-[0.26em] text-on-surface"
            >
              SNITCH
            </Link>
            <span className="font-body text-[10px] font-medium uppercase tracking-[0.2em] text-primary">
              Curated Atelier
            </span>
          </div>

          {children}
        </div>
      </section>
    </main>
  );
};

export default AuthLayout;

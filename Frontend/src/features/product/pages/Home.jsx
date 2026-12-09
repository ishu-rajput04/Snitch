import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import { useSelector } from "react-redux";
import { useProduct } from "../hooks/useProduct";
import { DUMMY_PRODUCTS } from "../../../utils/dummyProducts";
import {
  addItemToBag,
  readBag,
  readWishlist,
  writeBag,
  writeWishlist,
} from "../../../utils/bagStorage";
import atelierHero from "../../../assets/atelier-hero.jpg";
import registerHero from "../../../assets/register-hero.jpg";
import StoreProductCard from "../components/StoreProductCard";
import BagDrawer from "../components/BagDrawer";
import AccountMenu from "../../auth/components/AccountMenu";

const HERO_IMAGE_4K =
  "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=3840&q=90";

const HERO_Video_4K = "https://www.pexels.com/download/video/8580881/";

const CURATED_CATEGORIES = [
  {
    code: "01 / COLLECTION",
    title: "Ready-to-Wear",
    image: atelierHero,
  },
  {
    code: "02 / COLLECTION",
    title: "Tailoring",
    image:
      "https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?auto=format&fit=crop&w=1200&q=85",
  },
  {
    code: "03 / COLLECTION",
    title: "Outerwear",
    image:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=85",
  },
  {
    code: "04 / COLLECTION",
    title: "Silk & Cashmere",
    image: registerHero,
  },
];

const NAV_LINKS = [
  { id: "new-arrivals", label: "NEW ARRIVALS", target: "curated-garments" },
  { id: "ready-to-wear", label: "READY-TO-WEAR", target: "curated-categories" },
  { id: "accessories", label: "ACCESSORIES", target: "curated-garments" },
  { id: "lookbook", label: "LOOKBOOK", target: "atelier-manifesto" },
];

const FOOTER_LINKS = [
  "CLIENT CARE",
  "SHIPPING & RETURNS",
  "SUSTAINABILITY",
  "ATELIER LOCATIONS",
  "PRESS",
  "TERMS & CONDITIONS",
];

const Home = () => {
  const { handleGetAllProducts } = useProduct();
  const products = useSelector((state) => state.product.allProducts);

  const [isLoading, setIsLoading] = useState(true);
  const [heroSrc, setHeroSrc] = useState(HERO_Video_4K);
  const [activeNav, setActiveNav] = useState("new-arrivals");
  const [showLikedOnly, setShowLikedOnly] = useState(false);
  const [wishlistIds, setWishlistIds] = useState(() => readWishlist());
  const [bagItems, setBagItems] = useState(() => readBag());
  const [bagOpen, setBagOpen] = useState(false);
  const [checkoutNotice, setCheckoutNotice] = useState(false);

  const garmentsRowRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        await handleGetAllProducts();
      } catch {
        // Fallback sample products render cleanly when API is offline
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
    // Run once on mount to load catalog
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    writeWishlist(wishlistIds);
  }, [wishlistIds]);

  useEffect(() => {
    writeBag(bagItems);
  }, [bagItems]);

  const toggleWishlist = (productId) => {
    setWishlistIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId],
    );
  };

  const handleAddToBag = (product, size = "M", quantity = 1) => {
    setBagItems((prev) => addItemToBag(prev, product, size, quantity));
    setBagOpen(true);
  };

  const handleUpdateBagQty = (productId, size, nextQty) => {
    if (nextQty <= 0) {
      setBagItems((prev) =>
        prev.filter(
          (item) => !(item.product?._id === productId && item.size === size),
        ),
      );
      return;
    }
    setBagItems((prev) =>
      prev.map((item) =>
        item.product?._id === productId && item.size === size
          ? { ...item, quantity: nextQty }
          : item,
      ),
    );
  };

  const handleRemoveFromBag = (productId, size) => {
    setBagItems((prev) =>
      prev.filter(
        (item) => !(item.product?._id === productId && item.size === size),
      ),
    );
  };

  const bagCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);

  const catalogSource = useMemo(() => {
    const hasLiveProducts = Array.isArray(products) && products.length > 0;
    if (hasLiveProducts) return products;
    if (!isLoading) return DUMMY_PRODUCTS;
    return [];
  }, [products, isLoading]);

  const displayedProducts = useMemo(() => {
    if (!showLikedOnly) return catalogSource;
    return catalogSource.filter((item) => wishlistIds.includes(item._id));
  }, [catalogSource, showLikedOnly, wishlistIds]);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const scrollGarments = (direction) => {
    if (!garmentsRowRef.current) return;
    garmentsRowRef.current.scrollBy({
      left: direction * 360,
      behavior: "smooth",
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body antialiased selection:bg-primary-fixed selection:text-on-surface">
      {/* SNITCH // Atelier Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-outline-variant/40 bg-surface-container-lowest/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-8 h-16">
          {/* Left Wordmark */}
          <Link
            to="/"
            className="flex items-baseline gap-1.5 text-on-surface hover:text-primary transition-colors"
          >
            <span className="font-body text-base sm:text-lg font-bold tracking-[0.14em] uppercase">
              SNITCH
            </span>
            <span className="font-headline italic text-base sm:text-lg font-normal text-on-surface-variant">
              // Atelier
            </span>
          </Link>

          {/* Center Nav Links */}
          <nav className="hidden md:flex items-center gap-7">
            {NAV_LINKS.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveNav(item.id);
                    scrollToSection(item.target);
                  }}
                  className={`py-1 font-body text-[10px] font-medium uppercase tracking-[0.2em] transition-colors border-b cursor-pointer ${
                    isActive
                      ? "border-on-surface text-on-surface"
                      : "border-transparent text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Utility Icons: Like, Bag, Account */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={() => {
                setShowLikedOnly((prev) => !prev);
                scrollToSection("curated-garments");
              }}
              aria-label={
                showLikedOnly ? "Show all garments" : "Show liked garments"
              }
              title={showLikedOnly ? "Show all garments" : "Liked pieces"}
              className={`relative flex h-9 w-9 items-center justify-center rounded-full transition-colors cursor-pointer ${
                showLikedOnly
                  ? "bg-primary-fixed text-primary"
                  : "text-on-surface hover:bg-surface-container-low hover:text-primary"
              }`}
            >
              <span
                className="material-symbols-outlined text-[20px]"
                style={
                  showLikedOnly
                    ? {
                        fontVariationSettings:
                          "'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24",
                      }
                    : undefined
                }
              >
                favorite
              </span>
              {wishlistIds.length > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 font-body text-[9px] font-semibold text-on-primary">
                  {wishlistIds.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setBagOpen(true)}
              aria-label="Open shopping bag"
              className="relative flex h-9 w-9 items-center justify-center rounded-full text-on-surface hover:bg-surface-container-low hover:text-primary transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">
                shopping_bag
              </span>
              {bagCount > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-400 px-1 font-body text-[9px] font-bold text-on-surface">
                  {bagCount}
                </span>
              )}
            </button>

            <AccountMenu />
          </div>
        </div>
      </header>

      {/* Full-Bleed Centered Stitch Editorial Hero */}
      <section className="relative flex min-h-[520px] sm:min-h-[600px] items-center justify-center overflow-hidden bg-[#1c1614]">
        {/* <img
          src={heroSrc}
          onError={() => setHeroSrc(atelierHero)}
          alt="SNITCH Atelier luxury clothing collection"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-75"
        /> */}
        <video
          src={heroSrc}
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 h-full w-full object-cover object-center opacity-75"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#1c1614]/45 via-[#1c1614]/40 to-[#1c1614]/55"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto max-w-2xl px-6 py-16 text-center space-y-5">
          <span className="inline-block bg-surface/90 backdrop-blur-sm px-3.5 py-1 font-body text-[9px] font-medium uppercase tracking-[0.24em] text-on-surface">
            Autumn / Winter Collection
          </span>

          <h1 className="font-headline text-4xl sm:text-5xl lg:text-[54px] font-normal text-[#fcf9f4] leading-[1.1] tracking-[-0.015em]">
            Artisanal Luxury, Redefined
          </h1>

          <p className="mx-auto max-w-md font-body text-xs sm:text-sm leading-relaxed text-[#fcf9f4]/90">
            Modern silhouettes crafted in small batches, combining traditional
            European tailoring with contemporary minimalist ease.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => scrollToSection("curated-garments")}
              className="bg-on-surface hover:bg-primary text-surface px-6 py-3 font-body text-[11px] font-medium tracking-[0.08em] transition-colors cursor-pointer"
            >
              Explore Autumn Collection
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("curated-categories")}
              className="bg-surface/95 hover:bg-surface text-on-surface px-6 py-3 font-body text-[11px] font-medium tracking-[0.08em] transition-colors cursor-pointer"
            >
              View Lookbook
            </button>
          </div>
        </div>
      </section>

      {/* Section 1: Curated Categories */}
      <section
        id="curated-categories"
        className="mx-auto w-full max-w-7xl px-4 sm:px-8 py-14 sm:py-16"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div className="space-y-1">
            <p className="font-body text-[9px] font-medium uppercase tracking-[0.24em] text-on-surface-variant">
              Atelier Taxonomy
            </p>
            <h2 className="font-headline text-2xl sm:text-3xl font-normal text-on-surface">
              Curated Categories
            </h2>
          </div>

          <button
            type="button"
            onClick={() => scrollToSection("curated-garments")}
            className="inline-flex items-center gap-1 font-body text-[11px] font-medium text-on-surface hover:text-primary transition-colors cursor-pointer w-fit"
          >
            <span>Browse All Collections</span>
            <span className="material-symbols-outlined text-[14px]">
              chevron_right
            </span>
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {CURATED_CATEGORIES.map((cat) => (
            <button
              key={cat.title}
              type="button"
              onClick={() => scrollToSection("curated-garments")}
              className="group relative aspect-[3/4] overflow-hidden bg-surface-container-low text-left cursor-pointer"
            >
              <img
                src={cat.image}
                alt={cat.title}
                loading="lazy"
                className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#1c1614]/80 via-[#1c1614]/20 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute inset-x-4 bottom-4 space-y-0.5">
                <p className="font-body text-[9px] font-medium uppercase tracking-[0.2em] text-amber-200/90">
                  {cat.code}
                </p>
                <p className="font-headline text-lg sm:text-xl font-normal text-[#fcf9f4]">
                  {cat.title}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Section 2: Curated Garments (All Products) */}
      <section
        id="curated-garments"
        className="mx-auto w-full max-w-7xl px-4 sm:px-8 pb-16 sm:pb-20"
      >
        <div className="flex items-end justify-between gap-4 mb-8">
          <div className="space-y-1">
            <p className="font-body text-[9px] font-medium uppercase tracking-[0.24em] text-on-surface-variant">
              Exquisite Craft
            </p>
            <div className="flex items-baseline gap-3">
              <h2 className="font-headline text-2xl sm:text-3xl font-normal text-on-surface">
                {showLikedOnly ? "Liked Garments" : "Curated Garments"}
              </h2>
              {showLikedOnly && (
                <button
                  type="button"
                  onClick={() => setShowLikedOnly(false)}
                  className="font-body text-[10px] font-medium uppercase tracking-[0.16em] text-primary hover:underline cursor-pointer"
                >
                  Show All
                </button>
              )}
            </div>
          </div>

          {/* Prev / Next Arrows */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollGarments(-1)}
              aria-label="Scroll garments left"
              className="flex h-8 w-8 items-center justify-center border border-outline-variant bg-surface-container-lowest text-on-surface hover:border-on-surface transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">
                chevron_left
              </span>
            </button>
            <button
              type="button"
              onClick={() => scrollGarments(1)}
              aria-label="Scroll garments right"
              className="flex h-8 w-8 items-center justify-center border border-outline-variant bg-surface-container-lowest text-on-surface hover:border-on-surface transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">
                chevron_right
              </span>
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="animate-pulse bg-surface-container-lowest border border-outline-variant/40 p-4 space-y-4"
              >
                <div className="aspect-[4/5] w-full bg-surface-container-high" />
                <div className="h-4 w-2/3 bg-surface-container-high" />
                <div className="h-10 w-full bg-surface-container" />
              </div>
            ))}
          </div>
        ) : displayedProducts.length === 0 ? (
          <div className="border border-outline-variant/50 bg-surface-container-lowest py-16 px-6 text-center space-y-3">
            <p className="font-headline text-2xl text-on-surface">
              {showLikedOnly
                ? "No liked garments yet"
                : "No garments available right now"}
            </p>
            {showLikedOnly && (
              <button
                type="button"
                onClick={() => setShowLikedOnly(false)}
                className="bg-on-surface hover:bg-primary text-surface px-6 py-2.5 font-body text-[11px] uppercase tracking-[0.18em] transition-colors cursor-pointer"
              >
                Browse All Garments
              </button>
            )}
          </div>
        ) : (
          <div
            ref={garmentsRowRef}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {displayedProducts.map((product, index) => (
              <StoreProductCard
                key={product._id || index}
                product={product}
                index={index}
                isWishlisted={wishlistIds.includes(product._id)}
                onToggleWishlist={toggleWishlist}
                onAddToBag={handleAddToBag}
              />
            ))}
          </div>
        )}
      </section>

      {/* Section 3: The Atelier Manifesto */}
      <section
        id="atelier-manifesto"
        className="border-t border-outline-variant/40 bg-surface-container-low/70 px-6 py-20 sm:py-24"
      >
        <div className="mx-auto max-w-2xl text-center space-y-6">
          <p className="font-body text-[9px] font-medium uppercase tracking-[0.26em] text-on-surface-variant">
            The Atelier Manifesto
          </p>
          <blockquote className="font-headline text-xl sm:text-2xl lg:text-[28px] font-normal leading-relaxed text-on-surface">
            &ldquo;Crafted with uncompromising precision in limited atelier
            batches, each garment reflects an uncompromising dedication to rare
            materials and timeless sartorial architecture.&rdquo;
          </blockquote>
          <div className="flex items-center justify-center gap-3 pt-2">
            <span className="h-px w-8 bg-outline-variant" />
            <span className="font-body text-[9px] font-medium uppercase tracking-[0.24em] text-on-surface-variant">
              SNITCH // ATELIER HOUSE STANDARDS
            </span>
            <span className="h-px w-8 bg-outline-variant" />
          </div>
        </div>
      </section>

      {/* Minimal Stitch Footer */}
      <footer className="border-t border-outline-variant/50 bg-surface-container-lowest px-4 sm:px-8 py-8">
        <div className="mx-auto flex max-w-7xl flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-baseline gap-1.5">
              <span className="font-body text-sm font-bold tracking-[0.14em] uppercase text-on-surface">
                SNITCH
              </span>
              <span className="font-headline italic text-sm text-on-surface-variant">
                // Atelier
              </span>
            </div>
            <p className="font-body text-[10px] text-on-surface-variant/80">
              © {new Date().getFullYear()} Atelier Luxury Fashion. All rights
              reserved.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {FOOTER_LINKS.map((label) => (
              <a
                key={label}
                href="#curated-garments"
                className="font-body text-[9px] font-medium uppercase tracking-[0.2em] text-on-surface-variant hover:text-on-surface transition-colors"
              >
                {label}
              </a>
            ))}
          </div>
        </div>
      </footer>

      <BagDrawer
        isOpen={bagOpen}
        items={bagItems}
        onClose={() => setBagOpen(false)}
        onUpdateQuantity={handleUpdateBagQty}
        onRemoveItem={handleRemoveFromBag}
        onCheckout={() => {
          setBagOpen(false);
          setCheckoutNotice(true);
        }}
      />

      {checkoutNotice && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c1614]/60 backdrop-blur-sm p-4"
          onClick={() => setCheckoutNotice(false)}
        >
          <div
            className="w-full max-w-sm bg-surface border border-outline-variant p-6 space-y-4 text-center shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="material-symbols-outlined text-3xl text-primary">
              check_circle
            </span>
            <h3 className="font-headline text-2xl text-on-surface">
              Bag Reserved
            </h3>
            <p className="font-body text-xs text-on-surface-variant">
              Your selected pieces are saved in your shopping bag.
            </p>
            <button
              type="button"
              onClick={() => setCheckoutNotice(false)}
              className="w-full bg-on-surface hover:bg-primary text-surface py-2.5 font-body text-[11px] uppercase tracking-[0.18em] transition-colors cursor-pointer"
            >
              Continue
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;

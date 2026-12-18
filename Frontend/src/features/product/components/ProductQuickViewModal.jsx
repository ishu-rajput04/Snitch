import { useEffect, useState } from "react";
import { Link } from "react-router";
import { formatProductPrice } from "../../../utils/formatPrice";
import { getProductImages } from "../../../utils/getProductImages";

const SIZES = ["S", "M", "L", "XL"];

const ProductQuickViewModal = ({
  product,
  isWishlisted,
  onToggleWishlist,
  onAddToBag,
  onClose,
}) => {
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState("M");

  useEffect(() => {
    if (!product) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const images = getProductImages(product);
  const activeImage = images[activeImageIdx] || images[0];
  const formattedPrice = formatProductPrice(product.price);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c1614]/65 backdrop-blur-sm p-4 sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-surface border border-outline-variant shadow-2xl grid grid-cols-1 md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-surface/90 border border-outline-variant/70 text-on-surface hover:border-primary hover:text-primary transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">close</span>
        </button>

        {/* Left: Editorial Gallery */}
        <div className="md:col-span-6 bg-surface-container-low flex flex-col">
          <div className="relative aspect-[3/4] w-full overflow-hidden bg-surface-container">
            {activeImage?.url ? (
              <img
                src={activeImage.url}
                alt={activeImage.alt || product.title}
                className="h-full w-full object-cover object-center"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-outline/50">
                <span className="material-symbols-outlined text-4xl">checkroom</span>
                <span className="font-body text-[10px] uppercase tracking-[0.2em]">
                  No preview available
                </span>
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-2 p-3 border-t border-outline-variant/40 overflow-x-auto">
              {images.map((img, idx) => (
                <button
                  key={img.url || idx}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`relative h-16 w-12 shrink-0 overflow-hidden border transition-all cursor-pointer ${
                    idx === activeImageIdx
                      ? "border-primary ring-1 ring-primary"
                      : "border-outline-variant/60 opacity-70 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img.url}
                    alt={img.alt || `Thumbnail ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Garment Specification */}
        <div className="md:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className="space-y-2 pr-8">
              <p className="font-body text-[10px] font-medium uppercase tracking-[0.24em] text-primary">
                Snitch Atelier Collection
              </p>
              <h2
                id="quick-view-title"
                className="font-headline text-2xl sm:text-3xl font-normal text-on-surface leading-tight"
              >
                {product.title}
              </h2>
              <p className="font-headline text-xl text-on-surface pt-1">
                {formattedPrice}
              </p>
            </div>

            <div className="h-px w-full bg-outline-variant/50" />

            <p className="font-body text-sm leading-relaxed text-on-surface-variant">
              {product.description ||
                "Tailored with considered proportions and refined textures for effortless seasonal layering."}
            </p>

            {/* Size Guide Preview */}
            <div className="space-y-2.5 pt-1">
              <div className="flex items-center justify-between">
                <span className="font-body text-[10px] font-medium uppercase tracking-[0.2em] text-on-surface-variant">
                  Select Size
                </span>
                <span className="font-body text-[11px] text-on-surface-variant/75">
                  Relaxed Atelier Fit
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {SIZES.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`py-2.5 border font-body text-xs font-medium tracking-[0.12em] transition-colors cursor-pointer ${
                      selectedSize === size
                        ? "bg-on-surface text-surface border-on-surface"
                        : "bg-transparent text-on-surface border-outline-variant hover:border-on-surface"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Actions & Atelier Promise */}
          <div className="space-y-4 pt-4 border-t border-outline-variant/50">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {onAddToBag && (
                <button
                  type="button"
                  onClick={() => {
                    onAddToBag(product, selectedSize, 1);
                    onClose();
                  }}
                  className="flex-1 flex items-center justify-center gap-2 py-3.5 px-5 bg-on-surface hover:bg-primary text-surface font-body text-[11px] font-medium uppercase tracking-[0.18em] transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    shopping_bag
                  </span>
                  <span>Add to Bag ({selectedSize})</span>
                </button>
              )}

              <Link
                to={`/products/${product._id}`}
                state={{ product }}
                onClick={onClose}
                className="flex items-center justify-center gap-2 py-3.5 px-5 border border-outline-variant hover:border-on-surface text-on-surface font-body text-[11px] font-medium uppercase tracking-[0.18em] transition-colors"
              >
                <span>View Details</span>
              </Link>

              <button
                type="button"
                onClick={() => onToggleWishlist(product._id)}
                aria-label={isWishlisted ? "Remove from wishlist" : "Save to wishlist"}
                className={`flex h-[46px] w-[46px] shrink-0 items-center justify-center border transition-colors cursor-pointer ${
                  isWishlisted
                    ? "bg-primary text-on-primary border-primary"
                    : "border-outline-variant text-on-surface hover:border-primary hover:text-primary"
                }`}
              >
                <span
                  className="material-symbols-outlined text-[18px]"
                  style={
                    isWishlisted
                      ? { fontVariationSettings: "'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24" }
                      : undefined
                  }
                >
                  favorite
                </span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-[11px] text-on-surface-variant/85">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px] text-primary">
                  local_shipping
                </span>
                <span>Complimentary Atelier Delivery</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px] text-primary">
                  verified
                </span>
                <span>Curated Small-Batch Quality</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductQuickViewModal;

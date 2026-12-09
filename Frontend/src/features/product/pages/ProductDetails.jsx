import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { useSelector } from "react-redux";
import { useProduct } from "../hooks/useProduct";
import { DUMMY_PRODUCTS } from "../../../utils/dummyProducts";
import { formatProductPrice } from "../../../utils/formatPrice";
import {
  addItemToBag,
  readBag,
  readWishlist,
  writeBag,
  writeWishlist,
} from "../../../utils/bagStorage";
import BagDrawer from "../components/BagDrawer";
import AccountMenu from "../../auth/components/AccountMenu";

const SIZES = ["XS", "S", "M", "L", "XL"];

const DETAIL_TABS = [
  {
    id: "fit",
    label: "Fit & Sizing",
    content:
      "Relaxed architectural cut designed for clean layering. Take your regular size for a draped fit, or size down for a closer profile.",
  },
  {
    id: "care",
    label: "Fabric & Care",
    content:
      "Gentle cold machine wash or dry clean recommended. Steam on low heat inside out to preserve weave and finish.",
  },
  {
    id: "shipping",
    label: "Delivery & Returns",
    content:
      "Complimentary express dispatch within 24 hours. 14-day hassle-free exchange or return on unworn pieces with original tags.",
  },
];

const ProductDetails = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { handleGetAllProducts } = useProduct();

  const allProducts = useSelector((state) => state.product.allProducts);

  const [isLoading, setIsLoading] = useState(
    () => !location.state?.product && allProducts.length === 0
  );
  const [selectedSize, setSelectedSize] = useState("M");
  const [quantity, setQuantity] = useState(1);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [activeTab, setActiveTab] = useState("fit");
  const [bagAddedToast, setBagAddedToast] = useState(false);
  const [buyNowOpen, setBuyNowOpen] = useState(false);
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);

  const [wishlistIds, setWishlistIds] = useState(() => readWishlist());
  const [bagItems, setBagItems] = useState(() => readBag());

  useEffect(() => {
    writeWishlist(wishlistIds);
  }, [wishlistIds]);

  useEffect(() => {
    writeBag(bagItems);
  }, [bagItems]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [id]);

  useEffect(() => {
    if (allProducts.length > 0) return;
    let mounted = true;
    (async () => {
      try {
        await handleGetAllProducts();
      } catch {
        // Fallback sample products handle offline preview
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
    // Fetch catalog on direct URL load if store is empty
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allProducts.length]);

  const product = useMemo(() => {
    const fromLive = allProducts.find((item) => item._id === id);
    if (fromLive) return fromLive;
    if (location.state?.product?._id === id) return location.state.product;
    const fromSample = DUMMY_PRODUCTS.find((item) => item._id === id);
    if (fromSample) return fromSample;
    return location.state?.product || null;
  }, [allProducts, id, location.state]);

  const isWishlisted = product ? wishlistIds.includes(product._id) : false;
  const bagCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);

  const toggleWishlist = (productId) => {
    setWishlistIds((prev) =>
      prev.includes(productId)
        ? prev.filter((item) => item !== productId)
        : [...prev, productId]
    );
  };

  const handleAddToBag = () => {
    if (!product) return;
    setBagItems((prev) => addItemToBag(prev, product, selectedSize, quantity));
    setBagAddedToast(true);
    setTimeout(() => setBagAddedToast(false), 2600);
  };

  const handleBuyNow = () => {
    if (!product) return;
    setOrderConfirmed(false);
    setBuyNowOpen(true);
  };

  const handleConfirmExpressOrder = () => {
    setBagItems((prev) => addItemToBag(prev, product, selectedSize, quantity));
    setOrderConfirmed(true);
  };

  const handleUpdateBagQty = (productId, size, nextQty) => {
    if (nextQty <= 0) {
      setBagItems((prev) =>
        prev.filter(
          (item) => !(item.product?._id === productId && item.size === size)
        )
      );
      return;
    }
    setBagItems((prev) =>
      prev.map((item) =>
        item.product?._id === productId && item.size === size
          ? { ...item, quantity: nextQty }
          : item
      )
    );
  };

  const handleRemoveFromBag = (productId, size) => {
    setBagItems((prev) =>
      prev.filter(
        (item) => !(item.product?._id === productId && item.size === size)
      )
    );
  };

  const images = product?.images || [];
  const safeImageIdx = activeImageIdx < images.length ? activeImageIdx : 0;
  const activeImage = images[safeImageIdx];
  const unitAmount = Number(product?.price?.amount || 0);
  const currency = product?.price?.currency || "INR";

  return (
    <div className="min-h-screen bg-surface-container-low/50 text-on-surface font-body antialiased selection:bg-primary-fixed selection:text-on-surface">
      {/* Minimal Floating Product-Sheet Header */}
      <header className="sticky top-0 z-40 border-b border-outline-variant/40 bg-surface/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-8 h-14">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="inline-flex items-center gap-1.5 font-body text-[11px] font-medium uppercase tracking-[0.18em] text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">
              west
            </span>
            <span>Collection</span>
          </button>

          <Link
            to="/"
            className="font-headline text-lg uppercase tracking-[0.28em] text-on-surface"
          >
            SNITCH
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setBagOpen(true)}
              aria-label="Open shopping bag"
              className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-lowest border border-outline-variant/70 px-3.5 py-1.5 font-body text-[11px] font-medium text-on-surface hover:border-primary hover:text-primary transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">
                shopping_bag
              </span>
              <span>Bag ({bagCount})</span>
            </button>
            <AccountMenu />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-8 py-8 sm:py-12">
        {isLoading && !product ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-pulse">
            <div className="lg:col-span-7 aspect-[4/5] bg-surface-container-high" />
            <div className="lg:col-span-5 bg-surface-container-lowest p-8 space-y-5 border border-outline-variant/50">
              <div className="h-8 w-3/4 bg-surface-container-high" />
              <div className="h-6 w-28 bg-surface-container-high" />
              <div className="h-24 w-full bg-surface-container" />
              <div className="h-12 w-full bg-surface-container-high" />
            </div>
          </div>
        ) : !product ? (
          <div className="bg-surface-container-lowest border border-outline-variant/60 py-20 px-6 text-center space-y-4">
            <span className="material-symbols-outlined text-4xl text-outline/60">
              checkroom
            </span>
            <h1 className="font-headline text-3xl text-on-surface">
              Piece Not Found
            </h1>
            <button
              type="button"
              onClick={() => navigate("/")}
              className="bg-on-surface hover:bg-primary text-surface px-6 py-3 font-body text-[11px] uppercase tracking-[0.2em] transition-colors cursor-pointer"
            >
              Back to Collection
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left: Compact Lookbook Gallery */}
            <div className="lg:col-span-5 space-y-3">
              <div className="relative mx-auto max-w-sm lg:max-w-none aspect-[4/5] max-h-[460px] w-full overflow-hidden bg-surface-container-lowest border border-outline-variant/50">
                {activeImage?.url ? (
                  <img
                    src={activeImage.url}
                    alt={activeImage.alt || product.title}
                    className="h-full w-full object-cover object-center"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-outline/50">
                    <span className="material-symbols-outlined text-5xl">
                      checkroom
                    </span>
                  </div>
                )}

                {images.length > 0 && (
                  <span className="absolute bottom-4 right-4 bg-surface/90 backdrop-blur-sm border border-outline-variant/50 px-2.5 py-1 font-body text-[10px] tracking-[0.18em] text-on-surface">
                    0{safeImageIdx + 1} / 0{images.length}
                  </span>
                )}
              </div>

              {images.length > 1 && (
                <div className="grid grid-cols-5 gap-3">
                  {images.map((img, idx) => (
                    <button
                      key={img._id || img.url || idx}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      className={`aspect-[3/4] overflow-hidden border transition-all cursor-pointer ${
                        idx === safeImageIdx
                          ? "border-primary ring-1 ring-primary"
                          : "border-outline-variant/60 opacity-70 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={img.url}
                        alt={img.alt || `${product.title} view ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Dedicated Atelier Purchase Sheet */}
            <div className="lg:col-span-7 lg:sticky lg:top-20 bg-surface-container-lowest border border-outline-variant/60 p-6 sm:p-8 space-y-6">
              {/* Header & Wishlist */}
              <div className="space-y-2 pb-5 border-b border-outline-variant/40">
                <div className="flex items-center justify-between">
                  <span className="font-body text-[10px] font-medium uppercase tracking-[0.22em] text-primary">
                    Atelier Garment Sheet
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product._id)}
                    aria-label={isWishlisted ? "Saved" : "Save piece"}
                    className={`flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                      isWishlisted
                        ? "bg-primary text-on-primary border-primary"
                        : "border-outline-variant/70 text-on-surface-variant hover:border-primary hover:text-primary"
                    }`}
                  >
                    <span
                      className="material-symbols-outlined text-[16px]"
                      style={
                        isWishlisted
                          ? {
                              fontVariationSettings:
                                "'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24",
                            }
                          : undefined
                      }
                    >
                      favorite
                    </span>
                  </button>
                </div>

                <h1 className="font-headline text-3xl font-normal text-on-surface leading-tight">
                  {product.title}
                </h1>

                <div className="flex items-baseline justify-between pt-1">
                  <span className="font-headline text-2xl text-on-surface">
                    {formatProductPrice(product.price)}
                  </span>
                  <span className="font-body text-[11px] text-on-surface-variant">
                    Incl. of all taxes
                  </span>
                </div>
              </div>

              {/* Description */}
              <p className="font-body text-sm leading-relaxed text-on-surface-variant">
                {product.description ||
                  "Tailored in limited quantities for effortless structure and breathability."}
              </p>

              {/* Size Pills & Quantity */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-body uppercase tracking-[0.2em] text-on-surface-variant">
                      Select Size
                    </span>
                    <span className="font-body font-medium text-on-surface">
                      {selectedSize}
                    </span>
                  </div>
                  <div className="grid grid-cols-5 gap-2">
                    {SIZES.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`py-2.5 rounded-full border font-body text-xs font-medium transition-colors cursor-pointer ${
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

                <div className="flex items-center justify-between pt-1">
                  <span className="font-body text-[11px] uppercase tracking-[0.2em] text-on-surface-variant">
                    Quantity
                  </span>
                  <div className="inline-flex items-center rounded-full border border-outline-variant px-1">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="h-8 w-8 font-body text-sm text-on-surface hover:text-primary cursor-pointer"
                    >
                      -
                    </button>
                    <span className="w-8 text-center font-body text-xs font-medium text-on-surface">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => q + 1)}
                      aria-label="Increase quantity"
                      className="h-8 w-8 font-body text-sm text-on-surface hover:text-primary cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* Add to Bag & Buy Now Buttons */}
              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary-container text-on-primary py-3.5 px-5 font-body text-[11px] font-medium uppercase tracking-[0.2em] transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[17px]">
                    bolt
                  </span>
                  <span>
                    Buy Now ·{" "}
                    {formatProductPrice({
                      amount: unitAmount * quantity,
                      currency,
                    })}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleAddToBag}
                  className="w-full flex items-center justify-center gap-2 border border-on-surface bg-transparent hover:bg-on-surface hover:text-surface text-on-surface py-3.5 px-5 font-body text-[11px] font-medium uppercase tracking-[0.2em] transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[17px]">
                    shopping_bag
                  </span>
                  <span>Add to Bag</span>
                </button>

                {bagAddedToast && (
                  <div className="flex items-center justify-between bg-primary-fixed/45 border border-primary/40 px-3.5 py-2.5 text-xs text-on-surface">
                    <span>
                      Added {quantity} × ({selectedSize}) to bag.
                    </span>
                    <button
                      type="button"
                      onClick={() => setBagOpen(true)}
                      className="font-body text-[10px] font-medium uppercase tracking-[0.16em] text-primary hover:underline cursor-pointer"
                    >
                      View Bag
                    </button>
                  </div>
                )}
              </div>

              {/* Compact Tabbed Garment Notes */}
              <div className="pt-4 border-t border-outline-variant/40 space-y-3">
                <div className="flex gap-4 border-b border-outline-variant/40">
                  {DETAIL_TABS.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`pb-2 font-body text-[10px] font-medium uppercase tracking-[0.16em] border-b-2 transition-colors cursor-pointer ${
                        activeTab === tab.id
                          ? "border-primary text-on-surface"
                          : "border-transparent text-on-surface-variant hover:text-on-surface"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                <p className="font-body text-xs leading-relaxed text-on-surface-variant">
                  {DETAIL_TABS.find((t) => t.id === activeTab)?.content}
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Buy Now Express Checkout Modal */}
      {buyNowOpen && product && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c1614]/65 backdrop-blur-sm p-4"
          onClick={() => setBuyNowOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Express Checkout"
        >
          <div
            className="w-full max-w-md bg-surface border border-outline-variant p-6 sm:p-7 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="font-body text-[10px] font-medium uppercase tracking-[0.22em] text-primary">
                  Express Checkout
                </p>
                <h3 className="font-headline text-2xl text-on-surface mt-0.5">
                  {orderConfirmed ? "Order Confirmed" : "Order Summary"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setBuyNowOpen(false)}
                aria-label="Close checkout"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-outline-variant text-on-surface hover:border-primary hover:text-primary cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">
                  close
                </span>
              </button>
            </div>

            {orderConfirmed ? (
              <div className="space-y-4 py-3 text-center">
                <span className="material-symbols-outlined text-4xl text-primary">
                  check_circle
                </span>
                <p className="font-body text-sm text-on-surface">
                  Reserved{" "}
                  <span className="font-medium">
                    {quantity} × {product.title}
                  </span>{" "}
                  (Size {selectedSize}).
                </p>
                <button
                  type="button"
                  onClick={() => setBuyNowOpen(false)}
                  className="w-full bg-on-surface hover:bg-primary text-surface py-3 font-body text-[11px] uppercase tracking-[0.18em] transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <>
                <div className="flex gap-4 border-y border-outline-variant/50 py-4">
                  <div className="h-20 w-16 shrink-0 overflow-hidden bg-surface-container-low border border-outline-variant/50">
                    {activeImage?.url && (
                      <img
                        src={activeImage.url}
                        alt={product.title}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1 space-y-1">
                    <p className="font-headline text-lg text-on-surface">
                      {product.title}
                    </p>
                    <p className="font-body text-xs text-on-surface-variant">
                      Size {selectedSize} · Qty {quantity}
                    </p>
                    <p className="font-body text-sm font-medium text-on-surface">
                      {formatProductPrice({
                        amount: unitAmount * quantity,
                        currency,
                      })}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleConfirmExpressOrder}
                  className="w-full bg-primary hover:bg-primary-container text-on-primary py-3.5 font-body text-[11px] font-medium uppercase tracking-[0.2em] transition-colors cursor-pointer"
                >
                  Place Express Order
                </button>
              </>
            )}
          </div>
        </div>
      )}

      <BagDrawer
        isOpen={bagOpen}
        items={bagItems}
        onClose={() => setBagOpen(false)}
        onUpdateQuantity={handleUpdateBagQty}
        onRemoveItem={handleRemoveFromBag}
        onCheckout={() => {
          setBagOpen(false);
          setOrderConfirmed(true);
          setBuyNowOpen(true);
        }}
      />
    </div>
  );
};

export default ProductDetails;

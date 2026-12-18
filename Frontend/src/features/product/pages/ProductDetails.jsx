import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { useProduct } from "../hooks/useProduct";
import { DUMMY_PRODUCTS } from "../../../utils/dummyProducts";
import { formatProductPrice } from "../../../utils/formatPrice";
import { getProductImages } from "../../../utils/getProductImages";
import {
  addItemToBag,
  readBag,
  readWishlist,
  writeBag,
  writeWishlist,
} from "../../../utils/bagStorage";
import BagDrawer from "../components/BagDrawer";
import AccountMenu from "../../auth/components/AccountMenu";

const COLOR_SWATCHES = {
  Charcoal: "bg-[#1c1c19]",
  Espresso: "bg-[#4a3728]",
  Camel: "bg-[#c89d66]",
};

const SIZE_GUIDE = [
  { size: "XS", chest: '36"', length: '26.5"', shoulder: '17"' },
  { size: "S", chest: '38"', length: '27.5"', shoulder: '17.5"' },
  { size: "M", chest: '40"', length: '28.5"', shoulder: '18.2"' },
  { size: "L", chest: '42"', length: '29.5"', shoulder: '19"' },
  { size: "XL", chest: '44"', length: '30.5"', shoulder: '19.8"' },
];

const getAttributeEntries = (attributes = {}) =>
  Object.entries(
    attributes instanceof Map ? Object.fromEntries(attributes) : attributes || {}
  );

const getVariantSize = (variant) => {
  const entry = getAttributeEntries(variant?.attributes).find(
    ([key]) => key.trim().toLowerCase() === "size"
  );
  return entry ? entry[1].trim() : null;
};

const formatVariantLabel = (variant, index) => {
  const entries = getAttributeEntries(variant?.attributes);
  if (entries.length === 0) {
    return `Variant ${String(index + 1).padStart(2, "0")}`;
  }
  return entries.map(([key, value]) => `${key}: ${value}`).join(" · ");
};

const ProductDetails = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  
  const { handleGetPdtDetail } = useProduct();

  const [product, setProduct] = useState(() => location.state?.product || null);
  const [loading, setLoading] = useState(() => !location.state?.product);
  const [selectedVariantIndex, setSelectedVariantIndex] = useState(null);
  const [selectedColor, setSelectedColor] = useState("Charcoal");
  const [selectedSize, setSelectedSize] = useState("M");
  const [quantity, setQuantity] = useState(1);
  const [addedToBag, setAddedToBag] = useState(false);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [buyNowOpen, setBuyNowOpen] = useState(false);
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const [bagItems, setBagItems] = useState(() => readBag());
  const [wishlistIds, setWishlistIds] = useState(() => readWishlist());

  const bagCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    writeBag(bagItems);
  }, [bagItems]);

  useEffect(() => {
    writeWishlist(wishlistIds);
  }, [wishlistIds]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setSelectedVariantIndex(null);
    setActiveImageIndex(0);
    setQuantity(1);
  }, [id]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await handleGetPdtDetail(id);
        if (mounted && data) {
          setProduct(data);
        }
      } catch {
        const sampleMatch =
          DUMMY_PRODUCTS.find((item) => item._id === id) ||
          location.state?.product ||
          null;
        if (mounted && sampleMatch) {
          setProduct(sampleMatch);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [id, handleGetPdtDetail, location.state]);

  useEffect(() => {
    if (!product) return;
    const list = Array.isArray(product.variants) ? product.variants : [];
    const sized = list.filter((v) => Boolean(getVariantSize(v)));
    if (sized.length === 0) return;

    const currentAvailable = sized.some(
      (v) =>
        getVariantSize(v).toLowerCase() === selectedSize.toLowerCase() &&
        (Number(v.stock) || 0) > 0
    );
    if (!currentAvailable) {
      const firstInStock = sized.find((v) => (Number(v.stock) || 0) > 0);
      if (firstInStock) {
        setSelectedSize(getVariantSize(firstInStock));
      }
    }
  }, [product, selectedSize]);

  const isWishlisted = product ? wishlistIds.includes(product._id) : false;

  const toggleWishlist = () => {
    if (!product) return;
    setWishlistIds((prev) =>
      prev.includes(product._id)
        ? prev.filter((item) => item !== product._id)
        : [...prev, product._id]
    );
  };

  const variants = Array.isArray(product?.variants) ? product.variants : [];
  const hasVariants = variants.length > 0;
  const hasSizedVariants = variants.some((v) => Boolean(getVariantSize(v)));
  const selectedVariant =
    hasVariants && selectedVariantIndex !== null
      ? variants[selectedVariantIndex] || null
      : null;

  const mainImages = getProductImages(product);
  const images =
    selectedVariant?.images?.length > 0 ? selectedVariant.images : mainImages;
  const safeImageIndex =
    images.length > 0 ? activeImageIndex % images.length : 0;
  const activeImage = images[safeImageIndex];

  const activePriceObj =
    selectedVariant?.price?.amount !== undefined &&
    selectedVariant?.price?.amount !== ""
      ? selectedVariant.price
      : product.price;
  const price = formatProductPrice(activePriceObj);
  const unitAmount = Number(activePriceObj?.amount || 0);
  const currency = activePriceObj?.currency || "INR";

  const selectedStock = selectedVariant ? Number(selectedVariant.stock) || 0 : null;
  const isOutOfStock = selectedVariant !== null && selectedStock <= 0;
  const variantOptionText = selectedVariant
    ? formatVariantLabel(selectedVariant, selectedVariantIndex)
    : "Standard";
  const selectionLabel = hasVariants
    ? `${variantOptionText} · Size ${selectedSize}`
    : `${selectedColor} · Size ${selectedSize}`;

  const bagProduct = selectedVariant
    ? { ...product, price: activePriceObj, images }
    : product;
  const bagOptionLabel = hasVariants
    ? `${variantOptionText} · ${selectedSize}`
    : selectedSize;

  const handleSelectVariant = (index) => {
    setSelectedVariantIndex(index);
    setActiveImageIndex(0);
    setQuantity(1);
    if (index !== null && variants[index]) {
      const vSize = getVariantSize(variants[index]);
      if (vSize) setSelectedSize(vSize);
    }
  };

  const handleSelectSize = (size) => {
    setSelectedSize(size);
    if (hasSizedVariants) {
      const matchingIndex = variants.findIndex(
        (v) =>
          (getVariantSize(v) || "").toLowerCase() === size.toLowerCase() &&
          (Number(v.stock) || 0) > 0
      );
      if (matchingIndex !== -1) {
        setSelectedVariantIndex(matchingIndex);
        setActiveImageIndex(0);
        setQuantity(1);
      }
    }
  };

  const handleAddToBag = () => {
    if (!product || isOutOfStock) return;
    setBagItems((prev) => addItemToBag(prev, bagProduct, bagOptionLabel, quantity));
    setAddedToBag(true);
    setTimeout(() => setAddedToBag(false), 2000);
  };

  const handleBuyNow = () => {
    if (!product || isOutOfStock) return;
    setOrderConfirmed(false);
    setBuyNowOpen(true);
  };

  const handleConfirmExpressOrder = () => {
    if (!product || isOutOfStock) return;
    setBagItems((prev) => addItemToBag(prev, bagProduct, bagOptionLabel, quantity));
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

  if (loading && !product) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface text-on-surface px-4">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-8 animate-pulse">
          <div className="lg:col-span-6 aspect-[4/5] max-h-[480px] bg-surface-container-high" />
          <div className="lg:col-span-6 space-y-4 py-6">
            <div className="h-4 w-24 bg-surface-container-high" />
            <div className="h-9 w-3/4 bg-surface-container-high" />
            <div className="h-6 w-28 bg-surface-container-high" />
            <div className="h-24 w-full bg-surface-container" />
            <div className="h-11 w-full bg-surface-container-high" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-surface text-on-surface px-4 text-center space-y-4">
        <span className="material-symbols-outlined text-4xl text-outline/60">
          checkroom
        </span>
        <h1 className="font-headline text-2xl text-on-surface">
          Product not found
        </h1>
        <button
          type="button"
          onClick={() => navigate("/")}
          className="bg-on-surface hover:bg-primary text-surface px-6 py-2.5 font-body text-[11px] uppercase tracking-[0.18em] transition-colors cursor-pointer"
        >
          Back to Collection
        </button>
      </div>
    );
  }

  const colors = product.colors || ["Charcoal", "Espresso", "Camel"];
  const baseSizes = product.sizes || ["XS", "S", "M", "L", "XL"];
  const extraVariantSizes = variants
    .map((v) => getVariantSize(v))
    .filter(
      (s) => s && !baseSizes.some((b) => b.toLowerCase() === s.toLowerCase())
    );
  const sizes = [...baseSizes, ...Array.from(new Set(extraVariantSizes))];

  const isSizeAvailable = (size) => {
    if (!hasSizedVariants) return true;
    return variants.some(
      (v) =>
        (getVariantSize(v) || "").toLowerCase() === size.toLowerCase() &&
        (Number(v.stock) || 0) > 0
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body antialiased selection:bg-primary-fixed selection:text-on-surface">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-outline-variant/40 bg-surface-container-lowest/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-8 h-16">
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

          <nav className="hidden md:flex items-center gap-7">
            <Link
              to="/"
              className="font-body text-[10px] font-medium uppercase tracking-[0.2em] text-on-surface-variant hover:text-on-surface transition-colors"
            >
              Home
            </Link>
            <Link
              to="/"
              className="font-body text-[10px] font-medium uppercase tracking-[0.2em] text-on-surface border-b border-on-surface pb-0.5"
            >
              Ready-to-Wear
            </Link>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={toggleWishlist}
              aria-label={isWishlisted ? "Remove from liked" : "Like piece"}
              className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors cursor-pointer ${
                isWishlisted
                  ? "bg-primary-fixed text-primary"
                  : "text-on-surface hover:bg-surface-container-low hover:text-primary"
              }`}
            >
              <span
                className="material-symbols-outlined text-[20px]"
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
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 font-body text-[9px] font-semibold text-on-primary">
                  {bagCount}
                </span>
              )}
            </button>

            <AccountMenu />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-5 flex items-center gap-2 font-body text-[10px] uppercase tracking-[0.18em] text-on-surface-variant"
        >
          <Link to="/" className="hover:text-primary transition-colors">
            Ready-to-Wear
          </Link>
          <span>/</span>
          <span className="text-on-surface truncate max-w-[260px]">
            {product.title}
          </span>
        </nav>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left: Vertical Thumbnail Bar + Compact Main Image */}
          <div className="lg:col-span-6 flex gap-3 items-start justify-center lg:justify-start">
            {/* Vertical Thumbnail Bar (up to 5 images) */}
            <div className="flex flex-col gap-2 w-14 sm:w-16 shrink-0">
              {images.slice(0, 5).map((img, i) => (
                <button
                  key={img._id || img.url || i}
                  type="button"
                  onClick={() => setActiveImageIndex(i)}
                  aria-label={`View image ${i + 1}`}
                  className={`aspect-[3/4] w-full overflow-hidden border bg-surface-container-low transition-all cursor-pointer ${
                    safeImageIndex === i
                      ? "border-primary ring-1 ring-primary"
                      : "border-outline-variant/60 opacity-70 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img.url}
                    alt={img.alt || `Thumbnail ${i + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center"
                  />
                </button>
              ))}
            </div>

            {/* Main Image with Prev/Next Buttons */}
            <div className="relative flex-1 max-w-[340px] sm:max-w-[360px] aspect-[3/4] max-h-[430px] overflow-hidden bg-surface-container-low border border-outline-variant/60">
              {activeImage?.url ? (
                <img
                  src={activeImage.url}
                  alt={activeImage.alt || product.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-outline/50">
                  <span className="material-symbols-outlined text-4xl">
                    checkroom
                  </span>
                </div>
              )}

              <button
                type="button"
                aria-label="Previous image"
                onClick={() =>
                  images.length > 1 &&
                  setActiveImageIndex((prev) =>
                    prev === 0 ? images.length - 1 : prev - 1
                  )
                }
                disabled={images.length <= 1}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full bg-surface/90 border border-outline-variant text-on-surface hover:border-primary hover:text-primary disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[15px]">
                  chevron_left
                </span>
              </button>

              <button
                type="button"
                aria-label="Next image"
                onClick={() =>
                  images.length > 1 &&
                  setActiveImageIndex((prev) =>
                    prev === images.length - 1 ? 0 : prev + 1
                  )
                }
                disabled={images.length <= 1}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full bg-surface/90 border border-outline-variant text-on-surface hover:border-primary hover:text-primary disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[15px]">
                  chevron_right
                </span>
              </button>

              {images.length > 0 && (
                <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 bg-[#1c1c19]/80 text-white font-body text-[10px] tracking-[0.14em]">
                  {safeImageIndex + 1} / {images.length}
                </span>
              )}
            </div>
          </div>

          {/* Right: Compact Purchase Sheet */}
          <div className="lg:col-span-6 bg-surface-container-lowest border border-outline-variant/60 p-5 sm:p-6 flex flex-col gap-4">
            <div className="space-y-1.5 border-b border-outline-variant/40 pb-4">
              <span className="inline-block bg-surface-container-low border border-outline-variant/50 px-2 py-0.5 font-body text-[9px] font-medium uppercase tracking-[0.2em] text-primary">
                {product.category || "Atelier Piece"}
              </span>

              <h1 className="font-headline text-2xl sm:text-[26px] font-normal text-on-surface leading-tight">
                {product.title}
              </h1>

              <div className="flex items-baseline gap-2.5 pt-0.5">
                <span className="font-headline text-xl text-on-surface">
                  {price}
                </span>
                <span className="font-body text-[10px] text-on-surface-variant">
                  Inclusive of all taxes
                </span>
              </div>
            </div>

            <p className="font-body text-xs sm:text-[13px] text-on-surface-variant leading-relaxed">
              {product.description ||
                "Tailored in small atelier batches with considered proportions and breathable natural fabrics."}
            </p>

            {hasVariants ? (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-body text-[10px] font-medium uppercase tracking-[0.2em] text-on-surface-variant">
                    Options — <span className="text-on-surface">{variantOptionText}</span>
                  </span>
                  {selectedVariant && (
                    <span
                      className={`font-body text-[11px] font-medium ${
                        isOutOfStock
                          ? "text-error"
                          : selectedStock <= 5
                            ? "text-primary"
                            : "text-on-surface-variant"
                      }`}
                    >
                      {isOutOfStock
                        ? "Out of stock"
                        : `${selectedStock} in stock`}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {/* Main Product Tile */}
                  <button
                    type="button"
                    onClick={() => handleSelectVariant(null)}
                    className={`flex items-center gap-2.5 border p-2 text-left transition-colors cursor-pointer ${
                      selectedVariantIndex === null
                        ? "border-on-surface bg-surface-container-low"
                        : "border-outline-variant/70 bg-surface-container-lowest hover:border-on-surface"
                    }`}
                  >
                    <div className="h-12 w-10 shrink-0 overflow-hidden bg-surface-container-low border border-outline-variant/50">
                      {mainImages[0]?.url ? (
                        <img
                          src={mainImages[0].url}
                          alt={product.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-outline/50">
                          <span className="material-symbols-outlined text-[16px]">
                            image
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-body text-xs font-medium text-on-surface">
                        Standard
                      </p>
                      <p className="font-body text-[11px] text-on-surface-variant">
                        {formatProductPrice(product.price)}
                      </p>
                    </div>
                  </button>

                  {/* Variant Tiles */}
                  {variants.map((variant, index) => {
                    const attrEntries = getAttributeEntries(variant.attributes);
                    const thumbUrl = variant.images?.[0]?.url || mainImages[0]?.url;
                    const variantPrice =
                      variant.price?.amount !== undefined &&
                      variant.price?.amount !== ""
                        ? variant.price
                        : product.price;
                    const variantStock = Number(variant.stock) || 0;
                    const isSelected = selectedVariantIndex === index;

                    return (
                      <button
                        key={variant._id || `variant-${index}`}
                        type="button"
                        onClick={() => handleSelectVariant(index)}
                        className={`flex items-center gap-2.5 border p-2 text-left transition-colors cursor-pointer ${
                          isSelected
                            ? "border-on-surface bg-surface-container-low"
                            : "border-outline-variant/70 bg-surface-container-lowest hover:border-on-surface"
                        } ${variantStock === 0 ? "opacity-60" : ""}`}
                      >
                        <div className="h-12 w-10 shrink-0 overflow-hidden bg-surface-container-low border border-outline-variant/50">
                          {thumbUrl ? (
                            <img
                              src={thumbUrl}
                              alt={formatVariantLabel(variant, index)}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-outline/50">
                              <span className="material-symbols-outlined text-[16px]">
                                image
                              </span>
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-body text-xs font-medium text-on-surface">
                            {attrEntries.length > 0
                              ? attrEntries.map(([, val]) => val).join(" / ")
                              : `Option ${index + 1}`}
                          </p>
                          <p className="font-body text-[11px] text-on-surface-variant">
                            {variantStock === 0
                              ? "Out of stock"
                              : formatProductPrice(variantPrice)}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* Color Swatches */
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-body text-[10px] font-medium uppercase tracking-[0.2em] text-on-surface-variant">
                    Color
                  </span>
                  <span className="font-body text-xs text-on-surface">
                    {selectedColor}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  {colors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      aria-label={color}
                      onClick={() => setSelectedColor(color)}
                      className={`w-6 h-6 rounded-full transition-all cursor-pointer ${
                        COLOR_SWATCHES[color] || "bg-surface-container-high"
                      } ${
                        selectedColor === color
                          ? "ring-2 ring-offset-2 ring-offset-surface-container-lowest ring-primary"
                          : "ring-1 ring-outline-variant hover:ring-outline"
                      }`}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Size Selector */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-body text-[10px] font-medium uppercase tracking-[0.2em] text-on-surface-variant">
                  Size — <span className="text-on-surface">{selectedSize}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowSizeGuide((prev) => !prev)}
                  className="font-body text-xs text-primary underline underline-offset-4 hover:text-primary-container transition-colors cursor-pointer"
                >
                  {showSizeGuide ? "Hide Size Guide" : "Size Guide"}
                </button>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {sizes.map((size) => {
                  const available = isSizeAvailable(size);
                  const isSelected =
                    selectedSize.toLowerCase() === size.toLowerCase() && available;
                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={!available}
                      title={available ? `Size ${size}` : `Size ${size} — Out of stock`}
                      onClick={() => available && handleSelectSize(size)}
                      className={`h-10 w-full border font-body text-xs font-medium transition-all flex items-center justify-center ${
                        !available
                          ? "border-outline-variant/50 bg-surface-container-low text-on-surface-variant/50 opacity-45 blur-[0.6px] line-through cursor-not-allowed"
                          : isSelected
                            ? "border-on-surface bg-on-surface text-surface cursor-pointer"
                            : "border-outline-variant bg-surface-container-lowest text-on-surface hover:border-on-surface cursor-pointer"
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>

              {showSizeGuide && (
                <div className="border border-outline-variant/60 bg-surface-container-low p-3 text-xs mt-2">
                  <div className="grid grid-cols-4 font-body text-[10px] uppercase tracking-[0.16em] text-on-surface-variant pb-1.5 border-b border-outline-variant/50">
                    <span>Size</span>
                    <span>Chest</span>
                    <span>Length</span>
                    <span>Shoulder</span>
                  </div>
                  <div className="divide-y divide-outline-variant/30">
                    {SIZE_GUIDE.map((row) => (
                      <div
                        key={row.size}
                        className="grid grid-cols-4 py-1.5 font-body text-xs text-on-surface"
                      >
                        <span className="font-medium">{row.size}</span>
                        <span>{row.chest}</span>
                        <span>{row.length}</span>
                        <span>{row.shoulder}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Quantity */}
            <div className="flex items-center justify-between border-y border-outline-variant/40 py-3">
              <span className="font-body text-[10px] font-medium uppercase tracking-[0.2em] text-on-surface-variant">
                Quantity
              </span>
              <div className="inline-flex items-center border border-outline-variant bg-surface-container-lowest h-9">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  className="px-3 h-full text-on-surface-variant hover:text-on-surface transition-colors flex items-center justify-center cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[15px]">
                    remove
                  </span>
                </button>
                <span className="px-3 font-body text-xs font-medium text-on-surface min-w-[2.25rem] text-center">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() =>
                    setQuantity((prev) =>
                      selectedStock !== null ? Math.min(selectedStock, prev + 1) : prev + 1
                    )
                  }
                  disabled={isOutOfStock || (selectedStock !== null && quantity >= selectedStock)}
                  className="px-3 h-full text-on-surface-variant hover:text-on-surface disabled:opacity-40 transition-colors flex items-center justify-center cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[15px]">
                    add
                  </span>
                </button>
              </div>
            </div>

            {/* Primary CTAs: Buy Now & Add to Bag */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={handleBuyNow}
                disabled={isOutOfStock}
                className="w-full py-3.5 px-4 bg-primary hover:bg-primary-container disabled:opacity-45 disabled:cursor-not-allowed text-on-primary font-body text-[11px] font-medium uppercase tracking-[0.18em] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">
                  bolt
                </span>
                <span>{isOutOfStock ? "Out of Stock" : "Buy Now"}</span>
              </button>

              <button
                type="button"
                onClick={handleAddToBag}
                disabled={isOutOfStock}
                className="w-full py-3.5 px-4 border border-on-surface bg-transparent hover:bg-on-surface hover:text-surface disabled:opacity-45 disabled:cursor-not-allowed text-on-surface font-body text-[11px] font-medium uppercase tracking-[0.18em] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">
                  shopping_bag
                </span>
                <span>
                  {isOutOfStock ? "Out of Stock" : addedToBag ? "Added to Bag" : "Add to Bag"}
                </span>
              </button>
            </div>

            {addedToBag && (
              <div className="flex items-center justify-between bg-primary-fixed/40 border border-primary/40 px-3.5 py-2.5 text-xs text-on-surface">
                <span>
                  Added {quantity} × {product.title} ({bagOptionLabel})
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

            {/* Accordion Details */}
            <div className="border-t border-outline-variant/50 divide-y divide-outline-variant/40">
              <details className="py-3 group" open>
                <summary className="flex justify-between items-center cursor-pointer list-none font-body text-[11px] font-medium uppercase tracking-[0.16em] text-on-surface">
                  <span>Composition &amp; Care</span>
                  <span className="material-symbols-outlined text-[16px] text-on-surface-variant group-open:rotate-180 transition-transform">
                    expand_more
                  </span>
                </summary>
                <p className="mt-2 font-body text-xs text-on-surface-variant leading-relaxed">
                  Crafted from breathable natural fibers with reinforced seams.
                  Gentle cold wash or dry clean recommended; steam lightly on
                  reverse.
                </p>
              </details>
              <details className="py-3 group">
                <summary className="flex justify-between items-center cursor-pointer list-none font-body text-[11px] font-medium uppercase tracking-[0.16em] text-on-surface">
                  <span>Shipping &amp; Atelier Returns</span>
                  <span className="material-symbols-outlined text-[16px] text-on-surface-variant group-open:rotate-180 transition-transform">
                    expand_more
                  </span>
                </summary>
                <p className="mt-2 font-body text-xs text-on-surface-variant leading-relaxed">
                  Complimentary express dispatch within 24 hours. Unworn items
                  with atelier tags qualify for 14-day easy returns.
                </p>
              </details>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full bg-surface-container-lowest border-t border-outline-variant/50 mt-auto">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row justify-between items-center px-4 sm:px-8 py-6 gap-4">
          <div className="flex items-baseline gap-2">
            <span className="font-body text-sm font-bold tracking-[0.14em] uppercase text-on-surface">
              SNITCH
            </span>
            <span className="font-headline italic text-sm text-on-surface-variant">
              // Atelier
            </span>
          </div>
          <p className="font-body text-[11px] text-on-surface-variant">
            © {new Date().getFullYear()} SNITCH Atelier. All rights reserved.
          </p>
        </div>
      </footer>

      {/* Buy Now Express Checkout Modal */}
      {buyNowOpen && (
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
                  ({selectionLabel}).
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
                      {selectionLabel} · Qty {quantity}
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

      {/* Shopping Bag Drawer */}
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

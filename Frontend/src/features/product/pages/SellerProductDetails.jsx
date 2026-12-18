import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import { useProduct } from "../hooks/useProduct";
import { formatProductPrice } from "../../../utils/formatPrice";

const CURRENCIES = ["INR", "USD", "EUR", "GBP", "JPY", "CAD", "AUD"];

const inputClass =
  "h-10 w-full rounded border border-outline-variant/70 bg-surface-container-lowest px-3 text-sm text-on-surface placeholder:text-outline/60 outline-none transition-colors focus:border-primary";

const labelClass =
  "block text-[10px] font-medium uppercase tracking-[0.2em] text-on-surface-variant";

const emptyVariantDraft = (product) => ({
  images: [],
  stock: "0",
  price: {
    amount: String(product?.price?.amount ?? ""),
    currency: product?.price?.currency || "INR",
  },
});

const toAttributeRows = (attributes = {}) =>
  Object.entries(attributes instanceof Map ? Object.fromEntries(attributes) : attributes).map(
    ([key, value]) => ({ key, value })
  );

const ImageGalleryTile = ({ url, index, onRemove }) => {
  const [broken, setBroken] = useState(false);

  useEffect(() => {
    setBroken(false);
  }, [url]);

  return (
    <div className="relative aspect-[3/4] overflow-hidden rounded border border-outline-variant/60 bg-surface-container-low">
      {broken ? (
        <div className="flex h-full w-full flex-col items-center justify-center p-2 text-center text-outline">
          <span className="material-symbols-outlined text-[18px]">broken_image</span>
          <span className="mt-1 text-[10px]">Invalid URL</span>
        </div>
      ) : (
        <img
          src={url}
          alt={`Variant ${index + 1}`}
          referrerPolicy="no-referrer"
          onError={() => setBroken(true)}
          className="h-full w-full object-cover"
        />
      )}

      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove image ${index + 1}`}
        className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded bg-surface/90 text-on-surface transition hover:text-error"
      >
        <span className="material-symbols-outlined text-[13px]">close</span>
      </button>
    </div>
  );
};

const SellerProductDetails = () => {

  const { productId } = useParams();
  const location = useLocation();

  const { handleGetProductDetail, handleUpdateProduct } = useProduct();

  const initialProduct = location.state?.product || null;

  const [product, setProduct] = useState(initialProduct);
  const [loading, setLoading] = useState(!initialProduct);
  const [variants, setVariants] = useState(initialProduct?.variants || []);
  const [savedVariants, setSavedVariants] = useState(initialProduct?.variants || []);
  const [editingIndex, setEditingIndex] = useState(null);
  const [draft, setDraft] = useState(() => emptyVariantDraft(initialProduct));
  const [urlInput, setUrlInput] = useState("");
  const [uploadingImages, setUploadingImages] = useState(false);
  const [attributeRows, setAttributeRows] = useState([{ key: "", value: "" }]);
  const [formError, setFormError] = useState("");
  const [pageError, setPageError] = useState("");
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const hasChanges = useMemo(
    () => JSON.stringify(variants) !== JSON.stringify(savedVariants),
    [variants, savedVariants]
  );

  const totalStock = useMemo(
    () => variants.reduce((total, variant) => total + (Number(variant.stock) || 0), 0),
    [variants]
  );

  useEffect(() => {
    let active = true;

    if (initialProduct) {
      return () => {
        active = false;
      };
    }

    const loadProduct = async () => {
      setPageError("");
      try {
        const data = await handleGetProductDetail(productId);
        if (active && data) {
          setProduct(data);
          setVariants(data.variants || []);
          setSavedVariants(data.variants || []);
          setDraft(emptyVariantDraft(data));
        } else if (active) {
          setPageError("This product could not be found.");
        }
      } catch (error) {
        if (active) {
          setPageError(
            error.response?.data?.message || "Unable to load this product. Please try again."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProduct();
    return () => {
      active = false;
    };
  }, [productId, initialProduct, handleGetProductDetail]);

  const resetComposer = () => {
    setEditingIndex(null);
    setDraft(emptyVariantDraft(product));
    setUrlInput("");
    setAttributeRows([{ key: "", value: "" }]);
    setFormError("");
  };

  const openEditVariant = (index) => {
    const variant = variants[index];
    setEditingIndex(index);
    setDraft({
      images: (variant.images || []).map((image) => image.url),
      stock: String(variant.stock ?? 0),
      price: {
        amount: String(variant.price?.amount ?? product?.price?.amount ?? ""),
        currency: variant.price?.currency || product?.price?.currency || "INR",
      },
    });
    setUrlInput("");
    const rows = toAttributeRows(variant.attributes);
    setAttributeRows(rows.length ? rows : [{ key: "", value: "" }]);
    setFormError("");
  };

  const updateDraft = (field, value) => {
    setDraft((current) => ({ ...current, [field]: value }));
  };

  const updateAttributeRow = (index, field, value) => {
    setAttributeRows((current) =>
      current.map((row, rowIndex) =>
        rowIndex === index ? { ...row, [field]: value } : row
      )
    );
  };

  const addImageUrls = () => {
    const cleanUrl = urlInput.trim();
    if (!cleanUrl) return;

    setDraft((current) => {
      if (current.images.includes(cleanUrl)) return current;
      return { ...current, images: [...current.images, cleanUrl] };
    });
    setUrlInput("");
    setFormError("");
  };

  const saveVariantDraft = (event) => {
    event.preventDefault();
    const stock = Number(draft.stock);
    const amountRaw = String(draft.price.amount).trim();
    const amount = Number(amountRaw);

    if (!Number.isInteger(stock) || stock < 0) {
      setFormError("Enter a whole-number stock quantity of zero or more.");
      return;
    }
    if (!amountRaw || !Number.isFinite(amount) || amount < 0) {
      setFormError("Enter a valid variant price.");
      return;
    }

    const filledRows = attributeRows.filter(({ key, value }) => key.trim() || value.trim());
    if (filledRows.some(({ key, value }) => !key.trim() || !value.trim())) {
      setFormError("Complete both the attribute name and value, or remove the empty row.");
      return;
    }

    const attributes = {};
    for (const { key, value } of filledRows) {
      const cleanKey = key.trim();
      if (
        Object.keys(attributes).some(
          (existing) => existing.toLowerCase() === cleanKey.toLowerCase()
        )
      ) {
        setFormError(`The attribute "${cleanKey}" is listed more than once.`);
        return;
      }
      attributes[cleanKey] = value.trim();
    }

    const pendingUrl = urlInput.trim();
    const combinedUrls = Array.from(
      new Set([
        ...draft.images.map((url) => url.trim()).filter(Boolean),
        ...(pendingUrl ? [pendingUrl] : []),
      ])
    );

    const images = combinedUrls.map((url) => ({ url }));

    if (images.length === 0) {
      setFormError("Add at least one variant image.");
      return;
    }

    const nextVariant = {
      ...(editingIndex === null ? {} : variants[editingIndex]),
      images,
      stock,
      attributes,
      price: { amount, currency: draft.price.currency },
    };

    setVariants((current) =>
      editingIndex === null
        ? [...current, nextVariant]
        : current.map((variant, index) => (index === editingIndex ? nextVariant : variant))
    );
    resetComposer();
    setSuccessMessage("");
  };

 
  console.log(variants)

  const removeVariant = (index) => {
    const description = Object.entries(variants[index].attributes || {})
      .map(([key, value]) => `${key}: ${value}`)
      .join(", ");
    if (!window.confirm(`Remove this variant${description ? ` (${description})` : ""}?`)) {
      return;
    }
    if (editingIndex === index) {
      resetComposer();
    }
    setVariants((current) => current.filter((_, variantIndex) => variantIndex !== index));
    setSuccessMessage("");
  };

  const discardChanges = () => {
    setVariants(savedVariants);
    resetComposer();
    setSuccessMessage("");
    setPageError("");
  };

  const saveChanges = async () => {
    if (!product || !hasChanges) return;
    setSaving(true);
    setPageError("");
    setSuccessMessage("");
    try {
      const updatedProduct = await handleUpdateProduct(product._id, { variants });
      const persistedVariants = updatedProduct?.variants || variants;
      setProduct((current) => ({
        ...current,
        ...(updatedProduct || {}),
        variants: persistedVariants,
      }));
      setVariants(persistedVariants);
      setSavedVariants(persistedVariants);
      setSuccessMessage("Variant changes saved.");
    } catch (error) {
      setPageError(
        error.response?.data?.message || "Changes could not be saved. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background px-5 py-10 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl animate-pulse space-y-8">
          <div className="h-5 w-40 rounded bg-surface-container-high" />
          <div className="h-28 rounded bg-surface-container-low" />
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="h-96 rounded bg-surface-container-low lg:col-span-5" />
            <div className="h-96 rounded bg-surface-container-low lg:col-span-7" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background px-5 text-center">
        <h1 className="font-headline text-3xl font-normal text-on-surface">
          Product unavailable
        </h1>
        <p className="mt-2 max-w-md text-sm text-on-surface-variant">
          {pageError || "This product may have been removed."}
        </p>
        <Link
          to="/seller/dashboard"
          className="mt-6 rounded bg-primary px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-on-primary transition-colors hover:bg-primary-container"
        >
          Seller Studio
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background font-body text-on-background antialiased selection:bg-primary-fixed selection:text-on-background">
      {/* Minimal Header matching CreateProduct & Dashboard */}
      <header className="sticky top-0 z-30 border-b border-outline-variant/50 bg-surface/95 backdrop-blur">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5 sm:px-8 lg:px-12">
          <Link
            to="/"
            className="font-headline text-lg font-normal uppercase tracking-[0.24em] text-on-surface transition-colors hover:text-primary sm:text-xl"
          >
            SNITCH
          </Link>

          <Link
            to="/seller/dashboard"
            className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-on-surface-variant transition-colors hover:text-primary"
          >
            <span className="material-symbols-outlined text-[15px]">arrow_back</span>
            <span>Seller Studio</span>
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-5 pb-28 pt-8 sm:px-8 lg:px-12 lg:pt-10">
        {/* Editorial Product Overview Strip */}
        <section className="flex flex-col justify-between gap-6 border-b border-outline-variant/50 pb-8 lg:flex-row lg:items-end">
          <div className="flex min-w-0 items-center gap-5">
            {product.images?.[0]?.url ? (
              <img
                src={product.images[0].url}
                alt={product.images[0].alt || product.title}
                className="h-24 w-20 shrink-0 rounded border border-outline-variant/60 object-cover sm:h-28 sm:w-22"
              />
            ) : (
              <div className="flex h-24 w-20 shrink-0 items-center justify-center rounded border border-outline-variant/60 bg-surface-container-low text-outline sm:h-28 sm:w-22">
                <span className="material-symbols-outlined text-2xl">image</span>
              </div>
            )}

            <div className="min-w-0">
              <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-primary">
                Snitch Atelier · Variants
              </p>
              <h1 className="mt-1 truncate font-headline text-2xl font-normal tracking-[-0.01em] text-on-surface sm:text-[32px]">
                {product.title}
              </h1>
              <p className="mt-1.5 line-clamp-2 max-w-xl text-sm leading-relaxed text-on-surface-variant">
                {product.description}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 divide-x divide-outline-variant/50 border-y border-outline-variant/50 py-3 lg:shrink-0 lg:border-y-0 lg:py-0">
            <div className="pr-5 sm:px-6">
              <span className={labelClass}>Base Price</span>
              <p className="mt-1 font-headline text-xl text-on-surface sm:text-2xl">
                {formatProductPrice(product.price)}
              </p>
            </div>
            <div className="px-5 sm:px-6">
              <span className={labelClass}>Variants</span>
              <p className="mt-1 font-headline text-xl text-on-surface sm:text-2xl">
                {variants.length}
              </p>
            </div>
            <div className="pl-5 sm:pl-6">
              <span className={labelClass}>Total Stock</span>
              <p className="mt-1 font-headline text-xl text-on-surface sm:text-2xl">
                {totalStock}
              </p>
            </div>
          </div>
        </section>

        {pageError && (
          <div
            role="alert"
            className="mt-6 flex items-center gap-2 rounded border border-error/30 bg-error-container/40 px-4 py-3 text-sm text-on-error-container"
          >
            <span className="material-symbols-outlined text-[18px]">error</span>
            <span>{pageError}</span>
          </div>
        )}
        {successMessage && (
          <div
            role="status"
            className="mt-6 flex items-center gap-2 rounded border border-outline-variant/60 bg-surface-container-low px-4 py-3 text-sm text-on-surface"
          >
            <span className="material-symbols-outlined text-[18px] text-primary">
              check_circle
            </span>
            <span>{successMessage}</span>
          </div>
        )}

        {/* Two-Column Editorial Workspace */}
        <div className="mt-8 grid items-start gap-10 lg:grid-cols-12 xl:gap-12">
          {/* Left: Variant Composer */}
          <section className="rounded border border-outline-variant/60 bg-surface-container-lowest p-6 sm:p-7 lg:col-span-5">
            <div className="flex items-baseline justify-between border-b border-outline-variant/50 pb-4">
              <h2 className="font-headline text-2xl font-normal text-on-surface">
                {editingIndex === null
                  ? "Add Variant"
                  : `Edit Variant ${String(editingIndex + 1).padStart(2, "0")}`}
              </h2>
              {editingIndex !== null && (
                <button
                  type="button"
                  onClick={resetComposer}
                  className="text-[11px] font-medium uppercase tracking-[0.14em] text-on-surface-variant transition-colors hover:text-primary"
                >
                  Cancel
                </button>
              )}
            </div>

            <form onSubmit={saveVariantDraft} className="mt-6 space-y-6">
              {formError && (
                <div
                  role="alert"
                  className="rounded border border-error/30 bg-error-container/40 px-3 py-2 text-xs text-on-error-container"
                >
                  {formError}
                </div>
              )}

              {/* Images: Gallery + URL + Upload */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className={labelClass}>Images</span>
                  <span className="text-[11px] text-on-surface-variant">
                    {draft.images.length} {draft.images.length === 1 ? "image" : "images"}
                  </span>
                </div>

                {draft.images.length > 0 && (
                  <div className="grid grid-cols-4 gap-2.5">
                    {draft.images.map((url, index) => (
                      <ImageGalleryTile
                        key={`${url}-${index}`}
                        url={url}
                        index={index}
                        onRemove={() =>
                          updateDraft(
                            "images",
                            draft.images.filter((_, imageIndex) => imageIndex !== index)
                          )
                        }
                      />
                    ))}
                  </div>
                )}

                <div className="flex gap-2">
                  <input
                    type="url"
                    value={urlInput}
                    onChange={(event) => setUrlInput(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        addImageUrls();
                      }
                    }}
                    onBlur={() => {
                      if (urlInput.trim()) addImageUrls();
                    }}
                    placeholder="https://example.com/image.jpg"
                    aria-label="Variant image URL"
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={addImageUrls}
                    disabled={!urlInput.trim()}
                    className="h-10 shrink-0 rounded border border-outline-variant/70 bg-surface-container-low px-3.5 text-[11px] font-medium uppercase tracking-[0.14em] text-on-surface transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Add
                  </button>
                </div>

                <label
                  className={`flex cursor-pointer items-center justify-center gap-2 rounded border border-dashed border-outline-variant bg-surface-container-low/50 px-4 py-2.5 text-xs text-on-surface-variant transition-colors hover:border-primary hover:text-on-surface ${
                    uploadingImages ? "pointer-events-none opacity-60" : ""
                  }`}
                >
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    className="hidden"
                    disabled={uploadingImages}
                    onChange={(event) => {
                      uploadImageFiles(event.target.files);
                      event.target.value = "";
                    }}
                  />
                  <span className="material-symbols-outlined text-[16px]">
                    {uploadingImages ? "progress_activity" : "add_photo_alternate"}
                  </span>
                  <span>{uploadingImages ? "Uploading…" : "Upload images"}</span>
                </label>
              </div>

              {/* Attributes */}
              <div className="space-y-3 border-t border-outline-variant/40 pt-5">
                <div className="flex items-center justify-between">
                  <span className={labelClass}>Attributes</span>
                  <button
                    type="button"
                    onClick={() =>
                      setAttributeRows((current) => [...current, { key: "", value: "" }])
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-medium uppercase tracking-[0.14em] text-primary transition-colors hover:text-on-surface"
                  >
                    <span className="material-symbols-outlined text-[14px]">add</span>
                    <span>Add</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {attributeRows.map((row, index) => (
                    <div key={`attribute-${index}`} className="grid grid-cols-12 items-center gap-2">
                      <input
                        type="text"
                        value={row.key}
                        onChange={(event) => updateAttributeRow(index, "key", event.target.value)}
                        placeholder="Color"
                        aria-label={`Attribute name ${index + 1}`}
                        className={`${inputClass} col-span-5`}
                      />
                      <input
                        type="text"
                        value={row.value}
                        onChange={(event) => updateAttributeRow(index, "value", event.target.value)}
                        placeholder="Obsidian"
                        aria-label={`Attribute value ${index + 1}`}
                        className={`${inputClass} col-span-6`}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setAttributeRows((current) =>
                            current.length > 1
                              ? current.filter((_, rowIndex) => rowIndex !== index)
                              : [{ key: "", value: "" }]
                          )
                        }
                        aria-label={`Remove attribute ${index + 1}`}
                        className="col-span-1 flex h-10 items-center justify-center text-on-surface-variant transition-colors hover:text-error"
                      >
                        <span className="material-symbols-outlined text-[16px]">close</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Stock & Price */}
              <div className="grid grid-cols-2 gap-4 border-t border-outline-variant/40 pt-5">
                <label className="space-y-1.5">
                  <span className={labelClass}>Stock</span>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={draft.stock}
                    onChange={(event) => updateDraft("stock", event.target.value)}
                    className={inputClass}
                    required
                  />
                </label>

                <label className="space-y-1.5">
                  <span className={labelClass}>Price</span>
                  <div className="flex">
                    <select
                      value={draft.price.currency}
                      onChange={(event) =>
                        setDraft((current) => ({
                          ...current,
                          price: { ...current.price, currency: event.target.value },
                        }))
                      }
                      aria-label="Price currency"
                      className="h-10 shrink-0 rounded-l border border-r-0 border-outline-variant/70 bg-surface-container-low px-2.5 text-xs font-medium text-on-surface outline-none focus:border-primary"
                    >
                      {CURRENCIES.map((currency) => (
                        <option key={currency} value={currency}>
                          {currency}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={draft.price.amount}
                      onChange={(event) =>
                        setDraft((current) => ({
                          ...current,
                          price: { ...current.price, amount: event.target.value },
                        }))
                      }
                      className="h-10 w-full rounded-r border border-outline-variant/70 bg-surface-container-lowest px-3 text-sm text-on-surface outline-none transition-colors focus:border-primary"
                      required
                    />
                  </div>
                </label>
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded bg-primary px-5 py-3 text-[11px] font-medium uppercase tracking-[0.16em] text-on-primary transition-colors hover:bg-primary-container"
              >
                <span className="material-symbols-outlined text-[15px]">
                  {editingIndex === null ? "add" : "check"}
                </span>
                <span>{editingIndex === null ? "Add Variant" : "Update Variant"}</span>
              </button>
            </form>
          </section>

          {/* Right: Editorial Variants List */}
          <section className="lg:col-span-7">
            <div className="flex items-baseline justify-between pb-4">
              <h2 className="font-headline text-2xl font-normal text-on-surface">
                Manage Variants
              </h2>
              <span className="text-xs text-on-surface-variant">
                {variants.length} {variants.length === 1 ? "variant" : "variants"}
              </span>
            </div>

            {variants.length === 0 ? (
              <div className="flex min-h-72 flex-col items-center justify-center rounded border border-dashed border-outline-variant/70 bg-surface-container-low/40 px-6 py-14 text-center">
                <span className="material-symbols-outlined text-3xl text-outline">style</span>
                <p className="mt-3 font-headline text-xl text-on-surface">
                  No variants added yet
                </p>
                <p className="mt-1 max-w-xs text-xs leading-relaxed text-on-surface-variant">
                  Add images, attributes, stock, and pricing on the left to build your product variants.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-outline-variant/50 border-y border-outline-variant/50 bg-surface-container-lowest">
                {variants.map((variant, index) => {
                  const attributes = toAttributeRows(variant.attributes);
                  const imageCount = variant.images?.length || 0;
                  const qty = Number(variant.stock) || 0;
                  const isEditing = editingIndex === index;

                  return (
                    <article
                      key={variant._id || `variant-${index}`}
                      className={`flex flex-col justify-between gap-4 px-5 py-4 transition-colors sm:flex-row sm:items-center ${
                        isEditing ? "bg-primary-fixed/20" : "hover:bg-surface-container-low/40"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-4">
                        <div className="flex shrink-0 items-center gap-1.5">
                          {(variant.images || []).slice(0, 3).map((image, imageIndex) => (
                            <img
                              key={`${image.url}-${imageIndex}`}
                              src={image.url}
                              alt={`${product.title} variant ${index + 1} image ${imageIndex + 1}`}
                              referrerPolicy="no-referrer"
                              className="h-16 w-12 rounded border border-outline-variant/60 bg-surface-container-low object-cover"
                            />
                          ))}
                          {imageCount === 0 && (
                            <div className="flex h-16 w-12 items-center justify-center rounded border border-outline-variant/60 bg-surface-container-low text-outline">
                              <span className="material-symbols-outlined text-[18px]">image</span>
                            </div>
                          )}
                          {imageCount > 3 && (
                            <span className="flex h-16 w-9 items-center justify-center rounded border border-outline-variant/60 bg-surface-container-low text-[11px] font-medium text-on-surface-variant">
                              +{imageCount - 3}
                            </span>
                          )}
                        </div>

                        <div className="min-w-0 space-y-1.5">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-on-surface">
                              Variant {String(index + 1).padStart(2, "0")}
                            </span>
                            <span className="text-[11px] text-on-surface-variant">
                              · {imageCount} {imageCount === 1 ? "photo" : "photos"}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {attributes.length > 0 ? (
                              attributes.map(({ key, value }) => (
                                <span
                                  key={key}
                                  className="rounded border border-outline-variant/60 bg-surface px-2 py-0.5 text-[11px] text-on-surface-variant"
                                >
                                  {key}: {value}
                                </span>
                              ))
                            ) : (
                              <span className="text-xs text-on-surface-variant">No attributes</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-6 sm:justify-end">
                        <div className="text-left sm:text-right">
                          <p className="text-sm font-medium text-on-surface">
                            {formatProductPrice(
                              variant.price?.amount !== undefined && variant.price?.amount !== ""
                                ? variant.price
                                : product.price
                            )}
                          </p>
                          <p
                            className={`mt-0.5 text-xs ${
                              qty === 0 ? "font-medium text-error" : "text-on-surface-variant"
                            }`}
                          >
                            {qty === 0 ? "Out of stock" : `${qty} in stock`}
                          </p>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditVariant(index)}
                            aria-label={`Edit variant ${index + 1}`}
                            title="Edit variant"
                            className="flex h-8 w-8 items-center justify-center rounded text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-primary"
                          >
                            <span className="material-symbols-outlined text-[18px]">edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => removeVariant(index)}
                            aria-label={`Delete variant ${index + 1}`}
                            title="Delete variant"
                            className="flex h-8 w-8 items-center justify-center rounded text-on-surface-variant transition-colors hover:bg-error-container/40 hover:text-error"
                          >
                            <span className="material-symbols-outlined text-[18px]">delete</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Quiet Unsaved Changes Bar */}
      {hasChanges && (
        <footer className="fixed inset-x-0 bottom-0 z-30 border-t border-outline-variant/60 bg-surface/95 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8 lg:px-12">
            <p className="text-xs text-on-surface-variant">
              Unsaved changes to variants
            </p>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={discardChanges}
                disabled={saving}
                className="text-[11px] font-medium uppercase tracking-[0.14em] text-on-surface-variant transition-colors hover:text-on-surface disabled:opacity-50"
              >
                Discard
              </button>
              <button
                type="button"
                onClick={saveChanges}
                disabled={saving}
                className="flex min-w-32 items-center justify-center gap-2 rounded bg-primary px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-on-primary transition-colors hover:bg-primary-container disabled:cursor-wait disabled:opacity-60"
              >
                {saving && (
                  <span className="material-symbols-outlined animate-spin text-[15px]">
                    progress_activity
                  </span>
                )}
                <span>{saving ? "Saving…" : "Save Changes"}</span>
              </button>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
};

export default SellerProductDetails;

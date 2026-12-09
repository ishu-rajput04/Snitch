import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { useProduct } from '../hooks/useProduct.js';
import { useNavigate } from 'react-router'; 

const MAX_IMAGES = 5;
const CURRENCIES = ['INR', 'USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD'];

const CreateProduct = () => {
  const { handleCreateProduct } = useProduct();
  const navigate = useNavigate()

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priceAmount, setPriceAmount] = useState('');
  const [priceCurrency, setPriceCurrency] = useState('INR');
  const [imageSlots, setImageSlots] = useState(() =>
    Array.from({ length: MAX_IMAGES }, () => null),
  );
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fileInputRefs = useRef([]);
  const imageSlotsRef = useRef(imageSlots);

  useEffect(() => {
    imageSlotsRef.current = imageSlots;
  }, [imageSlots]);

  useEffect(() => {
    return () => {
      imageSlotsRef.current.forEach((slot) => {
        if (slot?.previewUrl) URL.revokeObjectURL(slot.previewUrl);
      });
    };
  }, []);

  const uploadedCount = imageSlots.filter(Boolean).length;

  const assignFilesFromSlot = (files, startIndex) => {
    const validFiles = Array.from(files).filter((file) =>
      file.type.startsWith('image/'),
    );
    if (validFiles.length === 0) return;

    setErrorMsg('');
    setSuccessMsg('');

    setImageSlots((prev) => {
      const next = [...prev];

      if (validFiles.length === 1) {
        if (next[startIndex]?.previewUrl) {
          URL.revokeObjectURL(next[startIndex].previewUrl);
        }
        next[startIndex] = {
          file: validFiles[0],
          previewUrl: URL.createObjectURL(validFiles[0]),
        };
        return next;
      }

      let cursor = startIndex;
      for (const file of validFiles) {
        while (cursor < MAX_IMAGES && next[cursor] !== null) {
          cursor += 1;
        }
        if (cursor >= MAX_IMAGES) break;
        next[cursor] = {
          file,
          previewUrl: URL.createObjectURL(file),
        };
        cursor += 1;
      }
      return next;
    });
  };

  const handleSlotFileChange = (index, e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      assignFilesFromSlot(files, index);
    }
    e.target.value = '';
  };

  const handleRemoveImage = (index, e) => {
    e.stopPropagation();
    setErrorMsg('');
    setImageSlots((prev) => {
      const next = [...prev];
      if (next[index]?.previewUrl) {
        URL.revokeObjectURL(next[index].previewUrl);
      }
      next[index] = null;
      return next;
    });
    if (fileInputRefs.current[index]) {
      fileInputRefs.current[index].value = '';
    }
  };

  const handleDrop = (index, e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer?.files?.length) {
      assignFilesFromSlot(e.dataTransfer.files, index);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();
    const numericAmount = Number(priceAmount);
    const activeFiles = imageSlots.filter(Boolean).map((slot) => slot.file);

    if (!trimmedTitle) {
      setErrorMsg('Product title is required.');
      return;
    }
    if (!trimmedDescription) {
      setErrorMsg('Product description is required.');
      return;
    }
    if (!priceAmount || Number.isNaN(numericAmount) || numericAmount <= 0) {
      setErrorMsg('Price amount must be greater than zero.');
      return;
    }
    if (activeFiles.length === 0) {
      setErrorMsg('Please upload at least 1 product image (up to 5).');
      return;
    }

    const payload = new FormData();
    payload.append('title', trimmedTitle);
    payload.append('description', trimmedDescription);
    payload.append('priceAmount', String(numericAmount));
    payload.append('priceCurrency', priceCurrency);
    activeFiles.forEach((file) => {
      payload.append('images', file);
    });

    try {
      setIsSubmitting(true);
      await handleCreateProduct(payload);

      imageSlots.forEach((slot) => {
        if (slot?.previewUrl) URL.revokeObjectURL(slot.previewUrl);
      });
      setTitle('');
      setDescription('');
      setPriceAmount('');
      setPriceCurrency('INR');
      setImageSlots(Array.from({ length: MAX_IMAGES }, () => null));
      setSuccessMsg('Product published to Snitch catalog.');
    } catch (err) {
      const apiMessage =
        err?.response?.data?.message ||
        err?.response?.data?.errors?.[0]?.msg ||
        'Unable to publish product. Please try again.';
      setErrorMsg(apiMessage);
    } finally {
      setIsSubmitting(false);
    }
   
  };

  const primarySlot = imageSlots[0];
  const secondarySlots = imageSlots.slice(1);

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden bg-background text-on-background font-body antialiased flex flex-col selection:bg-primary-fixed selection:text-on-background">
      {/* Minimal Header */}
      <header className="w-full shrink-0 bg-surface/95 border-b border-outline-variant/50">
        <nav className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-3.5 lg:py-4 flex items-center justify-between">
          <Link
            to="/"
            className="font-headline text-lg sm:text-xl font-normal uppercase tracking-[0.24em] text-on-surface hover:text-primary transition-colors"
          >
            SNITCH
          </Link>

          <Link
            to="/seller/dashboard"
            className="font-body text-[11px] font-medium uppercase tracking-[0.16em] text-on-surface-variant hover:text-primary transition-colors flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[15px]">
              arrow_back
            </span>
            <span>Seller Studio</span>
          </Link>
        </nav>
      </header>

      {/* Main Viewport Stage — Zero Scroll on Desktop Web */}
      <main className="flex-1 min-h-0 w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-6 sm:py-8 lg:py-5 flex items-center">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-16 items-center"
        >
          {/* Left Column: Product Imagery (Up to 5) */}
          <section className="lg:col-span-6 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="font-body text-[10px] font-medium uppercase tracking-[0.2em] text-on-surface-variant">
                Product Imagery
              </span>
              <span className="font-body text-[10px] font-medium uppercase tracking-[0.2em] text-primary">
                {uploadedCount}/{MAX_IMAGES} Images
              </span>
            </div>

            {/* Primary Slot (Slot 0) */}
            <div
              role="button"
              tabIndex={0}
              aria-label="Upload primary product image"
              onClick={() => fileInputRefs.current[0]?.click()}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  fileInputRefs.current[0]?.click();
                }
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => handleDrop(0, e)}
              className={`group relative w-full aspect-[4/3] sm:aspect-[16/10] lg:aspect-auto lg:h-[clamp(270px,49vh,470px)] rounded bg-surface-container-low border transition-colors duration-200 flex flex-col items-center justify-center cursor-pointer overflow-hidden ${
                isDragging
                  ? 'border-primary bg-surface-container'
                  : primarySlot
                    ? 'border-outline-variant/80 hover:border-primary'
                    : 'border-dashed border-outline-variant hover:border-primary'
              }`}
            >
              <input
                ref={(el) => {
                  fileInputRefs.current[0] = el;
                }}
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => handleSlotFileChange(0, e)}
                className="hidden"
              />

              {primarySlot ? (
                <>
                  <img
                    src={primarySlot.previewUrl}
                    alt="Primary product preview"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    aria-label="Remove primary image"
                    onClick={(e) => handleRemoveImage(0, e)}
                    className="absolute top-2.5 right-2.5 w-7 h-7 rounded bg-surface-container-lowest/90 border border-outline-variant text-on-surface hover:text-primary hover:border-primary flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[15px]">
                      close
                    </span>
                  </button>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center text-center px-6 gap-2.5">
                  <span className="material-symbols-outlined text-2xl sm:text-3xl text-outline group-hover:text-primary transition-colors">
                    add_photo_alternate
                  </span>
                  <span className="font-headline text-base font-normal text-on-surface-variant group-hover:text-on-surface transition-colors">
                    Primary Editorial Frame
                  </span>
                  <span className="text-[11px] uppercase tracking-[0.16em] text-outline">
                    Drop or click to upload (up to 5)
                  </span>
                </div>
              )}
            </div>

            {/* Secondary Slots (Slots 1 - 4) */}
            <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
              {secondarySlots.map((slot, idx) => {
                const slotIndex = idx + 1;
                return (
                  <div
                    key={slotIndex}
                    role="button"
                    tabIndex={0}
                    aria-label={`Upload product image ${slotIndex + 1}`}
                    onClick={() => fileInputRefs.current[slotIndex]?.click()}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        fileInputRefs.current[slotIndex]?.click();
                      }
                    }}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => handleDrop(slotIndex, e)}
                    className="group relative aspect-square lg:aspect-auto lg:h-[clamp(68px,12.5vh,114px)] rounded bg-surface-container-low border border-outline-variant/80 hover:border-primary transition-colors duration-200 flex items-center justify-center cursor-pointer overflow-hidden"
                  >
                    <input
                      ref={(el) => {
                        fileInputRefs.current[slotIndex] = el;
                      }}
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleSlotFileChange(slotIndex, e)}
                      className="hidden"
                    />

                    {slot ? (
                      <>
                        <img
                          src={slot.previewUrl}
                          alt={`Product preview ${slotIndex + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          aria-label={`Remove image ${slotIndex + 1}`}
                          onClick={(e) => handleRemoveImage(slotIndex, e)}
                          className="absolute top-1 right-1 w-5 h-5 rounded bg-surface-container-lowest/90 border border-outline-variant text-on-surface hover:text-primary hover:border-primary flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[12px]">
                            close
                          </span>
                        </button>
                      </>
                    ) : (
                      <span className="material-symbols-outlined text-lg text-outline group-hover:text-primary transition-colors">
                        add
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Right Column: Minimal Form Fields */}
          <section className="lg:col-span-6 flex flex-col gap-5 lg:gap-6 lg:pl-6 xl:pl-8">
            <div className="border-b border-outline-variant/50 pb-3.5 space-y-1">
              <p className="font-body text-[10px] font-medium uppercase tracking-[0.22em] text-primary">
                Snitch Atelier
              </p>
              <h1 className="font-headline text-2xl sm:text-[28px] font-normal tracking-[-0.01em] text-on-surface">
                Create Product
              </h1>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="flex items-center gap-2 py-2 border-b border-error/50 text-error text-xs"
              >
                <span className="material-symbols-outlined text-[16px]">
                  error
                </span>
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div
                role="status"
                className="flex items-center gap-2 py-2 border-b border-emerald-700/50 text-emerald-700 text-xs"
              >
                <span className="material-symbols-outlined text-[16px]">
                  check_circle
                </span>
                <span>{successMsg}</span>
              </div>
            )}

            <div className="flex flex-col gap-4 lg:gap-5">
              {/* Product Title */}
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="product-title"
                  className="font-body text-[10px] font-medium uppercase tracking-[0.18em] text-on-surface-variant"
                >
                  Product Title
                </label>
                <input
                  id="product-title"
                  name="title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => {
                    setErrorMsg('');
                    setSuccessMsg('');
                    setTitle(e.target.value);
                  }}
                  placeholder="e.g. Atelier Silk-Linen Trench Coat"
                  className="w-full bg-surface-container-low border border-outline-variant/80 focus:border-primary focus:bg-surface-container-lowest focus:outline-none rounded px-4 py-3 text-sm sm:text-[15px] text-on-surface placeholder:text-outline/75 transition-colors duration-200"
                />
              </div>

              {/* Description */}
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="product-description"
                  className="font-body text-[10px] font-medium uppercase tracking-[0.18em] text-on-surface-variant"
                >
                  Description
                </label>
                <textarea
                  id="product-description"
                  name="description"
                  rows={4}
                  required
                  value={description}
                  onChange={(e) => {
                    setErrorMsg('');
                    setSuccessMsg('');
                    setDescription(e.target.value);
                  }}
                  placeholder="Detail the garment silhouette, fabric weight, tailoring finishes, and fit notes..."
                  className="w-full bg-surface-container-low border border-outline-variant/80 focus:border-primary focus:bg-surface-container-lowest focus:outline-none rounded px-4 py-3 text-sm sm:text-[15px] leading-relaxed text-on-surface placeholder:text-outline/75 resize-y lg:resize-none lg:h-[clamp(104px,17vh,156px)] transition-colors duration-200"
                />
              </div>

              {/* Price Amount & Price Currency */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2 flex flex-col gap-2">
                  <label
                    htmlFor="price-amount"
                    className="font-body text-[10px] font-medium uppercase tracking-[0.18em] text-on-surface-variant"
                  >
                    Price Amount
                  </label>
                  <input
                    id="price-amount"
                    name="priceAmount"
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={priceAmount}
                    onChange={(e) => {
                      setErrorMsg('');
                      setSuccessMsg('');
                      setPriceAmount(e.target.value);
                    }}
                    placeholder="0.00"
                    className="w-full bg-surface-container-low border border-outline-variant/80 focus:border-primary focus:bg-surface-container-lowest focus:outline-none rounded px-4 py-3 text-sm sm:text-[15px] text-on-surface placeholder:text-outline/75 transition-colors duration-200 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>

                <div className="sm:col-span-1 flex flex-col gap-2">
                  <label
                    htmlFor="price-currency"
                    className="font-body text-[10px] font-medium uppercase tracking-[0.18em] text-on-surface-variant"
                  >
                    Price Currency
                  </label>
                  <select
                    id="price-currency"
                    name="priceCurrency"
                    value={priceCurrency}
                    onChange={(e) => {
                      setErrorMsg('');
                      setSuccessMsg('');
                      setPriceCurrency(e.target.value);
                    }}
                    className="w-full bg-surface-container-low border border-outline-variant/80 focus:border-primary focus:bg-surface-container-lowest focus:outline-none rounded px-4 py-3 font-body text-sm font-medium tracking-[0.06em] text-on-surface transition-colors duration-200 cursor-pointer"
                  >
                    {CURRENCIES.map((currency) => (
                      <option
                        key={currency}
                        value={currency}
                        className="bg-surface-container-lowest text-on-surface"
                      >
                        {currency}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Submit CTA */}
            <div className="pt-1">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto bg-primary hover:bg-primary-container disabled:opacity-60 disabled:cursor-not-allowed text-on-primary font-body text-[11px] font-medium uppercase tracking-[0.16em] px-6 py-2.5 rounded transition-colors duration-200 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>
                  {isSubmitting ? 'Publishing...' : 'Publish Product'}
                </span>
                <span className="material-symbols-outlined text-[14px]">
                  arrow_forward
                </span>
              </button>
            </div>
          </section>
        </form>
      </main>
    </div>
  );
};

export default CreateProduct;

import { useEffect } from "react";
import { Link } from "react-router";
import { formatProductPrice } from "../../../utils/formatPrice";
import { getProductImages } from "../../../utils/getProductImages";

const BagDrawer = ({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
}) => {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totalAmount = items.reduce(
    (sum, item) => sum + Number(item.product?.price?.amount || 0) * item.quantity,
    0
  );
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const currency = items[0]?.product?.price?.currency || "INR";

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1c1614]/55 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <aside
        className="relative flex h-full w-full max-w-md flex-col bg-surface border-l border-outline-variant shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-outline-variant/60 px-6 py-5">
          <div>
            <p className="font-body text-[10px] font-medium uppercase tracking-[0.22em] text-primary">
              Snitch Atelier
            </p>
            <h2 className="font-headline text-2xl font-normal text-on-surface">
              Your Bag ({totalCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-outline-variant/70 text-on-surface hover:border-primary hover:text-primary transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12 space-y-3">
              <span className="material-symbols-outlined text-4xl text-outline/60">
                shopping_bag
              </span>
              <h3 className="font-headline text-xl text-on-surface">
                Your bag is empty
              </h3>
              <p className="font-body text-xs text-on-surface-variant max-w-xs">
                Explore the Atelier collection to add garments to your bag.
              </p>
            </div>
          ) : (
            items.map((item) => {
              const imgUrl = getProductImages(item.product)[0]?.url;
              return (
                <div
                  key={`${item.product?._id}-${item.size}`}
                  className="flex gap-4 pb-5 border-b border-outline-variant/40"
                >
                  <Link
                    to={`/products/${item.product?._id}`}
                    state={{ product: item.product }}
                    onClick={onClose}
                    className="h-24 w-20 shrink-0 overflow-hidden bg-surface-container-low border border-outline-variant/50"
                  >
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={item.product?.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-outline/50">
                        <span className="material-symbols-outlined text-xl">
                          checkroom
                        </span>
                      </div>
                    )}
                  </Link>

                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          to={`/products/${item.product?._id}`}
                          state={{ product: item.product }}
                          onClick={onClose}
                          className="font-headline text-base text-on-surface hover:text-primary transition-colors line-clamp-1"
                        >
                          {item.product?.title}
                        </Link>
                        <p className="font-body text-[11px] uppercase tracking-[0.16em] text-on-surface-variant mt-0.5">
                          Size: {item.size}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.product?._id, item.size)}
                        aria-label="Remove item"
                        className="text-outline hover:text-error transition-colors cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          delete
                        </span>
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="inline-flex items-center border border-outline-variant">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(
                              item.product?._id,
                              item.size,
                              item.quantity - 1
                            )
                          }
                          aria-label="Decrease quantity"
                          className="px-2.5 py-1 font-body text-xs text-on-surface hover:bg-surface-container-low cursor-pointer"
                        >
                          -
                        </button>
                        <span className="px-2.5 py-1 font-body text-xs text-on-surface">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(
                              item.product?._id,
                              item.size,
                              item.quantity + 1
                            )
                          }
                          aria-label="Increase quantity"
                          className="px-2.5 py-1 font-body text-xs text-on-surface hover:bg-surface-container-low cursor-pointer"
                        >
                          +
                        </button>
                      </div>

                      <span className="font-body text-xs font-medium text-on-surface">
                        {formatProductPrice({
                          amount:
                            Number(item.product?.price?.amount || 0) *
                            item.quantity,
                          currency: item.product?.price?.currency || "INR",
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-outline-variant/60 bg-surface-container-low/60 px-6 py-5 space-y-4">
            <div className="flex items-baseline justify-between">
              <span className="font-body text-[11px] uppercase tracking-[0.2em] text-on-surface-variant">
                Estimated Total
              </span>
              <span className="font-headline text-xl text-on-surface">
                {formatProductPrice({ amount: totalAmount, currency })}
              </span>
            </div>

            <button
              type="button"
              onClick={onCheckout}
              className="w-full bg-primary hover:bg-primary-container text-on-primary py-3.5 font-body text-[11px] font-medium uppercase tracking-[0.2em] transition-colors cursor-pointer"
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};

export default BagDrawer;

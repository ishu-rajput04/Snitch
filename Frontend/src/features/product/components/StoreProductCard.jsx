import { useNavigate } from "react-router";
import { formatProductPrice } from "../../../utils/formatPrice";
import { getProductImages } from "../../../utils/getProductImages";

const BADGES = ["Limited Batch", "New Arrival", "Atelier Exclusive"];

const StoreProductCard = ({
  product,
  index = 0,
  isWishlisted = false,
  onToggleWishlist,
  onAddToBag,
}) => {
  const navigate = useNavigate();
  const images = getProductImages(product);
  const primaryImage = images[0];
  const secondaryImage = images[1];
  const formattedPrice = formatProductPrice(product.price);
  const badge = BADGES[index % BADGES.length];

  const handleOpenDetails = () => {
    navigate(`/products/${product._id}`, { state: { product } });
  };

  return (
    <article
      onClick={handleOpenDetails}
      className="group cursor-pointer flex flex-col bg-surface-container-lowest border border-outline-variant/50 p-3.5 sm:p-4 transition-colors duration-300 hover:border-outline"
    >
      {/* Portrait Image Frame */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-surface-container-low">
        {primaryImage?.url ? (
          <>
            <img
              src={primaryImage.url}
              alt={primaryImage.alt || product.title}
              loading="lazy"
              className={`h-full w-full object-cover object-center transition-all duration-500 ease-out group-hover:scale-[1.03] ${
                secondaryImage?.url ? "group-hover:opacity-0" : ""
              }`}
            />
            {secondaryImage?.url && (
              <img
                src={secondaryImage.url}
                alt={secondaryImage.alt || `${product.title} alternate view`}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover object-center opacity-0 transition-all duration-500 ease-out group-hover:opacity-100 group-hover:scale-[1.04]"
              />
            )}
          </>
        ) : (
          <div className="flex h-full w-full items-center justify-center text-outline/50">
            <span className="material-symbols-outlined text-3xl">checkroom</span>
          </div>
        )}

        {/* Top-left Editorial Pill */}
        <span className="absolute left-3 top-3 bg-surface/95 backdrop-blur-sm px-2.5 py-1 font-body text-[10px] font-medium text-on-surface border border-outline-variant/40">
          {badge}
        </span>

        {/* Top-right Like Button */}
        {onToggleWishlist && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(product._id);
            }}
            aria-label={isWishlisted ? "Remove from liked" : "Like piece"}
            className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-sm transition-all duration-200 cursor-pointer ${
              isWishlisted
                ? "bg-primary text-on-primary border-primary opacity-100"
                : "bg-surface/90 text-on-surface border-outline-variant/50 opacity-0 group-hover:opacity-100 hover:border-primary hover:text-primary"
            }`}
          >
            <span
              className="material-symbols-outlined text-[15px]"
              style={
                isWishlisted
                  ? { fontVariationSettings: "'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24" }
                  : undefined
              }
            >
              favorite
            </span>
          </button>
        )}

        {/* Hover View Details Bar */}
        <div className="absolute inset-x-3 bottom-3 translate-y-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation(); 
              handleOpenDetails();
            }}
            className="w-full flex items-center justify-between bg-surface/95 hover:bg-on-surface hover:text-surface text-on-surface backdrop-blur-md px-3.5 py-2.5 border border-outline-variant/60 font-body text-[10px] font-medium uppercase tracking-[0.2em] transition-colors cursor-pointer"
          >
            <span>View Details</span>
            <span className="material-symbols-outlined text-[14px]">
              arrow_forward
            </span>
          </button>
        </div>
      </div>

      {/* Card Details + Add to Bag */}
      <div className="pt-4 flex flex-col gap-3 flex-1 justify-between">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-body text-[10px] font-medium uppercase tracking-[0.18em] text-on-surface-variant">
              Ready-to-Wear
            </span>
            <span className="font-body text-xs font-medium text-on-surface">
              {formattedPrice}
            </span>
          </div>
          <h3 className="font-headline text-[17px] font-normal text-on-surface leading-snug line-clamp-1 group-hover:text-primary transition-colors">
            {product.title}
          </h3>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (onAddToBag) {
              onAddToBag(product, "M", 1);
            } else {
              handleOpenDetails();
            }
          }}
          className="w-full border border-outline-variant/80 bg-transparent hover:bg-on-surface hover:text-surface hover:border-on-surface text-on-surface py-2.5 font-body text-[11px] font-medium tracking-[0.12em] transition-colors cursor-pointer"
        >
          Add to Bag
        </button>
      </div>
    </article>
  );
};

export default StoreProductCard;

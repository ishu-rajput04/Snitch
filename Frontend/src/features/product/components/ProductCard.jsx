import { getProductImages } from "../../../utils/getProductImages";

const ProductCard = ({ product, onView, onEdit, onDelete }) => {
  const price = product.price?.amount
    ? new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: product.price?.currency || "INR",
      }).format(product.price.amount)
    : "–";

  const thumbnailImage = getProductImages(product)[0];
  const thumbnail = thumbnailImage?.url;
  const thumbnailAlt = thumbnailImage?.alt || product.title;

  return (
    <div className="rounded-lg border border-outline-variant bg-surface-container-lowest hover:border-primary/50 transition-all duration-200 group">
      <div className="relative aspect-[4/5] sm:aspect-auto sm:h-48 overflow-hidden rounded-t-lg bg-surface-container-low">
        {thumbnail ? (
          <img
            src={thumbnail}
            alt={thumbnailAlt}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="material-symbols-outlined text-2xl text-outline/50">
              image
            </span>
          </div>
        )}
      </div>
      <div className="p-4 flex flex-col gap-3">
        <div className="flex items-start justify-between">
          <h3 className="font-body text-sm font-medium text-on-surface line-clamp-2 leading-snug">
            {product.title}
          </h3>
          <button
            onClick={onEdit}
            className="p-1.5 text-outline/60 hover:text-primary hover:cursor-pointer transition-colors"
            aria-label="Edit product"
          >
            <span className="material-symbols-outlined text-[16px]">edit</span>
          </button>
        </div>
        <p className="font-body text-xs text-on-surface-variant line-clamp-1">
          {product.description || "No description"}
        </p>
        <div className="mt-auto flex items-center justify-between pt-3 border-t border-outline-variant/50">
          <span className="font-headline text-sm font-normal text-on-surface">
            {price}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onView();
              }}
              // className="p-1.5 rounded bg-surface-container-low border border-outline-variant text-on-surface hover:bg-surface-container hover:text-primary transition-colors"
              // aria-label="View product"
            >
              <span className="material-symbols-outlined text-[10px]">visibility</span>
            </button>
            <button
              onClick={onDelete}
              className="p-1.5  border-outline-variant text-error hover:cursor-pointer active:scale-95 hover:text-error transition-colors"
              aria-label="Delete product" 
            >
              <span className="material-symbols-outlined text-[14px]">delete</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;

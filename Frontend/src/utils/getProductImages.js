export const getProductImages = (product) => {
  const productImages = Array.isArray(product?.images) ? product.images : [];
  const variantImages = Array.isArray(product?.variants)
    ? product.variants.flatMap((variant) =>
        Array.isArray(variant?.images) ? variant.images : []
      )
    : [];
  const seenUrls = new Set();

  return [...productImages, ...variantImages]
    .filter((image) => {
      if (typeof image?.url !== "string") return false;
      const url = image.url.trim();
      if (!url || seenUrls.has(url)) return false;
      seenUrls.add(url);
      return true;
    })
    .map((image) => ({ ...image, url: image.url.trim() }));
};

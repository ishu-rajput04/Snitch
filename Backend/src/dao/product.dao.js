import pdtModel from "../models/product.model.js"

export const stockOfVariant = async (productId, variantId) => {
    const product = await pdtModel.findOne({
        _id: productId,
        "variants._id": variantId
    })

    const stock = product.variants.find(variant => variant._id.toString() === variantId).stock
    
    return stock
}
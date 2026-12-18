import cartModel from "../models/cart.model.js";
import pdtModel from "../models/product.model.js";

export const addPdtToCartController = async (req, res) => {

    const { productId, variantId } = req.params
    console.log(productId, variantId)
    const { quantity } = req.body

    const product = await pdtModel.findOne({
        _id: productId,
        "variants._id": variantId
    })

    if (!product) {
        return res.status(404).json({
            message: "product or variant not found.",
            success: false,
        })
    }

    const cart = (await cartModel.findOne({ user: req.user._id })) || (await cartModel.create({ user: req.user._id }))

    const isPdtAlreadyInCart = cart.items.some(item => item.product.toString() === productId && item.variant.toString() === variantId)

    if (isPdtAlreadyInCart) {

        const quantityInCart = await cart.items.find(item => item.product.toString() === productId && item.variant?.toString() === variantId)

        if (quantityInCart + quantity > product.variants.stock) {
            return res.status(400).json({
                message: `only ${stock} items is left in stock and you already have ${quantityInCart} in your cart.`,
                success: false,
            })
        }

        await cartModel.findOneAndUpdate(
            { user: req.user._id, },
            { $inc: { "items.$.quantity": quantity } },
            { new: true }
        )

        return res.status(200).json({
            message: "cart updated successfully.",
            success: true
        })

    }

    if (quantity > product.variants.stock) {
        return res.status(400).json({
            message: `only ${product.variants.stock} items is left in stock. `,
            success: false
        })
    }

    cart.items.push({
        product: productId,
        variant: variantId,
        quantity,
        price: product.variants.find(variant => variant._id.toString() === variantId).price
    })

    await cart.save()

    return res.status(200).json({
        message: "product added to cart successfully.",
        success: true
    })
} 
import pdtModel from "../models/product.model.js"
import { uploadFile } from "../services/imageKit.service.js"

export const addProduct = async (req, res) => {
    const { title, description, priceAmount, priceCurrency } = req.body
    const seller = req.user

    const images = await Promise.all(req.files.map(async (file) => {
        const uploadedImage = await uploadFile({
            buffer: file.buffer,
            fileName: file.originalname
        })
        return {
            url: uploadedImage.url,
            alt: file.originalname
        };
    }))

    const product = await pdtModel.create({
        title,
        description,
        price: {
            amount: priceAmount,
            currency: priceCurrency
        },
        images,
        seller: seller._id
    })

    res.status(201).json({
        message: "Product added successfully.",
        success: true,
        product
    })
}

export const getSellerProduct = async (req, res) => {

    const seller = req.user

    const allPdt = await pdtModel.find({
        seller: seller._id
    })
    res.status(200).json({
        message: "All products fetched successfully.",
        success: true,
        products: allPdt
    })
}

export const getAllPdts = async (req, res) => {
    const products = await pdtModel.find()

    return res.status(200).json({
        message: "products fetched successfully.",
        success: true,
        products: products
    })
}

export const getProductDetail = async (req, res) => {

    const { productId } = req.params

    const prodcutDetails = await pdtModel.findById(productId)

    return res.status(200).json({
        message: "product details fetched successfully.",
        success: true,
        product: prodcutDetails
    })
}


export const addPdtVariants = async (req, res) => {
    const { productId } = req.params
    const { variants } = req.body

    if (!Array.isArray(variants)) {
        return res.status(400).json({
            message: "Variants must be provided as an array.",
            success: false
        })
    }

    const hasInvalidImageUrl = variants.some((variant) =>
        !Array.isArray(variant?.images) ||
        variant.images.some((image) => typeof image?.url !== "string" || !image.url.trim())
    )

    if (hasInvalidImageUrl) {
        return res.status(400).json({
            message: "Each variant must include image URLs.",
            success: false
        })
    }

    const product = await pdtModel.findOne({
        _id: productId,
        seller: req.user._id
    })

    if (!product) {
        return res.status(404).json({
            message: "Product not found.",
            success: false
        })
    }

    product.variants = variants
    await product.save()

    console.log(product)
    return res.status(200).json({
        message: "Product variants updated successfully.",
        success: true,
        product
    })
}


import { body, validationResult } from "express-validator"

function validateRequest(req, res, next) {
    const errors = validationResult(req)
    if (!errors.isEmpty) {
        return res.status(400).json({
            errors: errors.array()
        })
    };
    next()
}

export const validationAddProduct = [
    body("name").isString().notEmpty().withMessage("Product name is required"),
    body("description").isString().notEmpty().withMessage("Product description is required"),
    body("priceAmount").isFloat({ gt: 0 }).withMessage("Product price amount must be a positive number"),
    body("priceCurrency").isString().notEmpty().withMessage("Product price currency is required"),
    validateRequest
]
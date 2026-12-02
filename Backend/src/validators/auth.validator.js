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


export const validationRegisterUser = [
    body("fullname").isString().notEmpty().withMessage("Fullname is required"),
    body("email").isEmail().withMessage("Email is required"),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters long"),
    body("contact").matches(/^[0-9]{10}$/).withMessage("Contact must be 10 digits long"),
    body("isSeller").isBoolean().notEmpty().withMessage("Role is required"),
    validateRequest
]

export const validationLoginUser = [
    body("email").isEmail().withMessage("Email is required"),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters long"),
    validateRequest
]
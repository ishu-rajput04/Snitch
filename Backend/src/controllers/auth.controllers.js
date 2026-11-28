import userModel from "../models/auth.model.js"
import jwt from "jsonwebtoken"
import { CONFIG } from "../config/config.js"

async function sendTokenResponse(user, res, message) {
    const token = jwt.sign({
        id: user._id,
    }, CONFIG.JWT_SECRET, {
        expiresIn: "7d"
    })
    res.cookie("token", token)

    res.status(201).json({
        message,
        success: true,
        user: {
            fullname: user.fullname,
            email: user.email,
            contact: user.contact,
            role: user.role,
        }
    })
}

export async function registerController(req, res) {
    const { fullname, password, email, contact, role } = req.body
    // check user exist or not

    try {
        const isUser = await userModel.findOne({
            $or: [
                { email },
                { contact }
            ]
        })

        if (isUser) {
            return res.status(400).json({
                success: false,
                message: `user already exist with this ${isUser.email == email ? "email." : "contact."}`
            })
        }

        const user = await userModel.create({
            fullname, contact, email, password, role: isSeller ? "seller" : "buyer"
        })

        await sendTokenResponse(user, res, "successfully registered")

    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: "server error."
        })
    }


}
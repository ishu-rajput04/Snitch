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
    const { fullname, password, email, contact, isSeller = false } = req.body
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

export async function loginController(req, res) {

    const { email, password } = req.body

    try {
        const isUser = await userModel.findOne({ email })

        if (!isUser) {
            return res.status(400).json({
                success: false,
                message: "user not registered with this email."
            })
        }

        if (!isUser.password) {
            return res.status(400).json({
                success: false,
                message: "This account uses Google sign-in."
            })
        }

        // check password
        const isPswdMatch = await isUser.comparePswd(password)

        if (!isPswdMatch) {
            return res.status(400).json({
                success: false,
                message: "password is incorrect."
            })
        }

        await sendTokenResponse(isUser, res, "user login successfully.")

    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: "server error"
        })
    }
}

export async function googleCallback(req, res) {
    const { id, emails, displayName, photos } = req.user;
    const email = emails[0].value;
    const profilePic = photos[0].value;
    let user = await userModel.findOne({
        email
    })

    if (!user) {
        user = userModel.create({
            email,
            googleId: id,
            fullname: displayName,
        })
    }

    const token = jwt.sign({
        id: user._id
    }, CONFIG.JWT_SECRET, {
        expiresIn: "7d"
    })

    res.cookie("token", token)

    res.redirect("http://localhost:5173/")
}

export async function getMeController(req, res) {
    const user = req.user
    res.status(200).json({
        success: true,
        message: "user fetched successfully.",
        user:{
            name:user.fullname,
            email:user.email,
            contact:user.contact,
            role:user.role
        }
    })
}
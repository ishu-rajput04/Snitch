import jwt from "jsonwebtoken";
import { CONFIG } from '../config/config.js'
import userModel from '../models/auth.model.js'


// authenticate user 
export const authenticateUser = async (req, res, next) => {
    const token = req.cookies.token

    if (!token) {
        return res.status(401).json({ message: "unauthorized token not found" })
    }

    try {
        const decoded = jwt.verify(token, CONFIG.JWT_SECRET)
        const user = await userModel.findById(decoded.id)
        if (!user) {
            return res.status(400).json({
                message: "unauthorized user not found."
            })
        }

        req.user = user
        next()
    } catch (error) {
        console.log(error)
        return res.status(401).json({ message: "unauthorized" })
    }
}

export const authenticateSeller = async (req, res, next) => {
    const token = req.cookies.token
    if (!token) {
        return res.status(401).json({ message: "unauthorized token not found." })
    }

    try {
        const decoded = jwt.verify(token, CONFIG.JWT_SECRET)

        const user = await userModel.findById(decoded.id)

        if (!user) {
            return res.status(400).json({ message: "unauthorized user not found." })
        }

        if (user.role !== "seller") {
            return res.status(403).json({ message: "forbidden" })
        }
        req.user = user;
        next();
    }
    catch (err) {
        console.log(err)
        return res.status(401).json({ message: "unauthorized" })
    }


}
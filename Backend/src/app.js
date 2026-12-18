import express from "express"

import authRouter from "./routes/auth.route.js"
import pdtRouter from "./routes/product.route.js"
import cartRouter from "./routes/cart.route.js"

import morgan from "morgan"
import cookieParser from "cookie-parser"
import CORS from 'cors'
import passport from "passport"
import { Strategy as GoogrlStrategy } from "passport-google-oauth20"
import { CONFIG } from "./config/config.js"

const app = express()

app.use(express.json())
app.use(morgan("dev"))
app.use(cookieParser())

app.use(passport.initialize())

passport.use(new GoogrlStrategy({
    clientID: CONFIG.GOOGLE_CLIENT_ID,
    clientSecret: CONFIG.GOOGLE_CLIENT_SECRET,
    callbackURL: CONFIG.GOOGLE_CALLBACK_URL
}, async (accessToken, refreshToken, profile, done) => {
    try {
        return done(null, profile)
    } catch (error) {
        return done(error)
    }
}));

// health
app.get("/", (req, res) => {
    res.status(200).json({
        status: "ok"
    })
})

// CORS policy
app.use(CORS({
    origin: "http://localhost:5173",
    credentials: true
}))


app.use("/api/auth", authRouter)

app.use("/api/products", pdtRouter)

app.use("/api/cart", cartRouter)

export default app
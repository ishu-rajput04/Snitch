import express from "express"
import authRouter from "./routes/auth.route.js"
import morgan from "morgan"
import cookieParser from "cookie-parser"
import CORS from 'cors'
import passport from "passport"
import { Strategy as GoogrlStrategy } from "passport-google-oauth20"
import { CONFIG } from "./config/config.js"
import userModel from "./models/auth.model.js"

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
        const email = profile.emails?.[0]?.value
        if (!email || profile._json.email_verified !== true) {
            return done(null, false)
        }

        let user = await userModel.findOne({ googleId: profile.id })
        if (!user) {
            user = await userModel.findOne({ email })
            if (user) {
                user.googleId = profile.id
                await user.save()
            } else {
                user = await userModel.create({
                    fullname: profile.displayName || email.split("@")[0],
                    email,
                    googleId: profile.id,
                })
            }
        }

        return done(null, user)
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

export default app
import { Router } from "express";
import { googleCallback, loginController, registerController } from "../controllers/auth.controllers.js";
import { validationLoginUser, validationRegisterUser } from "../validators/auth.validator.js";
import passport from "passport";
import { CONFIG } from "../config/config.js";

const authRouter = Router()

authRouter.post("/register", validationRegisterUser, registerController)

authRouter.post("/login", validationLoginUser, loginController)

authRouter.get("/google", passport.authenticate('google',
    { scope: ['profile', 'email'] })
)

authRouter.get("/google/callback", passport.authenticate('google',
    {
        session: false,
        failureRedirect: `${CONFIG.FRONTEND_URL}/login?error=google_auth_failed`
    }),
    googleCallback
)
export default authRouter
import { Router } from "express";
import { getMeController, googleCallback, loginController, registerController } from "../controllers/auth.controller.js";
import { validationLoginUser, validationRegisterUser } from "../validators/auth.validator.js";
import passport from "passport";
import { CONFIG } from "../config/config.js";
import { authenticateUser } from "../middlewares/auth.middleware.js";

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

/* 
@route   GET /auth/getme
@desc    Get current authenticated user
@access  private
 */

authRouter.get("/getme", authenticateUser, getMeController)
export default authRouter
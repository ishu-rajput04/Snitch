import { Router } from "express";
import { loginController, registerController } from "../controllers/auth.controllers.js";
import { validationLoginUser, validationRegisterUser } from "../validators/auth.validator.js";
const authRouter = Router()

authRouter.post("/register", validationRegisterUser, registerController)
authRouter.post("/login", validationLoginUser, loginController)

export default authRouter
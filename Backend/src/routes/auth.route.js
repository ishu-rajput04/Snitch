import { Router } from "express";
import { registerController } from "../controllers/auth.controllers.js";
import { validationRegisterUser } from "../validators/auth.validator.js";
const authRouter = Router()

authRouter.post("/register", validationRegisterUser, registerController)

export default authRouter
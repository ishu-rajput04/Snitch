import express from "express"
import { authenticateUser } from "../middlewares/auth.middleware.js"
import { validationAddToCart } from "../validators/cart.validator.js"
import { addPdtToCartController } from "../controllers/cart.controller.js"

const router = express.Router()


/* 
@route   POST api/cart/add/:productId/:variantId
@desc    Add product to cart
@access  private
*/

router.post("/add/:productId/:variantId", authenticateUser, validationAddToCart, addPdtToCartController)


export default router
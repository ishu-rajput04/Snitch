import { Router } from 'express'
import { authenticateSeller } from '../middlewares/auth.middleware.js'
import { addProduct } from '../controllers/product.controller.js'
import { validationAddProduct } from '../validators/product.validator.js'
import multer from "multer"

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024
    }
})

const router = Router()


router.post("/", authenticateSeller, validationAddProduct, upload.array("images", 7), addProduct)

export default router
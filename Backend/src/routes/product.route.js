import { Router } from 'express'
import { authenticateSeller } from '../middlewares/auth.middleware.js'
import { addPdtVariants, addProduct, getAllPdts, getProductDetail, getSellerProduct } from '../controllers/product.controller.js'
import { validationAddProduct } from '../validators/product.validator.js'
import multer from "multer"

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 10 * 1024 * 1024
    }
})

const router = Router()

/* @route POST /api/products
 * @desc Add a new product
 * @access Private (Seller only)
 */
router.post("/", authenticateSeller, upload.array("images", 7), validationAddProduct, addProduct)

/* @route GET /api/products
 * @desc Get all seller products
 * @access Private (Seller only)
 */
router.get("/seller/getproduct", authenticateSeller, getSellerProduct)

/* @route GET /api/products
 * @desc Get all products
 * @access public
 */
router.get("/", getAllPdts)

/* @route GET /api/products/prodcutDetails
 * @desc Get products details
 * @access public
 */
router.get("/:productId", getProductDetail)

/* @route POST /api/products/:productId/variants
 * @desc update product variants
 * @access Private (Seller only)
*/

router.post("/:productId/variants", authenticateSeller, addPdtVariants)

export default router 
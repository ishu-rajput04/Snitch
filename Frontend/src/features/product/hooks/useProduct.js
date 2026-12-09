import { createProduct, getAllProducts, getPdtDetail, getSellerProduct } from "../services/product.service";
import { useDispatch } from 'react-redux'
import { setAllProducts, setSellerProducts } from "../state/product.slice";

export const useProduct = () => {
    const dispatch = useDispatch()

    async function handleCreateProduct(formData) {
        const data = await createProduct(formData)
        return data.product
    }

    async function handleGetSellerProduct() {
        const data = await getSellerProduct()
        dispatch(setSellerProducts(data.products))
        return data.products
    }

    async function handleGetAllProducts() {
        const data = await getAllProducts()
        dispatch(setAllProducts(data.products))
    }

    async function handleGetPdtDetail(productId) {
        const data = await getPdtDetail(productId)
        return data.product
    }

    return { handleCreateProduct, handleGetSellerProduct, handleGetAllProducts, handleGetPdtDetail }
}


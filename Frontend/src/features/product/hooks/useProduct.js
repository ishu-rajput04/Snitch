import { createProduct, getAllProducts, getPdtDetail, getSellerProduct, updateProduct } from "../services/product.service";
import { useCallback } from "react";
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

    const handleGetPdtDetail = useCallback(async (productId) => {
        const data = await getPdtDetail(productId)
        return data.product
    }, [])

    const handleGetProductDetail = useCallback(async (productId) => {
        return handleGetPdtDetail(productId)
    }, [handleGetPdtDetail])

    async function handleUpdateProduct(productId, productData) {
        const data = await updateProduct(productId, productData)
        return data.product
    }


    return { handleCreateProduct, handleGetSellerProduct, handleGetAllProducts, handleGetPdtDetail, handleGetProductDetail, handleUpdateProduct }
}


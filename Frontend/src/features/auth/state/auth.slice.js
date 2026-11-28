import { createSlice } from "@reduxjs/toolkit";

const authSlice = createSlice({
    name: "auth",
    user: null,
    loading: false,
    user: null,
    errors: null,

    reducers: {
        setUser: (state, action) => {
            state.user = action.payload
        },
        setLoading: (state, action) => {
            state.loading = action.payload
        },
        setErrors: (state, action) => {
            state.errors = action.payload
        }
    }
})

export const { setErrors, setLoading, setUser } = authSlice.actions
export default authSlice.reducer
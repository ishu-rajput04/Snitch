import { createBrowserRouter } from "react-router";
import Login from "../features/auth/pages/Login";
import Register from "../features/auth/pages/Register";
import CreateProduct from "../features/product/pages/CreateProduct";
import Dashboard from "../features/product/pages/Dashboard";

export const routes = createBrowserRouter([
  {
    path: "/",
    element: <h1>Snitch home</h1>,
  },
  {
    path: "/register",
    element: <Register />,
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/seller",
    children: [
      { path: "create-product", element: <CreateProduct /> },
      { path: "dashboard", element: <Dashboard /> },
    ],
  },
]);

import React, { useEffect } from "react";
import "./App.css";
import { routes } from "./app.routes";
import { RouterProvider } from "react-router";
import { useAuth } from "../features/auth/hooks/useAuth";
import { useSelector } from "react-redux";

const App = () => {
  const { handleGetMe } = useAuth();

  const user = useSelector((state) => state.auth.user);

  useEffect(() => {
    handleGetMe();
  }, []);

  return (
    <>
      <RouterProvider router={routes} />
    </>
  );
};

export default App;

import { createBrowserRouter } from 'react-router';
import Login from '../features/auth/pages/Login';
import Register from '../features/auth/pages/Register';

export const routes = createBrowserRouter([
  {
    path: '/',
    element: <h1>Snitch home</h1>,
  },
  {
    path: '/register',
    element: <Register />,
  },
  {
    path: '/login',
    element: <Login />,
  },
]);

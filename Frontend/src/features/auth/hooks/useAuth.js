import { setLoading, setUser } from '../state/auth.slice';
import { getMe, login, register } from '../service/auth.api';
import { useDispatch } from 'react-redux';

export const useAuth = () => {
  const dispatch = useDispatch();

  async function handleRegister({
    fullname,
    email,
    contact,
    password,
    isSeller = false,
  }) {
    const data = await register({
      fullname,
      email,
      contact,
      password,
      isSeller,
    });
    console.log(data)
    dispatch(setUser(data.user));
  }

  async function handleLogin({ email, password }) {
    const data = await login({ email, password });
    dispatch(setUser(data.user));
    return data.user
  }

  async function handleGetMe() {
    try {
      dispatch(setLoading(true))
      const data = await getMe()
      dispatch(setUser(data.user))
    } catch (err) {
      console.log(err)
    }
    finally{
      dispatch(setLoading(false))
    }
  }

  function handleLogout() {
    dispatch(setUser(null));
  }

  return { handleRegister, handleLogin, handleGetMe, handleLogout };
};

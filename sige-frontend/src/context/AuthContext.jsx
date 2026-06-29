import { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Recupera token do localStorage no carregamento da aplicação
    const token = localStorage.getItem('token');
    const tipo = localStorage.getItem('tipo');
    const nome = localStorage.getItem('nome');

    if (token && tipo) {
      setUser({ token, tipo, nome });

      // Configura axios globalmente
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
  }, []);

  const login = async (email, senha) => {
    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', { email, senha });

      const { token, tipo, nome } = res.data;

      setUser({ tipo, nome, token });
      localStorage.setItem('token', token);
      localStorage.setItem('tipo', tipo);
      localStorage.setItem('nome', nome);

      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      // Redirecionamento conforme tipo
      switch (tipo) {
        case 'professor':
          navigate('/painel-professor');
          break;
        case 'administrativo_financeiro':
          navigate('/painel-admin-financeiro');
          break;
        case 'direcao':
          navigate('/painel-direcao');
          break;
        case 'admin_sistema':
          navigate('/painel-admin');
          break;
        default:
          navigate('/login');
      }
    } catch (err) {
      throw err.response?.data?.msg || 'Erro ao fazer login';
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('tipo');
    localStorage.removeItem('nome');
    delete axios.defaults.headers.common['Authorization'];
    navigate('/login');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

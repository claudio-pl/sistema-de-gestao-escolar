import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function PrivateRoute({ children, allowedRoles }) {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" />; // Não logado
  if (!allowedRoles.includes(user.tipo)) return <Navigate to="/login" />; // Tipo não permitido

  return children;
}

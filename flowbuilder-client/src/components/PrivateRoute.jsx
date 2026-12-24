import { Navigate } from 'react-router-dom';

export default function PrivateRoute({ children }) {
  const token = localStorage.getItem('token');
  // If there is a token, render the protected component. Otherwise, kick to login.
  return token ? children : <Navigate to="/login" replace />;
}
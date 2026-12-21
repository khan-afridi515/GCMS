import { Navigate } from 'react-router-dom'

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('accessToken');

  console.log("token", token);

  return token ? children : <Navigate to="/login" replace />
}

export default ProtectedRoute

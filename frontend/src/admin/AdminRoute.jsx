import { Navigate } from 'react-router-dom'

// Blocks access to /admin/* unless the logged-in user has role: 'admin'
export default function AdminRoute({ children }) {
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  if (!user || user.role !== 'admin') {
    return <Navigate to="/login" replace />
  }

  return children
}
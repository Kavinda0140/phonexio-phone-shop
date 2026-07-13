import './App.css'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { CartProvider } from './context/CartContext'
import MainLayout from './layouts/MainLayout'
import Home from './pages/Home'
import About from './pages/About'
import MyAccount from './pages/MyAccount'
import PrivacyPolicy from './pages/PrivacyPolicy'
import TermsOfService from './pages/TermsOfService'
import FAQ from './pages/FAQ'
import Products from './pages/Products'
import MyOrders from './pages/MyOrders'
import ProductDetail from './pages/ProductDetail'
import Contact from './pages/Contact'
import Login from './pages/Login'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import ScrollToTop from './components/ScrollToTop'

// ── Admin ────────────────────────────────────────────────────────────────────
import AdminRoute from './admin/AdminRoute'
import AdminLayout from './admin/AdminLayout'
import Dashboard from './admin/Dashboard'
import AddPhone from './admin/AddPhone'
import ManagePhones from './admin/ManagePhones'
import EditPhone from './admin/EditPhone'
import Users from './admin/Users'
import Messages from './admin/Messages'
import Orders from './admin/Orders'
import Settings from './admin/Settings'

function App() {
  return (
    <CartProvider>
      <Router>
        <ScrollToTop />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />

          {/* ── Customer-facing site ── */}
          <Route path="/" element={<MainLayout />}>
            <Route index element={<Home />} />
            <Route path="about" element={<About />} />
            <Route path="/my-account" element={<MyAccount />} />
            <Route path="privacy-policy" element={<PrivacyPolicy />} />
            <Route path="terms-of-service" element={<TermsOfService />} />
            <Route path="faq" element={<FAQ />} />
            <Route path="products" element={<Products />} />
            <Route path="/my-orders" element={<MyOrders />} />
            <Route path="products/:id" element={<ProductDetail />} />
            <Route path="contact" element={<Contact />} />
            <Route path="cart" element={<Cart />} />
            <Route path="checkout" element={<Checkout />} />
          </Route>

          {/* ── Admin dashboard (protected, role: admin only) ── */}
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminLayout />
              </AdminRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="add-phone" element={<AddPhone />} />
            <Route path="phones" element={<ManagePhones />} />
            <Route path="manage-phones" element={<Navigate to="/admin/phones" replace />} />
            <Route path="edit-phone/:id" element={<EditPhone />} />
            <Route path="users" element={<Users />} />
            <Route path="orders" element={<Orders />} />
            <Route path="messages" element={<Messages />} />
            <Route path="settings" element={<Settings />} />
            {/* Add more admin pages later: phones, orders, users, settings */}
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </CartProvider>
  )
}

export default App
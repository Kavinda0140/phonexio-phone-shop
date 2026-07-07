import { createContext, useContext, useState, useEffect } from 'react'

const CartContext = createContext()
const API = 'http://localhost:5000/api/cart'

// Maps a backend cart item (Mongo shape) to the frontend shape used across the app
function mapCartItem(item) {
  return {
    id: item.productId,
    name: item.name,
    brand: item.brand,
    price: item.price,
    image: item.image,
    quantity: item.quantity,
    color: item.color || '',
    storage: item.storage || '',
    specs: item.specs || [],
  }
}

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([])
  const [loading, setLoading] = useState(false)

  const getToken = () => localStorage.getItem('token')

  // ── Fetch cart from backend whenever app loads / user logs in ──────────────
  const fetchCart = async () => {
  const token = getToken()
  if (!token) {
    setCartItems([])
    return
  }

  try {
    setLoading(true)
    const res = await fetch(API, {
      headers: { Authorization: `Bearer ${token}` },
    })
    const data = await res.json()
    if (res.ok) {
      setCartItems(data.items.map(mapCartItem)) // 👈 wenas kaḷа
    }
  } catch (err) {
    console.error('Failed to fetch cart:', err)
  } finally {
    setLoading(false)
  }
}

  useEffect(() => {
    fetchCart()
  }, [])

  // ── Add item to cart (calls backend) ────────────────────────────────────────
  const addToCart = async (product) => {
  const token = getToken()
  if (!token) return

  try {
    const res = await fetch(API, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        productId: product.id,
        name: product.name,
        brand: product.brand,
        price: product.price,
        image: product.image,
        quantity: 1,
        color: product.color || '',
        storage: product.storage || '',
        specs: product.specs || [],
      }),
    })
    const data = await res.json()
    if (res.ok) {
      setCartItems(data.items.map(mapCartItem)) // 👈 wenas kaḷа
    }
  } catch (err) {
    console.error('Failed to add to cart:', err)
  }
}

  // ── Remove item from cart ───────────────────────────────────────────────────
  const removeFromCart = async (id) => {
    const token = getToken()
    if (!token) return

    try {
      const res = await fetch(`${API}/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (res.ok) {
        const mapped = data.items.map(item => ({
          id: item.productId,
          name: item.name,
          brand: item.brand,
          price: item.price,
          image: item.image,
          quantity: item.quantity,
        }))
        setCartItems(mapped)
      }
    } catch (err) {
      console.error('Failed to remove from cart:', err)
    }
  }

  // ── Update item quantity ────────────────────────────────────────────────────
  const updateQuantity = async (id, quantity) => {
    const token = getToken()
    if (!token) return

    try {
      const res = await fetch(`${API}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ quantity }),
      })
      const data = await res.json()
      if (res.ok) {
        const mapped = data.items.map(item => ({
          id: item.productId,
          name: item.name,
          brand: item.brand,
          price: item.price,
          image: item.image,
          quantity: item.quantity,
        }))
        setCartItems(mapped)
      }
    } catch (err) {
      console.error('Failed to update quantity:', err)
    }
  }

  // ── Clear entire cart ───────────────────────────────────────────────────────
  const clearCart = async () => {
    const token = getToken()
    if (!token) return

    try {
      const res = await fetch(API, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        setCartItems([])
      }
    } catch (err) {
      console.error('Failed to clear cart:', err)
    }
  }

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0)
  const totalPrice = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)

  return (
    <CartContext.Provider value={{
      cartItems,
      loading,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      fetchCart,
      totalItems,
      totalPrice,
    }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  return useContext(CartContext)
}
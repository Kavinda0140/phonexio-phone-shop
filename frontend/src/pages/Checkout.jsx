import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import './Checkout.css'
import { generateReceiptPDF } from '../utils/generateReceipt'

const API = 'http://localhost:5000/api/orders'

// ── Step indicator ────────────────────────────────────────────────────────────
function StepBar({ step }) {
  const steps = ['Shipping', 'Review', 'Payment']
  return (
    <div className="co-steps">
      {steps.map((s, i) => (
        <div key={s} className="co-steps__item">
          <div className={`co-steps__circle ${step > i ? 'co-steps__circle--done' : step === i ? 'co-steps__circle--active' : ''}`}>
            {step > i
              ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
              : i + 1
            }
          </div>
          <span className={`co-steps__label ${step === i ? 'co-steps__label--active' : ''}`}>{s}</span>
          {i < steps.length - 1 && (
            <div className={`co-steps__line ${step > i ? 'co-steps__line--done' : ''}`} />
          )}
        </div>
      ))}
    </div>
  )
}

// ── Step 1: Shipping ──────────────────────────────────────────────────────────
function ShippingStep({ data, onChange, onNext }) {
  const [errors, setErrors] = useState({})

  const validatePhone = (phone) => {
    if (!phone.trim()) return 'Required'
    if (!/^0[0-9]{9}$/.test(phone.trim())) return 'Enter a valid 10-digit number starting with 0'
    return ''
  }

  const validate = () => {
    const e = {}
    if (!data.firstName.trim()) e.firstName = 'Required'
    if (!data.lastName.trim()) e.lastName = 'Required'
    const phoneMsg = validatePhone(data.phone)
    if (phoneMsg) e.phone = phoneMsg
    if (!data.address.trim()) e.address = 'Required'
    if (!data.city.trim()) e.city = 'Required'
    if (!data.postalCode.trim()) e.postalCode = 'Required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handlePhoneBlur = () => {
    const msg = validatePhone(data.phone)
    setErrors(prev => ({ ...prev, phone: msg }))
  }

  return (
    <div className="co-step-content">
      <h2 className="co-section-title">Shipping Address</h2>

      <div className="co-field-row">
        <div className="co-field">
          <label>First Name</label>
          <input
            type="text"
            value={data.firstName}
            onChange={e => onChange({ ...data, firstName: e.target.value })}
            className={errors.firstName ? 'co-input--error' : ''}
            placeholder="Kunal"
          />
          {errors.firstName && <span className="co-error">{errors.firstName}</span>}
        </div>
        <div className="co-field">
          <label>Last Name</label>
          <input
            type="text"
            value={data.lastName}
            onChange={e => onChange({ ...data, lastName: e.target.value })}
            className={errors.lastName ? 'co-input--error' : ''}
            placeholder="Pan"
          />
          {errors.lastName && <span className="co-error">{errors.lastName}</span>}
        </div>
      </div>

      <div className="co-field">
        <label>Phone Number</label>
        <input
          type="tel"
          value={data.phone}
          onChange={e => onChange({ ...data, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
          onBlur={handlePhoneBlur}
          className={errors.phone ? 'co-input--error' : ''}
          placeholder="0771234567"
          maxLength={10}
        />
        {errors.phone && <span className="co-error">{errors.phone}</span>}
      </div>

      <div className="co-field">
        <label>Address Line 1</label>
        <input
          type="text"
          value={data.address}
          onChange={e => onChange({ ...data, address: e.target.value })}
          className={errors.address ? 'co-input--error' : ''}
          placeholder="123 Main Street"
        />
        {errors.address && <span className="co-error">{errors.address}</span>}
      </div>

      <div className="co-field-row">
        <div className="co-field">
          <label>City</label>
          <input
            type="text"
            value={data.city}
            onChange={e => onChange({ ...data, city: e.target.value })}
            className={errors.city ? 'co-input--error' : ''}
            placeholder="Colombo"
          />
          {errors.city && <span className="co-error">{errors.city}</span>}
        </div>
        <div className="co-field">
          <label>Postal Code</label>
          <input
            type="text"
            value={data.postalCode}
            onChange={e => onChange({ ...data, postalCode: e.target.value })}
            className={errors.postalCode ? 'co-input--error' : ''}
            placeholder="10000"
          />
          {errors.postalCode && <span className="co-error">{errors.postalCode}</span>}
        </div>
      </div>

      <div className="co-step-actions">
        <button
          className="co-btn co-btn--primary"
          onClick={() => { if (validate()) onNext() }}
        >
          Continue to Review
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M5 12h14M12 5l7 7-7 7"/>
          </svg>
        </button>
      </div>
    </div>
  )
}

// ── Step 2: Review ────────────────────────────────────────────────────────────
function ReviewStep({ shipping, cartItems, onBack, onNext }) {
  return (
    <div className="co-step-content">
      <h2 className="co-section-title">Review Your Order</h2>

      <div className="co-review-block">
        <div className="co-review-block__header">
          <h3>Shipping Address</h3>
          <button className="co-review-edit" onClick={onBack}>Edit</button>
        </div>
        <p>{shipping.firstName} {shipping.lastName}</p>
        <p>{shipping.address}, {shipping.city} {shipping.postalCode}</p>
        <p>{shipping.phone}</p>
      </div>

      <div className="co-review-block">
        <div className="co-review-block__header">
          <h3>Items ({cartItems.length})</h3>
        </div>
        {cartItems.map(item => (
          <div key={item.id} className="co-review-item">
            <div className="co-review-item__img">
              {item.image
                ? <img src={item.image} alt={item.name} />
                : <span>📱</span>
              }
            </div>
            <div className="co-review-item__info">
              <p className="co-review-item__name">{item.name}</p>
              <p className="co-review-item__qty">Qty: {item.quantity}</p>
            </div>
            <p className="co-review-item__price">
              ${(item.price * item.quantity).toLocaleString()}
            </p>
          </div>
        ))}
      </div>

      <div className="co-step-actions">
        <button className="co-btn co-btn--ghost" onClick={onBack}>← Back</button>
        <button className="co-btn co-btn--primary" onClick={onNext}>
          Continue to Payment
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M5 12h14M12 5l7 7-7 7"/>
          </svg>
        </button>
      </div>
    </div>
  )
}

// ── Card number / expiry / CVV formatting helpers ─────────────────────────────
function formatCardNumber(value) {
  const digits = value.replace(/\D/g, '').slice(0, 16)
  return digits.replace(/(.{4})/g, '$1 ').trim()
}

function formatExpiry(value) {
  const digits = value.replace(/\D/g, '').slice(0, 4)
  if (digits.length <= 2) return digits
  return `${digits.slice(0, 2)}/${digits.slice(2)}`
}

function formatCVV(value) {
  return value.replace(/\D/g, '').slice(0, 3) // 👈 3 digits witharai
}

// ── Field-level validators (used for both live + on-submit validation) ───────
function validateName(name) {
  return name.trim() ? '' : 'Cardholder name is required'
}

function validateCardNumber(number) {
  return number.replace(/\s/g, '').length >= 15 ? '' : 'Enter a valid card number'
}

function validateExpiry(expiry) {
  if (!/^\d{2}\/\d{2}$/.test(expiry)) return 'Use MM/YY format'

  const [mm, yy] = expiry.split('/').map(Number)

  if (mm < 1 || mm > 12) return 'Month must be between 01 and 12'

  const now = new Date()
  const currentYear = now.getFullYear() % 100
  const currentMonth = now.getMonth() + 1

  if (yy < currentYear || (yy === currentYear && mm < currentMonth)) {
    return 'Card has expired — enter a future date'
  }

  return ''
}

function validateCVV(cvv) {
  return cvv.length === 3 ? '' : 'CVV must be 3 digits'
}

// ── Credit Card form (shown when "Credit Card" is selected) ──────────────────
function CreditCardForm({ total, onPlace, placing }) {
  const [card, setCard] = useState({ name: '', number: '', expiry: '', cvv: '', save: false })
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})

  // Re-validates a single field and updates its error live (used on every change)
  const revalidateField = (field, value) => {
    let message = ''
    if (field === 'name') message = validateName(value)
    if (field === 'number') message = validateCardNumber(value)
    if (field === 'expiry') message = validateExpiry(value)
    if (field === 'cvv') message = validateCVV(value)
    setErrors(prev => ({ ...prev, [field]: message }))
  }

  const handleChange = (field, rawValue, formatter) => {
    const value = formatter ? formatter(rawValue) : rawValue
    setCard(prev => ({ ...prev, [field]: value }))
    // Only show live feedback for fields the user has already interacted with (touched/blurred once)
    if (touched[field]) {
      revalidateField(field, value)
    }
  }

  const handleBlur = (field) => {
    setTouched(prev => ({ ...prev, [field]: true }))
    revalidateField(field, card[field])
  }

  const validateAll = () => {
    const e = {
      name: validateName(card.name),
      number: validateCardNumber(card.number),
      expiry: validateExpiry(card.expiry),
      cvv: validateCVV(card.cvv),
    }
    setErrors(e)
    setTouched({ name: true, number: true, expiry: true, cvv: true })
    return Object.values(e).every(msg => !msg)
  }

  const handlePay = () => {
    if (validateAll()) onPlace()
  }

  return (
    <div className="co-card-form">
      <div className="co-field">
        <label>Cardholder Name</label>
        <input
          type="text"
          placeholder="Enter full name"
          value={card.name}
          onChange={(e) => handleChange('name', e.target.value)}
          onBlur={() => handleBlur('name')}
          className={errors.name ? 'co-input--error' : ''}
        />
        {errors.name && <span className="co-error">{errors.name}</span>}
      </div>

      <div className="co-field">
        <label>Card Number</label>
        <div className="co-card-input-wrap">
          <input
            type="text"
            placeholder="0000 0000 0000 0000"
            value={card.number}
            onChange={(e) => handleChange('number', e.target.value, formatCardNumber)}
            onBlur={() => handleBlur('number')}
            className={errors.number ? 'co-input--error' : ''}
          />
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="1" y="4" width="22" height="16" rx="2" /><line x1="1" y1="10" x2="23" y2="10" />
          </svg>
        </div>
        {errors.number && <span className="co-error">{errors.number}</span>}
      </div>

      <div className="co-field-row">
        <div className="co-field">
          <label>Expiry Date</label>
          <input
            type="text"
            placeholder="MM/YY"
            value={card.expiry}
            onChange={(e) => handleChange('expiry', e.target.value, formatExpiry)}
            onBlur={() => handleBlur('expiry')}
            className={errors.expiry ? 'co-input--error' : ''}
          />
          {errors.expiry && <span className="co-error">{errors.expiry}</span>}
        </div>
        <div className="co-field">
          <label>CVV</label>
          <input
            type="text"
            placeholder="•••"
            value={card.cvv}
            onChange={(e) => handleChange('cvv', e.target.value, formatCVV)}
            onBlur={() => handleBlur('cvv')}
            className={errors.cvv ? 'co-input--error' : ''}
          />
          {errors.cvv && <span className="co-error">{errors.cvv}</span>}
        </div>
      </div>

      <label className="co-checkbox-row">
        <input
          type="checkbox"
          checked={card.save}
          onChange={(e) => setCard({ ...card, save: e.target.checked })}
        />
        Save card for future purchases
      </label>

      <button className="co-pay-btn" onClick={handlePay} disabled={placing}>
        {placing ? 'Processing...' : `Pay $${total.toLocaleString()}`}
        {!placing && (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        )}
      </button>
    </div>
  )
}

// ── PayPal confirmation panel (shown when "PayPal" is selected) ──────────────
function PayPalPanel({ onPlace, placing, onCancel }) {
  return (
    <div className="co-paypal-panel">
      <div className="co-paypal-logo">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0">
          <path fill="#003087" d="M7 3h7.5c3 0 5 1.8 4.5 4.8-.6 3.6-3.4 5.2-6.8 5.2H9.8l-1 6H5l2-16z" />
          <path fill="#009cde" d="M9.5 6h7.5c2.5 0 4.2 1.5 3.8 4-.5 3-2.9 4.5-5.8 4.5h-2.4l-1 6.5H8L9.5 6z" opacity="0.75" />
        </svg>
        <span>PayPal</span>
      </div>

      <h3>Complete your purchase</h3>
      <p>
        Log in to your PayPal account to finalize the transaction securely. Phonexio never
        stores your financial information.
      </p>

      <button className="co-paypal-btn" onClick={onPlace} disabled={placing}>
        {placing ? 'Redirecting...' : (
          <>Pay with <strong>PayPal</strong></>
        )}
      </button>

      <button className="co-paypal-cancel" onClick={onCancel} disabled={placing}>
        Cancel and return to store
      </button>
    </div>
  )
}

// ── Step 3: Payment ───────────────────────────────────────────────────────────
function PaymentStep({ method, onChange, onBack, onPlace, placing, total }) {
  return (
    <div className="co-step-content">
      <h2 className="co-section-title">Payment Method</h2>

      <div className="co-payment-options">
        <label className={`co-payment-card ${method === 'credit_card' ? 'co-payment-card--active' : ''}`}>
          <input
            type="radio"
            name="payment"
            value="credit_card"
            checked={method === 'credit_card'}
            onChange={() => onChange('credit_card')}
          />
          <div className="co-payment-card__icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="1" y="4" width="22" height="16" rx="2"/>
              <line x1="1" y1="10" x2="23" y2="10"/>
            </svg>
          </div>
          <div>
            <p className="co-payment-card__title">Credit Card</p>
            <p className="co-payment-card__sub">Visa, Mastercard, Amex</p>
          </div>
          <div className={`co-payment-card__radio ${method === 'credit_card' ? 'co-payment-card__radio--active' : ''}`} />
        </label>

        <label className={`co-payment-card ${method === 'paypal' ? 'co-payment-card--active' : ''}`}>
          <input
            type="radio"
            name="payment"
            value="paypal"
            checked={method === 'paypal'}
            onChange={() => onChange('paypal')}
          />
          <div className="co-payment-card__icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M7 11l4-8h6a4 4 0 0 1 0 8H7z"/>
              <path d="M5 20l2-9h8a4 4 0 0 1 0 8H5z"/>
            </svg>
          </div>
          <div>
            <p className="co-payment-card__title">PayPal</p>
            <p className="co-payment-card__sub">Fast & secure checkout</p>
          </div>
          <div className={`co-payment-card__radio ${method === 'paypal' ? 'co-payment-card__radio--active' : ''}`} />
        </label>
      </div>

      {/* ── Expanded panel based on selected method ── */}
      {method === 'credit_card' && (
        <CreditCardForm total={total} onPlace={onPlace} placing={placing} />
      )}
      {method === 'paypal' && (
        <PayPalPanel onPlace={onPlace} placing={placing} onCancel={() => onChange('')} />
      )}

      <div className="co-step-actions">
        <button className="co-btn co-btn--ghost" onClick={onBack}>← Back</button>
      </div>
    </div>
  )
}

// ── Main Checkout page ────────────────────────────────────────────────────────
export default function Checkout() {
  const navigate = useNavigate()
  const { cartItems, totalPrice, clearCart } = useCart()

  const [step, setStep] = useState(0)
  const [shipping, setShipping] = useState({
  firstName: '', lastName: '', address: '', city: '', postalCode: '', phone: '',
  })
  const [paymentMethod, setPaymentMethod] = useState('credit_card')
  const [placing, setPlacing] = useState(false)
  const [orderSuccess, setOrderSuccess] = useState(false)
  const [orderId, setOrderId] = useState('')

  const subtotal = totalPrice
  const shippingCost = subtotal >= 99 ? 0 : 9.99
  const tax = parseFloat((subtotal * 0.08).toFixed(2))
  const total = parseFloat((subtotal + shippingCost + tax).toFixed(2))

  const handlePlaceOrder = async () => {
  setPlacing(true)
  try {
    const token = localStorage.getItem('token')
    const res = await fetch(API, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
  items: cartItems.map(i => ({
    productId: i.id,
    name: i.name,
    brand: i.brand,
    price: i.price,
    image: i.image,
    quantity: i.quantity,
    color: i.color || '',
    storage: i.storage || '',
    specs: i.specs || [],
  })),
        shipping,
        paymentMethod,
        subtotal,
        shipping_cost: shippingCost,
        tax,
        total,
      }),
    })
    const data = await res.json()
    if (res.ok) {
      setOrderId(data.order._id)
      setOrderSuccess(true)

      // 👇 Generate and auto-download the receipt PDF right after a successful order
      generateReceiptPDF({
        orderId: data.order._id,
        items: cartItems,
        shipping,
        paymentMethod,
        subtotal,
        shippingCost,
        tax,
        total,
      })

      clearCart()
    }
  } catch (err) {
    console.error('Order failed:', err)
  } finally {
    setPlacing(false)
  }
}

  // ── Order success ─────────────────────────────────────────────────────────
  if (orderSuccess) {
    return (
      <div className="co-page">
        <div className="co-success">
          <div className="co-success__icon">✅</div>
          <h1>Order Placed!</h1>
          <p>Thank you for your purchase. Your order has been received.</p>
          <p className="co-success__id">
            Order ID: <strong>{orderId}</strong>
          </p>
          <div className="co-success__actions">
            <button className="co-btn co-btn--primary" onClick={() => navigate('/products')}>
              Continue Shopping
            </button>
            <button className="co-btn co-btn--ghost" onClick={() => navigate('/')}>
              Go Home
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ── Empty cart ────────────────────────────────────────────────────────────
  if (cartItems.length === 0) {
    return (
      <div className="co-page">
        <div className="co-success">
          <div className="co-success__icon">🛒</div>
          <h1>Cart is Empty</h1>
          <p>Add some products before checking out.</p>
          <button className="co-btn co-btn--primary" onClick={() => navigate('/products')}>
            Browse Products
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="co-page">
      <div className="container co-layout">

        {/* ── Left: Steps ── */}
        <div className="co-left">
          <h1 className="co-title">Secure Checkout</h1>
          <StepBar step={step} />

          <div className="co-card">
            {step === 0 && (
              <ShippingStep
                data={shipping}
                onChange={setShipping}
                onNext={() => setStep(1)}
              />
            )}
            {step === 1 && (
              <ReviewStep
                shipping={shipping}
                cartItems={cartItems}
                onBack={() => setStep(0)}
                onNext={() => setStep(2)}
              />
            )}
            {step === 2 && (
              <PaymentStep
                method={paymentMethod}
                onChange={setPaymentMethod}
                onBack={() => setStep(1)}
                onPlace={handlePlaceOrder}
                placing={placing}
                total={total}
              />
            )}
          </div>
        </div>

        {/* ── Right: Order summary ── */}
        <div className="co-right">
          <div className="co-summary">
            <h2 className="co-summary__title">Order Review</h2>

            <div className="co-summary__items">
              {cartItems.map(item => (
  <div key={item.id} className="co-review-item">
    <div className="co-review-item__img">
      {item.image
        ? <img src={item.image} alt={item.name} />
        : <span>📱</span>
      }
    </div>
    <div className="co-review-item__info">
      <p className="co-review-item__name">{item.name}</p>

      {(item.color || item.storage) && (
        <p className="co-review-item__variant">
          {[item.color, item.storage].filter(Boolean).join(' • ')}
        </p>
      )}

      {item.specs && item.specs.length > 0 && (
        <p className="co-review-item__specs">
          {item.specs.map(s => `${s.label}: ${s.value}`).join(' • ')}
        </p>
      )}

      <p className="co-review-item__qty">Qty: {item.quantity}</p>
    </div>
    <p className="co-review-item__price">
      ${(item.price * item.quantity).toLocaleString()}
    </p>
  </div>
))}
            </div>

            <div className="co-summary__divider" />

            <div className="co-summary__rows">
              <div className="co-summary__row">
                <span>Subtotal</span>
                <span>${subtotal.toLocaleString()}</span>
              </div>
              <div className="co-summary__row">
                <span>Shipping</span>
                <span className={shippingCost === 0 ? 'co-summary__free' : ''}>
                  {shippingCost === 0 ? 'FREE' : `$${shippingCost}`}
                </span>
              </div>
              <div className="co-summary__row">
                <span>Tax (8%)</span>
                <span>${tax}</span>
              </div>
            </div>

            <div className="co-summary__divider" />

            <div className="co-summary__total">
              <span>Total</span>
              <span>${total.toLocaleString()}</span>
            </div>

            {step !== 2 && (
              <button
                className="co-summary__place-btn"
                onClick={() => setStep(step + 1)}
                disabled={placing}
              >
                Continue →
              </button>
            )}

            <div className="co-summary__badges">
              <div className="co-badge">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                </svg>
                <span>2 Year Warranty</span>
              </div>
              <div className="co-badge">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="1" y="3" width="15" height="13"/>
                  <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/>
                  <circle cx="5.5" cy="18.5" r="2.5"/>
                  <circle cx="18.5" cy="18.5" r="2.5"/>
                </svg>
                <span>Fast Delivery</span>
              </div>
              <div className="co-badge">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="1 4 1 10 7 10"/>
                  <path d="M3.51 15a9 9 0 1 0 .49-3.51"/>
                </svg>
                <span>30-Day Return</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
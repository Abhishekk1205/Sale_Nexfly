import React, { useState, useEffect } from 'react';
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  MapPin,
  CheckCircle2,
  Calendar,
  Clock,
  AlertCircle,
  Truck,
  Receipt
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  createGlobalOrder,
  clearUserCart,
  get3DCoupons,
  validate3DCoupon,
  is3DProductItem,
  calculate3DCouponDiscount
} from '../../services/firebase';

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  user,
  userAddresses = [],
  onOpenAuth
}) {
  const [checkoutStep, setCheckoutStep] = useState('cart'); // 'cart' | 'checkout'
  const [paymentMethod, setPaymentMethod] = useState('online'); // 'online' | 'cod_10'
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [useCustomAddress, setUseCustomAddress] = useState(false);
  const [recipientName, setRecipientName] = useState(user?.name || user?.fullName || '');
  const [contactPhone, setContactPhone] = useState(user?.phone || '');
  const [contactEmail, setContactEmail] = useState(user?.email || user?.primaryEmailAddress?.emailAddress || '');
  const [streetAddress, setStreetAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pincode, setPincode] = useState('');
  const [customLandmark, setCustomLandmark] = useState('');
  const [addressError, setAddressError] = useState('');
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(null);
  const [coupons3D, setCoupons3D] = useState([]);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponFeedback, setCouponFeedback] = useState({ type: '', text: '' });

  // Fetch 3D coupons whenever drawer opens & auto-apply saved 3D coupon if valid
  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    get3DCoupons().then((list) => {
      if (!active) return;
      const safeList = Array.isArray(list) ? list : [];
      setCoupons3D(safeList);
      const savedCode = localStorage.getItem('navidron_applied_3d_coupon');
      if (savedCode) {
        const res = validate3DCoupon(savedCode, safeList);
        if (res.valid) {
          setAppliedCoupon(res.coupon);
          setCouponInput(res.coupon.code);
          setCouponFeedback({
            type: 'success',
            text: `Coupon ${res.coupon.code} applied (${res.coupon.discountType === 'flat' ? `₹${res.coupon.discountValue} OFF` : `${res.coupon.discountValue}% OFF`} on 3D Products)!`
          });
        }
      }
    }).catch(() => {});
    return () => { active = false; };
  }, [isOpen]);

  // Auto-select saved address if available; otherwise prompt to input address
  useEffect(() => {
    if (userAddresses && userAddresses.length > 0) {
      setSelectedAddress((prev) => {
        if (prev && userAddresses.some((a) => a.id === prev.id)) return prev;
        return userAddresses[0];
      });
      setUseCustomAddress(false);
    } else {
      setSelectedAddress(null);
      setUseCustomAddress(true);
    }
  }, [userAddresses, isOpen]);

  // Sync user contact defaults if logged in
  useEffect(() => {
    if (user) {
      if (!recipientName) setRecipientName(user.name || user.fullName || '');
      if (!contactPhone) setContactPhone(user.phone || '');
      if (!contactEmail) setContactEmail(user.email || user.primaryEmailAddress?.emailAddress || '');
    }
  }, [user]);

  // Reset step to 'cart' whenever drawer closes
  useEffect(() => {
    if (!isOpen) {
      setCheckoutStep('cart');
      setAddressError('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const totalItems = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
  const subtotal = cart.reduce((sum, item) => {
    const rawPrice = typeof item.price === 'number'
      ? item.price
      : parseInt(String(item.price).replace(/[^0-9]/g, ''), 10) || 0;
    return sum + rawPrice * (item.quantity || 1);
  }, 0);

  const eligible3DSubtotal = cart.reduce((sum, item) => {
    if (!is3DProductItem(item)) return sum;
    const rawPrice = typeof item.price === 'number'
      ? item.price
      : parseInt(String(item.price).replace(/[^0-9]/g, ''), 10) || 0;
    return sum + rawPrice * (item.quantity || 1);
  }, 0);

  const couponDiscount = calculate3DCouponDiscount(appliedCoupon, eligible3DSubtotal);
  const discountedSubtotal = Math.max(0, subtotal - couponDiscount);

  const handleApplyCartCoupon = () => {
    const res = validate3DCoupon(couponInput, coupons3D);
    if (!res.valid) {
      setAppliedCoupon(null);
      localStorage.removeItem('navidron_applied_3d_coupon');
      setCouponFeedback({ type: 'error', text: res.error });
      return;
    }
    if (eligible3DSubtotal <= 0) {
      setAppliedCoupon(null);
      setCouponFeedback({ type: 'error', text: 'This coupon is valid only on 3D Studio & 3D Printing products.' });
      return;
    }
    setAppliedCoupon(res.coupon);
    setCouponInput(res.coupon.code);
    localStorage.setItem('navidron_applied_3d_coupon', res.coupon.code);
    setCouponFeedback({
      type: 'success',
      text: `Coupon ${res.coupon.code} applied (${res.coupon.discountType === 'flat' ? `₹${res.coupon.discountValue} OFF` : `${res.coupon.discountValue}% OFF`} on 3D Products)!`
    });
  };

  const handleRemoveCartCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput('');
    setCouponFeedback({ type: '', text: '' });
    localStorage.removeItem('navidron_applied_3d_coupon');
  };

  // Delivery Rule: ₹169 per order via BlueDart. FREE if order subtotal is Rs 1,000 or above.
  const isFreeDelivery = discountedSubtotal >= 1000;
  const deliveryFee = cart.length > 0 ? (isFreeDelivery ? 0 : 169) : 0;
  const gstAmount = Math.round((discountedSubtotal + deliveryFee) * 0.18);
  const totalAmount = discountedSubtotal + deliveryFee + gstAmount;
  const advanceAmount = paymentMethod === 'cod_10' ? Math.round(totalAmount * 0.10) : totalAmount;
  const codRemaining = paymentMethod === 'cod_10' ? Math.max(0, totalAmount - advanceAmount) : 0;

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setAddressError('');

    let finalDeliveryAddressStr = '';
    let finalRecipient = recipientName.trim() || user?.name || user?.fullName || '';
    let finalPhone = contactPhone.trim() || user?.phone || '';
    let finalEmail = contactEmail.trim() || user?.email || user?.primaryEmailAddress?.emailAddress || '';

    // Validate delivery address selection & required fields
    if (selectedAddress && !useCustomAddress) {
      finalRecipient = selectedAddress.recipient?.trim() || finalRecipient;
      finalPhone = selectedAddress.phone?.trim() || finalPhone;
      const addrStreet = selectedAddress.street || '';
      const addrCity = selectedAddress.city || '';
      const addrPincode = selectedAddress.pincode || '';
      const addrLandmark = selectedAddress.landmark ? `, Landmark: ${selectedAddress.landmark}` : '';
      const addrState = selectedAddress.state ? `, ${selectedAddress.state}` : '';

      if (!addrStreet || !addrCity || !addrPincode) {
        setAddressError('The selected address is incomplete. Please choose or enter a complete address.');
        return;
      }
      finalDeliveryAddressStr = `${finalRecipient ? finalRecipient + ', ' : ''}${addrStreet}${addrLandmark}, ${addrCity}${addrState} - ${addrPincode} (Contact: ${finalPhone || 'N/A'})`;
    } else {
      // Must give complete address
      if (!finalRecipient || finalRecipient.length < 2) {
        setAddressError('Please enter the recipient full name.');
        return;
      }
      if (!finalPhone || finalPhone.replace(/[^0-9]/g, '').length < 10) {
        setAddressError('Please enter a valid 10-digit contact mobile phone number.');
        return;
      }
      if (!finalEmail || !finalEmail.includes('@') || !finalEmail.includes('.')) {
        setAddressError('Please enter a valid contact email address for order notifications.');
        return;
      }
      if (!streetAddress.trim() || streetAddress.trim().length < 5) {
        setAddressError('Please enter complete house/flat, building, and street/area address.');
        return;
      }
      if (!city.trim() || city.trim().length < 2) {
        setAddressError('Please enter your city.');
        return;
      }
      if (!pincode.trim() || pincode.replace(/[^0-9]/g, '').length < 6) {
        setAddressError('Please enter a valid 6-digit postal PIN code.');
        return;
      }

      finalDeliveryAddressStr = `${finalRecipient}, ${streetAddress.trim()}${customLandmark.trim() ? ', Landmark: ' + customLandmark.trim() : ''}, ${city.trim()}${stateName.trim() ? ', ' + stateName.trim() : ''} - ${pincode.trim()} (Phone: ${finalPhone}, Email: ${finalEmail})`;
    }

    if (!finalPhone || finalPhone.replace(/[^0-9]/g, '').length < 10) {
      setAddressError('Please provide a valid 10-digit contact phone number.');
      return;
    }
    if (!finalEmail || !finalEmail.includes('@')) {
      setAddressError('Please provide a valid contact email address.');
      return;
    }

    setIsPlacingOrder(true);

    const randId = Math.floor(10000 + Math.random() * 90000);
    const now = new Date();
    const orderDate = now.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
    const orderTime = now.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
    const orderDateTime = `${orderDate} at ${orderTime}`;
    const orderTimestamp = now.getTime();

    const orderPayload = {
      id: `NVD-${randId}`,
      date: now.toISOString().split('T')[0],
      orderDate,
      orderTime,
      orderDateTime,
      orderTimestamp,
      createdAt: now.toISOString(),
      customer: {
        uid: user?.id || user?.uid || 'guest_user',
        name: finalRecipient,
        email: finalEmail,
        phone: finalPhone
      },
      customerUid: user?.id || user?.uid || 'guest_user',
      deliveryAddress: finalDeliveryAddressStr,
      shippingPartner: 'BlueDart Express Shipping',
      items: cart.map((it) => ({
        id: it.id,
        productId: it.productId || it.id,
        name: it.name,
        category: it.category || 'Store Item',
        brand: it.brand || null,
        size: it.size || null,
        material: it.material || null,
        strength: it.strength || it.infill || null,
        infill: it.infill || it.strength || null,
        printTime: it.printTime || null,
        customEngraving: it.customEngraving || null,
        uploadedPhoto: it.uploadedPhoto || it.customPhoto || null,
        selectedAddOns: it.selectedAddOns || null,
        price: typeof it.price === 'number' ? it.price : parseInt(String(it.price).replace(/[^0-9]/g, ''), 10) || 0,
        quantity: it.quantity || 1,
        image: it.image || '/images/fpv_racing_drone.jpg'
      })),
      originalSubtotal: subtotal,
      couponCode: appliedCoupon && couponDiscount > 0 ? appliedCoupon.code : null,
      couponDiscount: couponDiscount,
      eligible3DSubtotal: eligible3DSubtotal,
      subtotal: discountedSubtotal,
      deliveryFee: deliveryFee,
      gstAmount: gstAmount,
      gstRate: '18%',
      tax: gstAmount,
      totalAmount: totalAmount,
      paymentMethod: paymentMethod === 'cod_10' ? 'COD (10% Advance + 90% COD)' : 'Online (100% Paid)',
      paymentStatus: paymentMethod === 'cod_10'
        ? `10% Advance Paid (₹${advanceAmount.toLocaleString('en-IN')}) — 90% COD Due (₹${codRemaining.toLocaleString('en-IN')})`
        : 'Paid Online (100% UPI / Card)',
      advancePaid: advanceAmount,
      codRemaining: codRemaining,
      codCollected: false,
      status: 'Succeeded',
      statusLabel: 'Payment Confirmed & In Assembly',
      statusDesc: 'Order confirmed for BlueDart Express Shipping.',
      trackingNumber: `BD-${randId}`
    };

    try {
      await createGlobalOrder(orderPayload);
      await clearUserCart(user?.id || user?.uid || 'guest_user');
      localStorage.removeItem('navidron_applied_3d_coupon');
      setAppliedCoupon(null);
      setCouponInput('');
      setCouponFeedback({ type: '', text: '' });
      if (onClearCart) onClearCart();

      try {
        confetti({ particleCount: 70, spread: 80, origin: { y: 0.6 } });
      } catch (e) {}

      setOrderSuccess(orderPayload);
      setCheckoutStep('cart');
    } catch (err) {
      console.error('Checkout error:', err);
      alert('Order placed locally. Note: ' + err.message);
    } finally {
      setIsPlacingOrder(false);
    }
  };

  return (
    <div className="cart-drawer-overlay" onClick={onClose}>
      <div className="cart-drawer-panel" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="cart-drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            {checkoutStep === 'checkout' && !orderSuccess && cart.length > 0 ? (
              <button
                type="button"
                onClick={() => {
                  setCheckoutStep('cart');
                  setAddressError('');
                }}
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  background: '#f8fafc',
                  color: 'var(--navy)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
                title="Back to My Cart"
              >
                <ArrowLeft size={16} />
              </button>
            ) : (
              <div className="cart-icon-bubble">
                <ShoppingBag size={20} color="var(--neon)" />
              </div>
            )}
            <div>
              <h3 style={{ margin: 0, fontFamily: 'var(--font-head)', fontSize: '1.15rem', color: 'var(--navy)' }}>
                {orderSuccess
                  ? 'Order Confirmed'
                  : checkoutStep === 'checkout'
                    ? 'Checkout & Bill Verification'
                    : 'My Cart'}
              </h3>
              <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                {orderSuccess
                  ? `Order #${orderSuccess.id}`
                  : checkoutStep === 'checkout'
                    ? 'Select delivery address & verify your BlueDart bill'
                    : `${totalItems} ${totalItems === 1 ? 'item' : 'items'} in your cart`}
              </span>
            </div>
          </div>
          <button type="button" className="cart-close-btn" onClick={onClose} aria-label="Close cart">
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        {orderSuccess ? (
          <div className="cart-success-view">
            <CheckCircle2 size={56} color="#10b981" style={{ margin: '0 auto 1rem' }} />
            <h4 style={{ fontFamily: 'var(--font-head)', fontSize: '1.35rem', color: 'var(--navy)', marginBottom: '0.5rem' }}>
              Order Placed Successfully!
            </h4>
            <p style={{ color: '#475569', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
              Order <strong>#{orderSuccess.id}</strong> has been registered for <strong>BlueDart Express Shipping</strong>!
            </p>
            <div style={{ background: '#f8fafc', border: '1.5px solid #e2e8f0', padding: '1rem', borderRadius: '12px', textAlign: 'left', marginBottom: '1.5rem', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.5rem' }}>
                <span style={{ fontWeight: 800, color: 'var(--navy)', fontSize: '0.95rem' }}>
                  Order #{orderSuccess.id}
                </span>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, background: '#dcfce7', color: '#15803d', padding: '2px 8px', borderRadius: '4px' }}>
                  {orderSuccess.status || 'Confirmed'}
                </span>
              </div>

              {/* Order Date & Time display */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', padding: '0.55rem 0.75rem', background: '#eff6ff', borderRadius: '8px', border: '1px solid #dbeafe', marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#1e40af', fontSize: '0.8rem' }}>
                  <Calendar size={14} color="#2563eb" />
                  <span><strong>Date:</strong> {orderSuccess.orderDate}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#1e40af', fontSize: '0.8rem' }}>
                  <Clock size={14} color="#2563eb" />
                  <span><strong>Time:</strong> {orderSuccess.orderTime}</span>
                </div>
              </div>

              <div style={{ marginBottom: '0.45rem', color: '#334155' }}>
                <strong>Recipient Address:</strong> {orderSuccess.deliveryAddress}
              </div>
              <div style={{ marginBottom: '0.5rem', color: '#0369a1', fontWeight: 700, fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Truck size={14} /> Shipped via BlueDart Express Shipping
              </div>

              <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '0.45rem', marginTop: '0.45rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: '#64748b', marginBottom: '2px' }}>
                  <span>Items Subtotal:</span>
                  <span>₹{(orderSuccess.subtotal ?? orderSuccess.totalAmount).toLocaleString('en-IN')}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: '#64748b', marginBottom: '2px' }}>
                  <span>BlueDart Delivery:</span>
                  <span style={{ fontWeight: 700, color: orderSuccess.deliveryFee === 0 ? '#16a34a' : '#0f172a' }}>
                    {orderSuccess.deliveryFee === 0 ? 'FREE (Above ₹1,000)' : `₹${orderSuccess.deliveryFee ?? 169}`}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: '#b45309', marginBottom: '4px' }}>
                  <span>GST (18%):</span>
                  <span>+₹{(orderSuccess.gstAmount ?? 0).toLocaleString('en-IN')}</span>
                </div>
                <div style={{ marginBottom: '0.4rem', display: 'flex', justifyContent: 'space-between', paddingTop: '4px', borderTop: '1px dashed #cbd5e1' }}>
                  <span style={{ color: '#0f172a', fontWeight: 800 }}>Total Bill Amount:</span>
                  <strong style={{ color: '#0f172a', fontSize: '1rem', fontWeight: 900 }}>₹{orderSuccess.totalAmount.toLocaleString('en-IN')}</strong>
                </div>
                {orderSuccess.codRemaining > 0 && (
                  <div style={{ background: '#fffbeb', border: '1px solid #fcd34d', borderRadius: '6px', padding: '0.45rem 0.65rem', marginBottom: '0.45rem', fontSize: '0.8rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#15803d', fontWeight: 700 }}>
                      <span>10% Advance Paid Online:</span>
                      <span>₹{(orderSuccess.advancePaid || 0).toLocaleString('en-IN')}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#b45309', fontWeight: 800, marginTop: '2px' }}>
                      <span>Remaining Cash on Delivery (90%):</span>
                      <span>₹{(orderSuccess.codRemaining || 0).toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', fontSize: '0.8rem', flexWrap: 'wrap', gap: '4px' }}>
                <span><strong>Tracking ID:</strong> {orderSuccess.trackingNumber}</span>
                <span><strong>Mode:</strong> {orderSuccess.paymentMethod || 'UPI / Card Online'}</span>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%', padding: '0.8rem' }}
              onClick={() => {
                setOrderSuccess(null);
                onClose();
              }}
            >
              Continue Shopping
            </button>
          </div>
        ) : cart.length === 0 ? (
          <div className="cart-empty-view">
            <ShoppingBag size={64} color="#cbd5e1" style={{ marginBottom: '1rem' }} />
            <h4 style={{ color: 'var(--navy)', fontFamily: 'var(--font-head)', marginBottom: '0.5rem' }}>
              Your Cart is Empty
            </h4>
            <p style={{ color: '#64748b', fontSize: '0.88rem', maxWidth: '280px', margin: '0 auto 1.5rem' }}>
              Explore our 3D Studio figures, 3D printers, drone parts, robotics kits, and UAVs.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              style={{ padding: '0.7rem 1.5rem', fontSize: '0.88rem' }}
              onClick={onClose}
            >
              Explore Products
            </button>
          </div>
        ) : checkoutStep === 'cart' ? (
          /* ══════════════════════════════════════════════════════════════
             STEP 1: SIMPLE MY CART VIEW (ONLY PRODUCTS, QUANTITY & SUBTOTAL)
             ══════════════════════════════════════════════════════════════ */
          <>
            <div className="cart-items-scroll">
              {cart.map((item, idx) => {
                const numPrice = typeof item.price === 'number'
                  ? item.price
                  : parseInt(String(item.price).replace(/[^0-9]/g, ''), 10) || 0;
                return (
                  <div key={`${item.id}-${item.size || ''}-${idx}`} className="cart-item-card">
                    <img
                      src={item.image || '/images/fpv_racing_drone.jpg'}
                      alt={item.name}
                      className="cart-item-img"
                    />
                    <div className="cart-item-info">
                      <div className="cart-item-title">{item.name}</div>
                      <div className="cart-item-meta" style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', margin: '3px 0' }}>
                        {item.size && <span className="cart-meta-pill">Size: {item.size}</span>}
                        {item.uploadedPhoto && (
                          <span className="cart-meta-pill" style={{ color: '#b45309', background: '#fef3c7', border: '1px solid #fde68a' }}>
                            📷 Photo Attached
                          </span>
                        )}
                      </div>
                      <div className="cart-item-price">
                        ₹{(numPrice * (item.quantity || 1)).toLocaleString('en-IN')}
                        {item.quantity > 1 && (
                          <span style={{ fontSize: '0.72rem', color: '#94a3b8', marginLeft: '0.35rem' }}>
                            (₹{numPrice.toLocaleString('en-IN')} each)
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Quantity controls */}
                    <div className="cart-qty-controls">
                      <button
                        type="button"
                        className="cart-qty-btn"
                        onClick={() => onUpdateQuantity(item.id, (item.quantity || 1) - 1, item.size)}
                        aria-label="Decrease quantity"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="cart-qty-val">{item.quantity || 1}</span>
                      <button
                        type="button"
                        className="cart-qty-btn"
                        onClick={() => onUpdateQuantity(item.id, (item.quantity || 1) + 1, item.size)}
                        aria-label="Increase quantity"
                      >
                        <Plus size={14} />
                      </button>
                      <button
                        type="button"
                        className="cart-delete-btn"
                        onClick={() => onRemoveItem(item.id, item.size)}
                        aria-label="Remove item"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Simple Cart Footer */}
            <div className="cart-drawer-footer">
              {/* 3D Studio & Printing Coupon Code Input */}
              <div style={{ marginBottom: '0.75rem', padding: '0.6rem 0.75rem', borderRadius: '8px', background: '#f0fdf4', border: '1px solid #bbf7d0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                  <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#065f46' }}>
                    🎟️ 3D Studio Coupon Code
                  </span>
                  <span style={{ fontSize: '0.66rem', fontWeight: 700, color: '#047857' }}>Only 3D Products</span>
                </div>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleApplyCartCoupon();
                      }
                    }}
                    placeholder="Enter 3D coupon code"
                    style={{
                      flex: 1,
                      padding: '0.42rem 0.6rem',
                      borderRadius: '6px',
                      border: '1px solid #86efac',
                      fontFamily: 'monospace',
                      fontWeight: 800,
                      fontSize: '0.8rem',
                      color: '#064e3b',
                      textTransform: 'uppercase',
                      outline: 'none'
                    }}
                  />
                  {appliedCoupon ? (
                    <button
                      type="button"
                      onClick={handleRemoveCartCoupon}
                      style={{ padding: '0.42rem 0.7rem', borderRadius: '6px', border: '1px solid #fca5a5', background: '#fef2f2', color: '#dc2626', fontWeight: 800, fontSize: '0.75rem', cursor: 'pointer' }}
                    >
                      Remove
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleApplyCartCoupon}
                      style={{ padding: '0.42rem 0.85rem', borderRadius: '6px', border: 'none', background: '#10b981', color: '#fff', fontWeight: 800, fontSize: '0.76rem', cursor: 'pointer' }}
                    >
                      Apply
                    </button>
                  )}
                </div>
                {couponFeedback.text && (
                  <div style={{ marginTop: '0.3rem', fontSize: '0.72rem', fontWeight: 700, color: couponFeedback.type === 'success' ? '#047857' : '#dc2626' }}>
                    {couponFeedback.type === 'success' ? '✅ ' : '⚠️ '}
                    {couponFeedback.text}
                  </div>
                )}
              </div>

              <div
                style={{
                  marginBottom: '0.75rem',
                  padding: '0.55rem 0.85rem',
                  borderRadius: '8px',
                  backgroundColor: isFreeDelivery ? 'rgba(16, 185, 129, 0.08)' : 'rgba(2, 132, 199, 0.06)',
                  border: `1px solid ${isFreeDelivery ? 'rgba(16, 185, 129, 0.3)' : 'rgba(2, 132, 199, 0.2)'}`,
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  color: isFreeDelivery ? '#047857' : '#0369a1',
                  textAlign: 'center'
                }}
              >
                {isFreeDelivery
                  ? '🎉 FREE BlueDart Shipping Unlocked! (Above ₹1,000)'
                  : `🚚 Add ₹${(1000 - discountedSubtotal).toLocaleString('en-IN')} more for FREE BlueDart Shipping`}
              </div>

              {couponDiscount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem', fontSize: '0.82rem', color: '#059669', fontWeight: 800 }}>
                  <span>3D Coupon Discount ({appliedCoupon?.code}):</span>
                  <span>-₹{couponDiscount.toLocaleString('en-IN')}</span>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                <span style={{ color: '#475569', fontWeight: 700, fontSize: '0.92rem' }}>
                  Subtotal ({totalItems} {totalItems === 1 ? 'item' : 'items'}):
                </span>
                <span style={{ fontFamily: 'var(--font-head)', fontSize: '1.35rem', color: 'var(--navy)', fontWeight: 900 }}>
                  ₹{discountedSubtotal.toLocaleString('en-IN')}
                </span>
              </div>

              <button
                type="button"
                className="cart-checkout-btn"
                onClick={() => setCheckoutStep('checkout')}
              >
                Proceed to Checkout
                <ArrowRight size={16} />
              </button>
            </div>
          </>
        ) : (
          /* ══════════════════════════════════════════════════════════════
             STEP 2: CHECKOUT — ADDRESS SELECTION + DETAILED VERIFICATION BILL
             ══════════════════════════════════════════════════════════════ */
          <>
            <div className="cart-items-scroll" style={{ padding: '0.85rem 1rem' }}>
              {/* 1. Delivery Address Section */}
              <div style={{ background: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: '12px', padding: '0.9rem', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.65rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <MapPin size={16} color="var(--neon)" />
                    <span style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--navy)' }}>
                      Delivery Address <span style={{ color: '#ef4444' }}>*</span>
                    </span>
                  </div>

                  {userAddresses && userAddresses.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setUseCustomAddress(!useCustomAddress);
                        if (!useCustomAddress) setSelectedAddress(null);
                        else setSelectedAddress(userAddresses[0]);
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#0284c7',
                        fontSize: '0.76rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        padding: 0
                      }}
                    >
                      {useCustomAddress ? 'Use Saved Address' : '+ Add New Address'}
                    </button>
                  )}
                </div>

                {/* Validation Error Banner */}
                {addressError && (
                  <div
                    style={{
                      backgroundColor: '#fef2f2',
                      border: '1.5px solid #fecaca',
                      borderRadius: '8px',
                      padding: '0.6rem 0.85rem',
                      marginBottom: '0.75rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      color: '#991b1b',
                      fontSize: '0.78rem',
                      fontWeight: 700
                    }}
                  >
                    <AlertCircle size={16} color="#dc2626" style={{ flexShrink: 0 }} />
                    <span>{addressError}</span>
                  </div>
                )}

                {/* Saved Addresses (Auto-selected if available) */}
                {userAddresses && userAddresses.length > 0 && !useCustomAddress ? (
                  <div className="cart-address-options">
                    {userAddresses.map((addr) => (
                      <label
                        key={addr.id}
                        className={`cart-addr-radio ${selectedAddress?.id === addr.id ? 'active' : ''}`}
                        onClick={() => setSelectedAddress(addr)}
                      >
                        <input
                          type="radio"
                          name="cartAddress"
                          checked={selectedAddress?.id === addr.id}
                          onChange={() => setSelectedAddress(addr)}
                        />
                        <span>
                          <strong>{addr.tag || 'Saved Address'}:</strong> {addr.street}{addr.landmark ? `, Landmark: ${addr.landmark}` : ''}, {addr.city} ({addr.pincode})
                          {addr.recipient && <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Recipient: {addr.recipient} {addr.phone ? `(${addr.phone})` : ''}</div>}
                        </span>
                      </label>
                    ))}
                  </div>
                ) : (
                  /* Complete Detailed Address Form (Shown if no saved address or + New Address clicked) */
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.45rem' }}>
                      <div>
                        <label style={{ fontSize: '0.7rem', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '2px' }}>
                          Full Name <span style={{ color: '#ef4444' }}>*</span>
                        </label>
                        <input
                          type="text"
                          className="cart-address-input"
                          value={recipientName}
                          onChange={(e) => {
                            setRecipientName(e.target.value);
                            if (addressError) setAddressError('');
                          }}
                          placeholder="Recipient Name"
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.7rem', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '2px' }}>
                          Contact Phone <span style={{ color: '#ef4444' }}>*</span>
                        </label>
                        <input
                          type="tel"
                          className="cart-address-input"
                          value={contactPhone}
                          onChange={(e) => {
                            setContactPhone(e.target.value);
                            if (addressError) setAddressError('');
                          }}
                          placeholder="10-digit Mobile No."
                        />
                      </div>
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '2px' }}>
                        Contact Email Address <span style={{ color: '#ef4444' }}>*</span>
                      </label>
                      <input
                        type="email"
                        className="cart-address-input"
                        value={contactEmail}
                        onChange={(e) => {
                          setContactEmail(e.target.value);
                          if (addressError) setAddressError('');
                        }}
                        placeholder="e.g. you@example.com"
                      />
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '2px' }}>
                        House / Flat / Street / Area <span style={{ color: '#ef4444' }}>*</span>
                      </label>
                      <input
                        type="text"
                        className="cart-address-input"
                        value={streetAddress}
                        onChange={(e) => {
                          setStreetAddress(e.target.value);
                          if (addressError) setAddressError('');
                        }}
                        placeholder="Flat/House No., Building Name, Street, Locality"
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr', gap: '0.45rem' }}>
                      <div>
                        <label style={{ fontSize: '0.7rem', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '2px' }}>
                          City <span style={{ color: '#ef4444' }}>*</span>
                        </label>
                        <input
                          type="text"
                          className="cart-address-input"
                          value={city}
                          onChange={(e) => {
                            setCity(e.target.value);
                            if (addressError) setAddressError('');
                          }}
                          placeholder="City"
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.7rem', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '2px' }}>
                          State
                        </label>
                        <input
                          type="text"
                          className="cart-address-input"
                          value={stateName}
                          onChange={(e) => setStateName(e.target.value)}
                          placeholder="State"
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.7rem', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '2px' }}>
                          PIN Code <span style={{ color: '#ef4444' }}>*</span>
                        </label>
                        <input
                          type="text"
                          className="cart-address-input"
                          value={pincode}
                          onChange={(e) => {
                            setPincode(e.target.value);
                            if (addressError) setAddressError('');
                          }}
                          placeholder="6 Digits"
                          maxLength={6}
                        />
                      </div>
                    </div>

                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 700, color: '#64748b', display: 'block', marginBottom: '2px' }}>
                        Nearby Landmark (Optional)
                      </label>
                      <input
                        type="text"
                        className="cart-address-input"
                        value={customLandmark}
                        onChange={(e) => setCustomLandmark(e.target.value)}
                        placeholder="e.g. Near City Hospital / Metro Gate 2"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* 2. Detailed Order Verification Bill & BlueDart Shipping */}
              <div style={{ background: '#ffffff', border: '1.5px solid #cbd5e1', borderRadius: '12px', padding: '0.95rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.7rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Receipt size={16} color="#0284c7" />
                    <span style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--navy)' }}>
                      Order Verification Bill
                    </span>
                  </div>
                  <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b' }}>
                    {totalItems} {totalItems === 1 ? 'Item' : 'Items'}
                  </span>
                </div>

                {/* Itemized Product Lines */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  {cart.map((it, i) => {
                    const unitP = typeof it.price === 'number'
                      ? it.price
                      : parseInt(String(it.price).replace(/[^0-9]/g, ''), 10) || 0;
                    const qty = it.quantity || 1;
                    return (
                      <div
                        key={`bill-${it.id}-${i}`}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                          gap: '0.5rem',
                          fontSize: '0.8rem',
                          paddingBottom: '0.4rem',
                          borderBottom: i === cart.length - 1 ? 'none' : '1px dashed #e2e8f0'
                        }}
                      >
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 700, color: '#0f172a' }}>{it.name}</div>
                          <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                            Qty: {qty} × ₹{unitP.toLocaleString('en-IN')}
                            {it.size ? ` • Size: ${it.size}` : ''}
                          </div>
                        </div>
                        <div style={{ fontWeight: 800, color: '#0f172a', whiteSpace: 'nowrap' }}>
                          ₹{(unitP * qty).toLocaleString('en-IN')}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* BlueDart Shipping Highlight */}
                <div
                  style={{
                    background: '#eff6ff',
                    border: '1px solid #bfdbfe',
                    borderRadius: '8px',
                    padding: '0.55rem 0.75rem',
                    marginBottom: '0.75rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontSize: '0.78rem',
                    color: '#1e40af',
                    fontWeight: 700
                  }}
                >
                  <Truck size={16} color="#2563eb" style={{ flexShrink: 0 }} />
                  <span>Shipped via BlueDart Express Shipping (Insured &amp; Tracked)</span>
                </div>

                {/* Bill Breakdown */}
                <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '0.6rem', fontSize: '0.82rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569', marginBottom: '0.3rem' }}>
                    <span>Items Subtotal (Excl. GST):</span>
                    <span style={{ fontWeight: 700, color: '#0f172a' }}>₹{subtotal.toLocaleString('en-IN')}</span>
                  </div>
                  {couponDiscount > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#059669', fontWeight: 800, marginBottom: '0.3rem' }}>
                      <span>3D Coupon Discount ({appliedCoupon?.code}):</span>
                      <span>-₹{couponDiscount.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569', marginBottom: '0.3rem' }}>
                    <span>BlueDart Shipping:</span>
                    <span style={{ fontWeight: 800, color: deliveryFee === 0 ? '#16a34a' : '#0f172a' }}>
                      {deliveryFee === 0 ? 'FREE (Above ₹1,000)' : `₹${deliveryFee}`}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#b45309', marginBottom: '0.45rem' }}>
                    <span>GST (18%):</span>
                    <span style={{ fontWeight: 700 }}>+₹{gstAmount.toLocaleString('en-IN')}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.5rem', borderTop: '1.5px dashed #cbd5e1' }}>
                    <span style={{ fontWeight: 800, color: '#0f172a', fontSize: '0.92rem' }}>Final Payable Total:</span>
                    <span style={{ fontFamily: 'var(--font-head)', fontSize: '1.25rem', fontWeight: 900, color: 'var(--navy)' }}>
                      ₹{totalAmount.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>

              {/* 3. Payment Method: 100% Online vs Cash on Delivery (10% Advance + 90% COD) */}
              <div style={{ background: '#f8fafc', border: '1.5px solid #cbd5e1', borderRadius: '12px', padding: '0.9rem', marginTop: '0.9rem' }}>
                <div style={{ fontSize: '0.86rem', fontWeight: 800, color: 'var(--navy)', marginBottom: '0.6rem' }}>
                  Select Payment Option
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                  <label
                    onClick={() => setPaymentMethod('online')}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.6rem',
                      padding: '0.7rem',
                      borderRadius: '10px',
                      border: paymentMethod === 'online' ? '2px solid #0284c7' : '1.5px solid #e2e8f0',
                      background: paymentMethod === 'online' ? '#f0f9ff' : '#ffffff',
                      cursor: 'pointer'
                    }}
                  >
                    <input
                      type="radio"
                      name="cartPaymentMethod"
                      checked={paymentMethod === 'online'}
                      onChange={() => setPaymentMethod('online')}
                      style={{ marginTop: '3px', accentColor: '#0284c7' }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '0.84rem', color: '#0f172a' }}>
                        <span>💳 Pay 100% Online (UPI / Card)</span>
                        <span style={{ color: '#0284c7' }}>₹{totalAmount.toLocaleString('en-IN')}</span>
                      </div>
                      <div style={{ fontSize: '0.74rem', color: '#64748b', marginTop: '2px' }}>
                        Instant confirmation. ₹0 due at delivery.
                      </div>
                    </div>
                  </label>

                  <label
                    onClick={() => setPaymentMethod('cod_10')}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.6rem',
                      padding: '0.7rem',
                      borderRadius: '10px',
                      border: paymentMethod === 'cod_10' ? '2px solid #d97706' : '1.5px solid #e2e8f0',
                      background: paymentMethod === 'cod_10' ? '#fffbeb' : '#ffffff',
                      cursor: 'pointer'
                    }}
                  >
                    <input
                      type="radio"
                      name="cartPaymentMethod"
                      checked={paymentMethod === 'cod_10'}
                      onChange={() => setPaymentMethod('cod_10')}
                      style={{ marginTop: '3px', accentColor: '#d97706' }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '0.84rem', color: '#0f172a' }}>
                        <span>💵 Cash on Delivery (10% Advance + 90% COD)</span>
                        <span style={{ color: '#b45309' }}>10% Now</span>
                      </div>
                      <div style={{ fontSize: '0.74rem', color: '#78350f', marginTop: '3px', lineHeight: 1.4 }}>
                        Pay <strong>10% initial advance (₹{Math.round(totalAmount * 0.10).toLocaleString('en-IN')})</strong> now to confirm order, and pay remaining <strong>90% (₹{(totalAmount - Math.round(totalAmount * 0.10)).toLocaleString('en-IN')})</strong> in Cash on Delivery.
                      </div>
                    </div>
                  </label>
                </div>
              </div>
            </div>

            {/* Checkout Footer */}
            <div className="cart-drawer-footer">
              <button
                type="button"
                className="cart-checkout-btn"
                onClick={handleCheckout}
                disabled={isPlacingOrder}
              >
                {isPlacingOrder
                  ? 'Confirming Order...'
                  : paymentMethod === 'cod_10'
                    ? `Pay 10% Advance (₹${advanceAmount.toLocaleString('en-IN')}) & Place COD Order`
                    : `Confirm & Pay ₹${totalAmount.toLocaleString('en-IN')}`}
                <ArrowRight size={16} />
              </button>

              {!user && (
                <p style={{ textAlign: 'center', margin: '0.6rem 0 0', fontSize: '0.75rem', color: '#64748b' }}>
                  Tip: <span style={{ color: 'var(--neon)', cursor: 'pointer', fontWeight: 600 }} onClick={onOpenAuth}>Sign In</span> to save &amp; auto-select your addresses.
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  Zap,
  Ruler,
  Layers,
  ShieldCheck,
  Truck,
  RotateCcw,
  ArrowLeft,
  ExternalLink,
  Upload,
  CheckCircle2,
  Star,
  Share2,
  Shield
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { get3DStudioItems, INITIAL_3D_STUDIO, get3DCoupons, validate3DCoupon, calculate3DCouponDiscount } from '../../services/firebase';
import ImageSlider from '../../components/ImageSlider/ImageSlider';

export default function PrintDetailPage({ onAddToCart, onOpenQuote }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSizeIndex, setSelectedSizeIndex] = useState(1); // default 20cm (Most Popular)
  const [showCustomPhotoSection, setShowCustomPhotoSection] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [uploadedPhotoPreview, setUploadedPhotoPreview] = useState(null);
  const [photoError, setPhotoError] = useState(false);
  const [engravingText, setEngravingText] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [coupons3D, setCoupons3D] = useState([]);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponFeedback, setCouponFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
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
            text: `Coupon ${res.coupon.code} applied (${res.coupon.discountType === 'flat' ? `₹${res.coupon.discountValue} OFF` : `${res.coupon.discountValue}% OFF`})!`
          });
        }
      }
    }).catch(() => { });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchItem = async () => {
      setLoading(true);
      try {
        const catalog = await get3DStudioItems();
        let found = catalog.find((i) => i.id === id);
        if (!found) {
          found = INITIAL_3D_STUDIO.find((i) => i.id === id) || INITIAL_3D_STUDIO[0];
        }
        setItem(found);
        document.title = `${found?.name || '3D Product Details'} | NaviDron 3D Studio`;
      } catch (e) {
        console.error('Error loading 3D product:', e);
        const fallback = INITIAL_3D_STUDIO.find((i) => i.id === id) || INITIAL_3D_STUDIO[0];
        setItem(fallback);
      } finally {
        setLoading(false);
      }
    };
    fetchItem();
  }, [id]);

  if (loading) {
    return (
      <div style={{ paddingTop: '100px', minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#ffffff' }}>
        <div style={{ textAlign: 'center', color: '#64748b' }}>
          <div style={{ width: '40px', height: '40px', border: '3px solid #e2e8f0', borderTopColor: '#00c8ff', borderRadius: '50%', margin: '0 auto 1rem', animation: 'spin 0.8s linear infinite' }} />
          <p style={{ fontWeight: 600 }}>Loading 3D Product Specifications...</p>
        </div>
      </div>
    );
  }

  if (!item) {
    return (
      <div style={{ paddingTop: '120px', minHeight: '70vh', textAlign: 'center', background: '#ffffff' }}>
        <h2>Product Not Found</h2>
        <p style={{ color: '#64748b', marginTop: '0.5rem' }}>The requested 3D product could not be located.</p>
        <Link to="/prints" className="btn btn-primary" style={{ marginTop: '1.5rem', display: 'inline-flex' }}>
          <ArrowLeft size={16} /> Return to 3D Studio
        </Link>
      </div>
    );
  }

  const basePrice = typeof item.price === 'number'
    ? item.price
    : parseInt(String(item.price).replace(/[^0-9]/g, ''), 10) || 899;

  const p8 = typeof item.price8Inch === 'number' && item.price8Inch > 0
    ? item.price8Inch
    : (typeof item.price20cm === 'number' && item.price20cm > 0 ? item.price20cm : (item.sizeOptions?.find((s) => s.size.includes('20') || s.size.includes('8'))?.price || basePrice));

  const p6 = typeof item.price6Inch === 'number' && item.price6Inch > 0
    ? item.price6Inch
    : (typeof item.price15cm === 'number' && item.price15cm > 0 ? item.price15cm : (item.sizeOptions?.find((s) => s.size.includes('15') || s.size.includes('6'))?.price || Math.max(299, p8 - 250)));

  const p10 = typeof item.price10Inch === 'number' && item.price10Inch > 0
    ? item.price10Inch
    : (typeof item.price24cm === 'number' && item.price24cm > 0 ? item.price24cm : (item.sizeOptions?.find((s) => s.size.includes('24') || s.size.includes('10'))?.price || (p8 + 450)));

  const categoryStr = (item.category || '').toLowerCase();
  const nameStr = (item.name || '').toLowerCase();
  const idStr = (item.id || '').toLowerCase();

  // Size chart ONLY for: 3D model, 3D Lithophane, Game Characters, Movie Characters, Anime Characters
  // In Others & Accessories, size chart is NOT present (Only Fix price)
  const is3DModel = categoryStr.includes('3d model') || categoryStr.includes('person') || categoryStr.includes('2d to 3d') || nameStr.includes('sculpt') || nameStr.includes('bust') || idStr.includes('pers');
  const isLithophane = categoryStr.includes('litho') || nameStr.includes('litho') || idStr.includes('litho');
  const isGameChar = categoryStr.includes('game') || idStr.includes('gta') || idStr.includes('val');
  const isMovieChar = categoryStr.includes('movie') || categoryStr.includes('cinema') || idStr.includes('mov');
  const isAnimeChar = categoryStr.includes('anime') || nameStr.includes('luffy') || nameStr.includes('goku') || nameStr.includes('naruto') || nameStr.includes('tanjiro');

  const defaultSizeChart = is3DModel || isLithophane || isGameChar || isMovieChar || isAnimeChar;
  const hasSizeChart = typeof item.showSizeChart === 'boolean' ? item.showSizeChart : defaultSizeChart;

  // Photo upload ONLY present in 3D model and 3D lithopane
  const isPhotoUploadSupported = is3DModel || isLithophane;

  // Core Density: Editable in Admin (default 15% Strength, 100% Solid Optical Infill for Lithophane)
  const densityLabel = item.infill && item.infill !== '25% Strength'
    ? item.infill
    : (isLithophane ? '100% Solid Optical Infill' : '15% Strength');
  const densityPercent = densityLabel;
  const densityDesc = isLithophane
    ? '100% solid optical density — allows backlight to reveal photographic contrast'
    : `${densityLabel} core infill — optimal strength, durability & surface finish`;

  // Dynamic size options controlled by Admin (supports cm/inch, custom count, printTime, dimension)
  const sizeOptions = hasSizeChart
    ? (Array.isArray(item.sizeOptions) && item.sizeOptions.length > 0
      ? item.sizeOptions.map((opt, idx) => ({
        size: opt.size || '20cm',
        unit: opt.unit || (String(opt.size || '').toLowerCase().includes('inch') ? 'inch' : 'cm'),
        price: typeof opt.price === 'number' ? opt.price : (parseInt(String(opt.price || 0).replace(/[^0-9]/g, ''), 10) || p8),
        printTime: opt.printTime || '6h 30m',
        dimension: opt.dimension || '',
        weight: opt.weight || '180g',
        tier: opt.tier || (idx === 0 ? 'Compact' : idx === 1 ? 'Most Popular' : `Option ${idx + 1}`),
        isPopular: typeof opt.isPopular === 'boolean' ? opt.isPopular : idx === 1
      }))
      : [
        { size: "15cm", unit: "cm", price: p6, printTime: "3h 45m", dimension: "15 × 10 × 8 cm", weight: "120g", tier: "Compact Desk", isPopular: false },
        { size: "20cm", unit: "cm", price: p8, printTime: "6h 30m", dimension: "20 × 13 × 10 cm", weight: "240g", tier: "Most Popular", isPopular: true },
        { size: "24cm", unit: "cm", price: p10, printTime: "11h 15m", dimension: "24 × 16 × 12 cm", weight: "420g", tier: "Grand Display", isPopular: false }
      ])
    : [
      { size: "Standard", unit: "", price: basePrice, printTime: item.printTime || "Standard", dimension: "", weight: "Standard", tier: "Standard", isPopular: false }
    ];

  const safeSelectedIdx = selectedSizeIndex < sizeOptions.length ? selectedSizeIndex : 0;
  const currentOption = hasSizeChart
    ? (sizeOptions[safeSelectedIdx] || sizeOptions[0])
    : sizeOptions[0];

  const unitPrice = currentOption.price;
  const totalPrice = unitPrice * quantity;

  const stockCount = typeof item.quantity === 'number'
    ? item.quantity
    : (item.quantity !== undefined ? (parseInt(String(item.quantity), 10) || 0) : 25);
  const isOutOfStock = stockCount <= 0;

  const images = Array.isArray(item.images) && item.images.length > 0
    ? item.images
    : [item.image || '/images/anime_figure_3d.jpg'];

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoError(false);
      const reader = new FileReader();
      reader.onload = (event) => setUploadedPhotoPreview(event.target.result);
      reader.readAsDataURL(file);
    }
  };

  const handleApplyCoupon = () => {
    const res = validate3DCoupon(couponInput, coupons3D);
    if (!res.valid) {
      setAppliedCoupon(null);
      localStorage.removeItem('navidron_applied_3d_coupon');
      setCouponFeedback({ type: 'error', text: res.error });
      return;
    }
    setAppliedCoupon(res.coupon);
    setCouponInput(res.coupon.code);
    localStorage.setItem('navidron_applied_3d_coupon', res.coupon.code);
    setCouponFeedback({
      type: 'success',
      text: `Coupon ${res.coupon.code} applied (${res.coupon.discountType === 'flat' ? `₹${res.coupon.discountValue} OFF` : `${res.coupon.discountValue}% OFF`})!`
    });
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput('');
    setCouponFeedback({ type: '', text: '' });
    localStorage.removeItem('navidron_applied_3d_coupon');
  };

  const couponDiscount = calculate3DCouponDiscount(appliedCoupon, totalPrice);
  const finalDiscountedTotal = Math.max(0, totalPrice - couponDiscount);

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    if (isPhotoUploadSupported && !uploadedPhotoPreview) {
      setPhotoError(true);
      document.getElementById('compulsory-photo-upload')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    try {
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
    } catch (_) { }

    const printMaterial = isLithophane
      ? 'Translucent Optical PLA'
      : (item.material || 'FDM Precision Tough PLA');

    if (appliedCoupon?.code) {
      localStorage.setItem('navidron_applied_3d_coupon', appliedCoupon.code);
    }

    if (onAddToCart) {
      onAddToCart({
        id: `${item.id}-${currentOption.size.replace(/[^a-zA-Z0-9]/g, '')}`,
        productId: item.productId || item.id,
        name: item.name,
        category: item.category || '3D Studio',
        brand: item.brand || 'P_Brothers × NaviDron 3D',
        is3DProduct: true,
        size: currentOption.size,
        strength: densityLabel,
        infill: densityPercent,
        material: printMaterial,
        price: unitPrice,
        quantity: quantity,
        image: images[0],
        customEngraving: (isPhotoUploadSupported && engravingText) ? engravingText : undefined,
        uploadedPhoto: (isPhotoUploadSupported && uploadedPhotoPreview) ? uploadedPhotoPreview : undefined,
        hasCustomPhoto: isPhotoUploadSupported && !!uploadedPhotoPreview
      });
    } else if (onOpenQuote) {
      onOpenQuote();
    }
  };

  const handleBuyNow = () => {
    handleAddToCart();
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  return (
    <div style={{ paddingTop: '84px', backgroundColor: '#ffffff', minHeight: '100vh', color: '#0a0f2e' }}>
      {/* Top Breadcrumb & Actions Bar */}
      <div style={{ borderBottom: '1px solid #f1f5f9', backgroundColor: '#fafcff' }}>
        <div style={{ maxWidth: '1360px', margin: '0 auto', padding: '0.85rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: '#64748b' }}>
            <Link to="/" style={{ color: '#64748b', textDecoration: 'none' }}>Home</Link>
            <span>/</span>
            <Link to="/prints" style={{ color: '#64748b', textDecoration: 'none' }}>3D Studio</Link>
            <span>/</span>
            <span style={{ color: '#0a0f2e', fontWeight: 600 }}>{item.name}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <button
              onClick={handleCopyLink}
              type="button"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                fontSize: '0.8rem',
                fontWeight: 600,
                color: '#475569',
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                padding: '0.4rem 0.85rem',
                borderRadius: '8px',
                cursor: 'pointer'
              }}
            >
              <Share2 size={13} /> {copiedLink ? 'Link Copied!' : 'Share Product'}
            </button>

            <a
              href={`/prints/${item.id}`}
              target="_blank"
              rel="noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                fontSize: '0.8rem',
                fontWeight: 600,
                color: '#00c8ff',
                backgroundColor: 'rgba(0,200,255,0.08)',
                border: '1px solid rgba(0,200,255,0.3)',
                padding: '0.4rem 0.85rem',
                borderRadius: '8px',
                textDecoration: 'none'
              }}
            >
              <ExternalLink size={13} /> Open in New Window
            </a>
          </div>
        </div>
      </div>

      {/* Main Product Showcase Section */}
      <div className="catalog-page-shell" style={{ maxWidth: '1360px', paddingBottom: '4.5rem' }}>
        <div className="detail-2col-grid">

          {/* LEFT: Multi-Photo Slider Gallery */}
          <div>
            <div style={{ position: 'sticky', top: '100px' }}>
              <ImageSlider
                images={images}
                alt={item.name}
                aspectRatio="4/5"
                objectFit="contain"
                showThumbnails={true}
              />

              {/* Quality & Production Guarantees */}
              <div
                style={{
                  marginTop: '1.75rem',
                  padding: '1.25rem',
                  borderRadius: '12px',
                  backgroundColor: '#f8faff',
                  border: '1px solid #e2e8f0',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: '1rem',
                  textAlign: 'center'
                }}
              >
                <div>
                  <ShieldCheck size={20} color="#00c8ff" style={{ margin: '0 auto 0.35rem' }} />
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#0a0f2e' }}>FDM Precision</div>
                  <div style={{ fontSize: '0.68rem', color: '#64748b' }}>0.2mm layer &bull; 0.4mm nozzle</div>
                </div>
                <div>
                  <ShieldCheck size={20} color="#10b981" style={{ margin: '0 auto 0.35rem' }} />
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#0a0f2e' }}>Industrial Tough PLA</div>
                  <div style={{ fontSize: '0.68rem', color: '#64748b' }}>Precision rigid thermoplastic</div>
                </div>
              </div>

              {/* Material & Print Details Table (100% FDM) */}
              <div
                style={{
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                  overflow: 'hidden',
                  marginTop: '1.25rem',
                  fontSize: '0.84rem'
                }}
              >
                <div style={{ backgroundColor: '#f8faff', padding: '0.75rem 1rem', fontWeight: 800, color: '#0a0f2e', borderBottom: '1px solid #e2e8f0' }}>
                  🖨️ FDM 3D Manufacturing Specifications
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', padding: '0.65rem 1rem', borderBottom: '1px solid #f1f5f9', gap: '0.5rem' }}>
                  <span style={{ color: '#64748b' }}>Printer Architecture:</span>
                  <span style={{ fontWeight: 600, color: '#0a0f2e' }}>Industrial FDM (Fused Deposition Modeling)</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', padding: '0.65rem 1rem', borderBottom: '1px solid #f1f5f9', gap: '0.5rem' }}>
                  <span style={{ color: '#64748b' }}>Extrusion Nozzle:</span>
                  <span style={{ fontWeight: 600, color: '#0a0f2e' }}>0.4mm High-Precision Brass Nozzle</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', padding: '0.65rem 1rem', borderBottom: '1px solid #f1f5f9', gap: '0.5rem' }}>
                  <span style={{ color: '#64748b' }}>Layer Precision:</span>
                  <span style={{ fontWeight: 600, color: '#0a0f2e' }}>0.2mm Ultra-Fine Detail</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', padding: '0.65rem 1rem', borderBottom: '1px solid #f1f5f9', gap: '0.5rem' }}>
                  <span style={{ color: '#64748b' }}>Selected Material:</span>
                  <span style={{ fontWeight: 600, color: '#0a0f2e' }}>{isLithophane ? 'Translucent Optical PLA' : (item.material || 'FDM Precision Tough PLA')}</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', padding: '0.65rem 1rem', borderBottom: '1px solid #f1f5f9', gap: '0.5rem' }}>
                  <span style={{ color: '#64748b' }}>Core Infill / Strength:</span>
                  <span style={{ fontWeight: 700, color: isLithophane ? '#d97706' : '#0077b6' }}>{densityLabel}</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', padding: '0.65rem 1rem', gap: '0.5rem' }}>
                  <span style={{ color: '#64748b' }}>Post-Processing:</span>
                  <span style={{ fontWeight: 600, color: '#0a0f2e' }}>Support Removal, Heat-Deburred & Quality Verified</span>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Product Specs, Size Calculator & Buy Controls */}
          <div>
            {/* Category & Badge */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem' }}>
              <span
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: '#00c8ff',
                  backgroundColor: 'rgba(0,200,255,0.08)',
                  padding: '4px 10px',
                  borderRadius: '6px'
                }}
              >
                {item.category || '3D Studio'}
              </span>

              {item.badge && (
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    color: '#ffffff',
                    backgroundColor: '#ff00aa',
                    padding: '3px 9px',
                    borderRadius: '20px'
                  }}
                >
                  {item.badge}
                </span>
              )}

              {/* PRODUCT ID BADGE */}
              <span
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  fontFamily: 'monospace',
                  color: '#be185d',
                  backgroundColor: '#fdf2f8',
                  border: '1px solid #fbcfe8',
                  padding: '4px 10px',
                  borderRadius: '6px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
                title="Product ID / SKU"
              >
                <span>Product ID:</span>
                <strong>{item.productId || item.id}</strong>
              </span>

              {isOutOfStock ? (
                <span
                  style={{
                    fontSize: '0.78rem',
                    fontWeight: 800,
                    color: '#ffffff',
                    backgroundColor: '#ef4444',
                    padding: '3px 9px',
                    borderRadius: '6px',
                    marginLeft: 'auto'
                  }}
                >
                  Out of Stock
                </span>
              ) : (
                <span style={{ fontSize: '0.78rem', color: '#10b981', fontWeight: 700, marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <CheckCircle2 size={14} /> In Stock ({stockCount} available)
                </span>
              )}
            </div>

            {/* Product Title */}
            <h1
              style={{
                fontFamily: 'var(--font-head)',
                fontSize: 'clamp(1.6rem, 3.5vw, 2.3rem)',
                fontWeight: 900,
                color: '#0a0f2e',
                lineHeight: 1.25,
                marginBottom: '0.6rem'
              }}
            >
              {item.name}
            </h1>

            {/* Brand & Rating Strip */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem', fontSize: '0.85rem' }}>
              <span style={{ color: '#64748b' }}>
                Studio / Brand: <strong style={{ color: '#0a0f2e' }}>{item.brand || 'P_Brothers × NaviDron 3D'}</strong>
              </span>
              <span style={{ color: '#cbd5e1' }}>|</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '3px', color: '#f59e0b', fontWeight: 700 }}>
                <Star size={14} fill="#f59e0b" />
                <span>4.9 / 5.0</span>
                <span style={{ color: '#94a3b8', fontWeight: 400, fontSize: '0.78rem' }}>(128 verified prints)</span>
              </div>
            </div>

            {/* Description */}
            <p style={{ color: '#475569', fontSize: '0.98rem', lineHeight: '1.7', marginBottom: '1.75rem' }}>
              {item.desc}
            </p>

            {/* SIZE SELECTION & DYNAMIC PRICE CALCULATOR - ONLY IN (3D Model, 3D Lithophane, Game Characters, Anime Characters) */}
            {hasSizeChart ? (
              <div
                style={{
                  backgroundColor: '#ffffff',
                  border: '1.5px solid #e2e8f0',
                  borderRadius: '16px',
                  padding: '1.5rem',
                  marginBottom: '1.5rem',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.03)'
                }}
              >
                <style>{`
                  @keyframes sizeGlowPulse {
                    0%, 100% {
                      box-shadow: 0 0 0 2px #0284c7, 0 8px 24px rgba(2, 132, 199, 0.18);
                    }
                    50% {
                      box-shadow: 0 0 0 3.5px #00b4d8, 0 12px 30px rgba(0, 180, 216, 0.32);
                    }
                  }
                  .premium-size-card {
                    position: relative;
                    padding: 1.2rem 0.85rem 1rem;
                    border-radius: 14px;
                    background: #ffffff;
                    border: 2px solid #e2e8f0;
                    cursor: pointer;
                    transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.25s ease, box-shadow 0.25s ease, background 0.25s ease;
                    text-align: center;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justifyContent: center;
                    user-select: none;
                  }
                  .premium-size-card:hover {
                    transform: translateY(-4px) scale(1.02);
                    border-color: #38bdf8;
                    box-shadow: 0 8px 20px rgba(2, 132, 199, 0.14);
                  }
                  .premium-size-card.active {
                    border-color: #0284c7;
                    background: linear-gradient(180deg, #f0f9ff 0%, #ffffff 100%);
                    animation: sizeGlowPulse 2.8s ease-in-out infinite;
                    transform: translateY(-3px) scale(1.025);
                  }
                  .premium-badge-popular {
                    position: absolute;
                    top: -11px;
                    left: 50%;
                    transform: translateX(-50%);
                    background: linear-gradient(135deg, #0284c7 0%, #0369a1 100%);
                    color: #ffffff;
                    font-size: 0.65rem;
                    font-weight: 800;
                    padding: 2.5px 10px;
                    border-radius: 999px;
                    letter-spacing: 0.5px;
                    text-transform: uppercase;
                    white-space: nowrap;
                    box-shadow: 0 2px 8px rgba(2, 132, 199, 0.35);
                  }
                  .premium-badge-tier {
                    position: absolute;
                    top: -10px;
                    left: 50%;
                    transform: translateX(-50%);
                    background: #f1f5f9;
                    color: #475569;
                    border: 1px solid #cbd5e1;
                    font-size: 0.62rem;
                    font-weight: 700;
                    padding: 2px 8px;
                    border-radius: 999px;
                    letter-spacing: 0.4px;
                    text-transform: uppercase;
                    white-space: nowrap;
                  }
                `}</style>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                  <label style={{ fontSize: '0.88rem', fontWeight: 800, color: '#0a0f2e', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Ruler size={16} color="#0077b6" /> 1. Select Print Size:
                  </label>
                  <span style={{ fontSize: '0.78rem', color: '#0077b6', fontWeight: 700 }}>
                    {sizeOptions.map((s) => s.size).join(' • ')}
                  </span>
                </div>

                {/* Premium Animated Size Selection Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(125px, 1fr))', gap: '0.85rem', marginBottom: '1.25rem', marginTop: '0.85rem' }}>
                  {sizeOptions.map((opt, idx) => {
                    const isSelected = idx === safeSelectedIdx;
                    return (
                      <div
                        key={idx}
                        className={`premium-size-card ${isSelected ? 'active' : ''}`}
                        onClick={() => setSelectedSizeIndex(idx)}
                      >
                        {opt.isPopular ? (
                          <span className="premium-badge-popular">★ MOST POPULAR</span>
                        ) : (
                          <span className="premium-badge-tier">{opt.tier}</span>
                        )}

                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '3px' }}>
                          <span style={{ fontSize: '1.2rem', fontWeight: 900, color: isSelected ? '#0284c7' : '#0f172a', letterSpacing: '-0.3px' }}>
                            {opt.size}
                          </span>
                          {isSelected && (
                            <CheckCircle2 size={16} color="#0284c7" />
                          )}
                        </div>

                        <div style={{ fontSize: '1.05rem', fontWeight: 900, color: isSelected ? '#0369a1' : '#334155' }}>
                          ₹{opt.price.toLocaleString('en-IN')}
                        </div>

                        <div style={{ fontSize: '0.72rem', color: isSelected ? '#0284c7' : '#94a3b8', marginTop: '4px', fontWeight: 600 }}>
                          {opt.printTime}{opt.weight ? ` • ${opt.weight}` : ''}
                        </div>
                        {opt.dimension && (
                          <div style={{ fontSize: '0.68rem', color: '#64748b', marginTop: '2px', fontWeight: 600 }}>
                            📐 {opt.dimension}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Density Indicator: 100% Solid Optical Infill for 3D Lithophane, 25% Strength for all others */}
                <div
                  style={{
                    borderTop: '1px solid #f1f5f9',
                    paddingTop: '0.9rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '0.5rem'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Shield size={16} color={isLithophane ? '#d97706' : '#0284c7'} />
                    <span style={{ fontSize: '0.88rem', fontWeight: 800, color: '#0a0f2e' }}>
                      Core Density:
                    </span>
                    <span
                      style={{
                        fontSize: '0.8rem',
                        fontWeight: 800,
                        backgroundColor: isLithophane ? 'rgba(217, 119, 6, 0.12)' : 'rgba(2, 132, 199, 0.1)',
                        color: isLithophane ? '#b45309' : '#0284c7',
                        padding: '2px 9px',
                        borderRadius: '6px'
                      }}
                    >
                      {densityLabel}
                    </span>
                  </div>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                    {densityDesc}
                  </span>
                </div>
              </div>
            ) : (
              <div
                style={{
                  backgroundColor: '#f8fafc',
                  border: '1.5px solid #e2e8f0',
                  borderRadius: '16px',
                  padding: '1.25rem',
                  marginBottom: '1.5rem'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.88rem', fontWeight: 800, color: '#0f172a' }}>
                    Standard Verified Dimensions (Fixed Price)
                  </span>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#059669', backgroundColor: '#ecfdf5', padding: '3px 8px', borderRadius: '4px' }}>
                    Only Fix Price
                  </span>
                </div>
                <p style={{ fontSize: '0.82rem', color: '#64748b', margin: 0 }}>
                  This product is manufactured to exact engineering standard specifications with fixed pricing. No size variation required.
                </p>
              </div>
            )}

            {/* Custom Photo Upload Section (ONLY FOR 3D Model and 3D Lithophane) */}
            {isPhotoUploadSupported && (
              <div
                id="compulsory-photo-upload"
                style={{
                  backgroundColor: photoError ? '#fef2f2' : '#fffdf5',
                  border: uploadedPhotoPreview ? '1.5px solid #10b981' : (photoError ? '2px solid #ef4444' : '1.5px dashed #f59e0b'),
                  borderRadius: '14px',
                  padding: '1.25rem',
                  marginBottom: '1.75rem'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Upload size={17} color={photoError ? '#dc2626' : '#d97706'} />
                    <span style={{ fontWeight: 800, fontSize: '0.9rem', color: photoError ? '#991b1b' : '#92400e' }}>
                      Attach Your Photo (Compulsory for 3D Model &amp; Lithophane) <span style={{ color: '#dc2626' }}>*</span>
                    </span>
                  </div>
                  <span style={{ fontSize: '0.72rem', color: uploadedPhotoPreview ? '#047857' : '#b45309', fontWeight: 700, backgroundColor: uploadedPhotoPreview ? 'rgba(16,185,129,0.15)' : 'rgba(245,158,11,0.15)', padding: '2px 8px', borderRadius: '4px' }}>
                    {uploadedPhotoPreview ? '✓ Photo Attached' : 'Required to Proceed'}
                  </span>
                </div>
                {/*
                {photoError && (
                  <div style={{ backgroundColor: '#fee2e2', border: '1px solid #ef4444', color: '#991b1b', padding: '0.5rem 0.75rem', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.75rem' }}>
                    ⚠️ Please upload your photo first before adding this 3D Model / 3D Lithophane to cart or making an order!
                  </div>
                )}
                
                <p style={{ fontSize: '0.78rem', color: '#64748b', marginBottom: '0.75rem' }}>
                  Upload your picture for a 3D curved lithophane or personalized custom figure. The image will be directly linked with your order so our technicians can prepare your print.
                </p>*/}

                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  <label
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      padding: '0.55rem 1.1rem',
                      borderRadius: '8px',
                      backgroundColor: '#ffffff',
                      border: '1.5px solid #f59e0b',
                      color: '#b45309',
                      fontWeight: 700,
                      fontSize: '0.82rem',
                      cursor: 'pointer'
                    }}
                  >
                    <Upload size={14} /> {uploadedPhotoPreview ? 'Change Attached Photo' : 'Upload Customer Photo'}
                    <input type="file" accept="image/*" onChange={handlePhotoUpload} style={{ display: 'none' }} />
                  </label>

                  {uploadedPhotoPreview && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                      <img
                        src={uploadedPhotoPreview}
                        alt="Uploaded Preview"
                        style={{ width: '46px', height: '46px', borderRadius: '6px', objectFit: 'cover', border: '2px solid #10b981' }}
                      />
                      <div>
                        <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 700, display: 'block' }}>
                          ✓ Photo attached successfully!
                        </span>
                        <button
                          type="button"
                          onClick={() => setUploadedPhotoPreview(null)}
                          style={{ background: 'transparent', border: 'none', color: '#ef4444', fontSize: '0.7rem', cursor: 'pointer', padding: 0 }}
                        >
                          Remove photo
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div style={{ marginTop: '0.85rem' }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '0.3rem' }}>
                    Optional Custom Name Engraving Plaque:
                  </label>
                  <input
                    type="text"
                    //placeholder="e.g., Happy 25th Birthday Priyanshu!"
                    value={engravingText}
                    onChange={(e) => setEngravingText(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.55rem 0.85rem',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      fontSize: '0.85rem'
                    }}
                  />
                </div>
              </div>
            )}

            {/* 3D Studio Coupon Code Box */}
            <div
              style={{
                padding: '1rem 1.15rem',
                borderRadius: '14px',
                backgroundColor: '#f0fdf4',
                border: '1.5px solid #bbf7d0',
                marginBottom: '1.15rem'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.55rem' }}>
                <span style={{ fontSize: '0.84rem', fontWeight: 800, color: '#065f46' }}>
                  🎟️ Have a 3D Studio &amp; Printing Coupon Code?
                </span>
                <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#047857', background: '#d1fae5', padding: '2px 8px', borderRadius: '999px' }}>
                  Valid on 3D Products
                </span>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleApplyCoupon();
                    }
                  }}
                  placeholder="Enter coupon code"
                  style={{
                    flex: 1,
                    padding: '0.55rem 0.85rem',
                    borderRadius: '8px',
                    border: '1.5px solid #86efac',
                    fontFamily: 'monospace',
                    fontWeight: 800,
                    fontSize: '0.88rem',
                    color: '#064e3b',
                    textTransform: 'uppercase',
                    outline: 'none'
                  }}
                />
                {appliedCoupon ? (
                  <button
                    type="button"
                    onClick={handleRemoveCoupon}
                    style={{
                      padding: '0.55rem 0.95rem',
                      borderRadius: '8px',
                      border: '1.5px solid #fca5a5',
                      backgroundColor: '#fef2f2',
                      color: '#dc2626',
                      fontWeight: 800,
                      fontSize: '0.8rem',
                      cursor: 'pointer'
                    }}
                  >
                    Remove
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    style={{
                      padding: '0.55rem 1.15rem',
                      borderRadius: '8px',
                      border: 'none',
                      backgroundColor: '#10b981',
                      color: '#ffffff',
                      fontWeight: 800,
                      fontSize: '0.82rem',
                      cursor: 'pointer'
                    }}
                  >
                    Apply
                  </button>
                )}
              </div>
              {couponFeedback.text && (
                <div style={{ marginTop: '0.45rem', fontSize: '0.78rem', fontWeight: 700, color: couponFeedback.type === 'success' ? '#047857' : '#dc2626' }}>
                  {couponFeedback.type === 'success' ? '✅ ' : '⚠️ '}
                  {couponFeedback.text}
                </div>
              )}
            </div>

            {/* Pricing Strip & Quantity */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '1.25rem',
                borderRadius: '14px',
                backgroundColor: '#f8faff',
                border: '1.5px solid #e2e8f0',
                marginBottom: '1.5rem',
                flexWrap: 'wrap',
                gap: '1rem'
              }}
            >
              <div>
                <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase' }}>
                  Total Price ({quantity} {quantity > 1 ? 'Units' : 'Unit'} — {currentOption.size}):
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginTop: '2px', flexWrap: 'wrap' }}>
                  <span style={{ fontFamily: 'var(--font-head)', fontSize: '2rem', fontWeight: 900, color: '#0a0f2e' }}>
                    ₹{finalDiscountedTotal.toLocaleString('en-IN')}
                  </span>
                  {couponDiscount > 0 && (
                    <>
                      <span style={{ fontSize: '1.05rem', color: '#94a3b8', textDecoration: 'line-through', fontWeight: 700 }}>
                        ₹{totalPrice.toLocaleString('en-IN')}
                      </span>
                      <span style={{ fontSize: '0.76rem', fontWeight: 800, color: '#047857', background: '#d1fae5', padding: '2px 8px', borderRadius: '6px' }}>
                        Saved ₹{couponDiscount.toLocaleString('en-IN')} ({appliedCoupon?.code})
                      </span>
                    </>
                  )}
                  <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
                    (₹{unitPrice.toLocaleString('en-IN')} / item)
                  </span>
                </div>
                <div style={{ marginTop: '0.45rem', fontSize: '0.78rem', color: '#475569', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    🚚 <strong>Delivery:</strong> {unitPrice >= 1000 ? 'FREE (Orders above ₹1,000)' : '₹169 per order (FREE on orders above ₹1,000)'}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#b45309' }}>
                    🏷️ <em>GST excluded from base price (18% GST will be added to final bill)</em>
                  </span>
                </div>
              </div>

              {/* Quantity Selector */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {isOutOfStock ? (
                  <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#dc2626', backgroundColor: '#fee2e2', padding: '4px 10px', borderRadius: '6px' }}>
                    0 Available (Out of Stock)
                  </span>
                ) : (
                  <>
                    <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#475569' }}>Qty:</span>
                    <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid #cbd5e1', borderRadius: '8px', backgroundColor: '#ffffff', overflow: 'hidden' }}>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        style={{ width: '34px', height: '34px', backgroundColor: '#ffffff', color: '#0a0f2e', fontWeight: 800, fontSize: '1.1rem', cursor: 'pointer' }}
                      >
                        -
                      </button>
                      <span style={{ width: '38px', textAlign: 'center', fontWeight: 800, fontSize: '0.95rem' }}>
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.min(stockCount, q + 1))}
                        style={{ width: '34px', height: '34px', backgroundColor: '#ffffff', color: '#0a0f2e', fontWeight: 800, fontSize: '1.1rem', cursor: 'pointer' }}
                      >
                        +
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* ACTION BUTTONS: Add to Cart and Buy Option */}
            {isOutOfStock ? (
              <div style={{ background: '#fef2f2', border: '1.5px solid #fecaca', borderRadius: '12px', padding: '1rem 1.25rem', textAlign: 'center' }}>
                <div style={{ color: '#dc2626', fontWeight: 900, fontSize: '1.05rem', marginBottom: '0.25rem' }}>
                  ⚠️ Currently Out of Stock
                </div>
                <div style={{ color: '#7f1d1d', fontSize: '0.82rem' }}>
                  This 3D figure is currently out of stock. You can check back soon or configure a custom lithophane/sculpt.
                </div>
              </div>
            ) : (
              <div className="detail-action-buttons">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  style={{
                    padding: '1rem',
                    borderRadius: '12px',
                    backgroundColor: '#ffffff',
                    border: '2px solid #00c8ff',
                    color: '#0077b6',
                    fontFamily: 'var(--font-head)',
                    fontSize: '0.95rem',
                    fontWeight: 800,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    boxShadow: '0 4px 15px rgba(0,200,255,0.15)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(0,200,255,0.08)';
                    e.currentTarget.style.transform = 'translateY(-2px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '#ffffff';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  <ShoppingCart size={18} /> Add to Cart
                </button>

                <button
                  type="button"
                  onClick={handleBuyNow}
                  style={{
                    padding: '1rem',
                    borderRadius: '12px',
                    backgroundColor: '#00c8ff',
                    backgroundImage: 'linear-gradient(135deg, #00c8ff 0%, #0066ff 100%)',
                    border: 'none',
                    color: '#ffffff',
                    fontFamily: 'var(--font-head)',
                    fontSize: '0.95rem',
                    fontWeight: 800,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    cursor: 'pointer',
                    boxShadow: '0 6px 20px rgba(0,102,255,0.35)',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,102,255,0.5)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,102,255,0.35)';
                  }}
                >
                  <Zap size={18} /> Buy Now (Instant Checkout)
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

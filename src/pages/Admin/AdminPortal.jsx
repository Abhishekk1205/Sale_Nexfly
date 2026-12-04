import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  ShoppingBag,
  Package,
  Wrench,
  Printer,
  Compass,
  Users,
  Search,
  Plus,
  Trash2,
  Save,
  CheckCircle2,
  Clock,
  Calendar,
  MapPin,
  Phone,
  Mail,
  ExternalLink,
  RefreshCw,
  Sparkles,
  ArrowRight,
  Filter,
  Layers,
  Cpu,
  Lock,
  Unlock,
  KeyRound,
  Eye,
  EyeOff,
  LogOut,
  AlertTriangle,
  User,
  Image as ImageIcon,
  Edit3,
  Download,
  Star,
  FileCode,
  Truck,
  MessageCircle,
  Home
} from 'lucide-react';
import confetti from 'canvas-confetti';
import ImageSlider from '../../components/ImageSlider/ImageSlider';

export const VALID_ADMIN_ACCOUNTS = [
  // Super Admin - Master Access (Orders, Catalog, Profile, and exclusively Users & Logins)
  { id: 'admin@nexfly.com', pass: 'Abhi@2076', display: 'Admin@nexfly.com', role: 'superadmin' },
  { id: 'admin1@nexfly.com', pass: 'Abhi@2076', display: 'Admin1@nexfly.com', role: 'superadmin' },

  // Products & Catalog Admin - Limited Access (3D Studio, Drone Parts, Robotics Kits, UAV & RC Planes)
  { id: 'products@nexfly.com', pass: 'Prod@2076', display: 'Products Manager', role: 'products' },
  { id: 'catalog@nexfly.com', pass: 'Prod@2076', display: 'Catalog Manager', role: 'products' },

  // Orders & Logistics Admin - Limited Access (Customer Orders & Custom UAV Quotation Requests)
  { id: 'orders@nexfly.com', pass: 'Order@2076', display: 'Orders Manager', role: 'orders' },
  { id: 'logistics@nexfly.com', pass: 'Order@2076', display: 'Dispatch & Logistics', role: 'orders' },

  // P_Brothers & GTA 6 Creator Admin - Limited Access (GTA 6 Merch Products, Featured Video / Live Stream, & Shorts)
  { id: 'priyanshu', pass: 'Nexfly_1205', display: 'Priyanshu (P_Brothers)', role: 'pbrothers' }
];
import {
  getAllOrders,
  updateOrderStatus,
  updateOrderData,
  get3DStudioItems,
  save3DStudioItem,
  delete3DStudioItem,
  get3DCoupons,
  save3DCoupon,
  delete3DCoupon,
  getDroneAccessories,
  saveDroneAccessory,
  deleteDroneAccessory,
  getRoboticsKits,
  saveRoboticsKit,
  deleteRoboticsKit,
  getUAVPreBuilt,
  saveUAVPreBuilt,
  deleteUAVPreBuilt,
  getHomeProducts,
  saveHomeProduct,
  deleteHomeProduct,
  savePBrothersProduct,
  getUAVCustomOrders,
  updateUAVCustomOrderStatus,
  getCustom3DPrintQueries,
  updateCustom3DPrintStatus,
  getAllUsers,
  isFirebaseOnline,
  sanitizeKey
} from '../../services/firebase';

const DEFAULT_SIZE_OPTIONS = [
  { size: '15cm', unit: 'cm', price: 649, printTime: '3h 45m', dimension: '15 × 10 × 8 cm', weight: '120g' },
  { size: '20cm', unit: 'cm', price: 899, printTime: '6h 30m', dimension: '20 × 13 × 10 cm', weight: '240g' },
  { size: '24cm', unit: 'cm', price: 1349, printTime: '11h 15m', dimension: '24 × 16 × 12 cm', weight: '420g' }
];

const SPEC_TEMPLATES = {
  '3D Printers': {
    specsText: [
      'Build Volume: 220 × 220 × 250 mm',
      'Max Print Speed: 500 mm/s',
      'Kinematics: CoreXY / High-Speed Cartesian',
      'Nozzle Temp: Up to 300°C Hardened Steel',
      'Bed Leveling: Hands-Free Auto Leveling',
      'Supported Filaments: PLA, PETG, ABS, TPU, PLA-CF',
      'Connectivity: Wi-Fi, LAN, USB',
      'Smart Features: AI Camera & Filament Runout Sensor'
    ].join('\n'),
    boxIncludesText: [
      '1x 3D Printer Main Unit',
      '1x PEI Magnetic Build Plate',
      '1x Tool Kit & Nozzle Cleaner',
      '1x Sample Filament Spool & Power Cable'
    ].join('\n')
  },
  'Drones': {
    specsText: [
      'Flight Time: 22–28 mins',
      'Max Speed: 120 km/h',
      'Control Range: 5 km (ELRS / Digital)',
      'Camera / Gimbal: 4K 60fps Stabilized',
      'Motors & KV: 2207 1950KV Brushless',
      'Battery: 6S 1500mAh LiPo',
      'Frame / Wheelbase: 5-inch T700 Carbon Fiber',
      'Takeoff Weight: 680g'
    ].join('\n'),
    boxIncludesText: [
      '1x Pre-Tuned Drone Airframe',
      '2x Sets of Propellers',
      '1x LiPo Battery Strap & Hardware Pack'
    ].join('\n')
  },
  'RC Planes': {
    specsText: [
      'Wingspan: 1200 mm',
      'Fuselage Length: 950 mm',
      'Flight Time: 15–20 mins',
      'Motor & ESC: 2212 1400KV + 40A Brushless ESC',
      'Control Channels: 4-Channel (Aileron, Elevator, Rudder, Throttle)',
      'Airframe Material: High-Density EPO Foam',
      'Recommended Battery: 3S 2200mAh LiPo',
      'Radio Range: 1.5 km'
    ].join('\n'),
    boxIncludesText: [
      '1x RC Plane Airframe (PNP / RTF)',
      '1x Propeller & Spinner Set',
      '1x Control Horns & Pushrods Kit'
    ].join('\n')
  },
  'RC Cars': {
    specsText: [
      'Scale: 1/10 Scale Off-Road',
      'Top Speed: 65+ km/h',
      'Drive System: 4WD Shaft-Driven Metal Gears',
      'Motor & ESC: 3650 3900KV Brushless Waterproof',
      'Battery & Runtime: 2S/3S LiPo (25 mins)',
      'Control Range: 150m (2.4GHz Pistol Radio)',
      'Suspension: Oil-Filled Aluminum Shocks',
      'Waterproof Rating: IPX4 Splash-Proof'
    ].join('\n'),
    boxIncludesText: [
      '1x 1/10 RC Car Ready-to-Run',
      '1x 2.4GHz Transmitter Remote',
      '1x LiPo Battery & USB Balance Charger'
    ].join('\n')
  }
};

const safeSanitizeKey = (key = '') => {
  if (typeof sanitizeKey === 'function') {
    try {
      return sanitizeKey(key);
    } catch (_) {}
  }
  return String(key || 'item').trim().replace(/[^a-zA-Z0-9_-]/g, '_');
};

export default function AdminPortal({ mode = 'main' }) {
  const authKey = mode === 'products'
    ? 'navidron_products_admin_authenticated'
    : mode === 'orders'
    ? 'navidron_orders_admin_authenticated'
    : 'navidron_admin_authenticated';

  const userKey = mode === 'products'
    ? 'navidron_products_admin_user'
    : mode === 'orders'
    ? 'navidron_orders_admin_user'
    : 'navidron_admin_user';

  const roleKey = mode === 'products'
    ? 'navidron_products_admin_role'
    : mode === 'orders'
    ? 'navidron_orders_admin_role'
    : 'navidron_admin_role';

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    // Super admin can access any panel
    if (sessionStorage.getItem('navidron_admin_authenticated') === 'true') {
      return true;
    }
    return sessionStorage.getItem(authKey) === 'true';
  });

  const [currentAdminUser, setCurrentAdminUser] = useState(() => {
    if (sessionStorage.getItem('navidron_admin_authenticated') === 'true') {
      return sessionStorage.getItem('navidron_admin_user') || 'Admin@nexfly.com';
    }
    return (
      sessionStorage.getItem(userKey) ||
      (mode === 'products' ? 'Products Manager' : mode === 'orders' ? 'Orders Manager' : 'Admin@nexfly.com')
    );
  });

  const [currentAdminRole, setCurrentAdminRole] = useState(() => {
    if (sessionStorage.getItem('navidron_admin_authenticated') === 'true') {
      return 'superadmin';
    }
    return (
      sessionStorage.getItem(roleKey) ||
      (mode === 'products' ? 'products' : mode === 'orders' ? 'orders' : 'superadmin')
    );
  });

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  const getDefaultTab = () => {
    if (mode === 'products') return '3dstudio';
    if (mode === 'orders') return 'orders';
    return 'orders';
  };

  const [activeTab, setActiveTab] = useState(getDefaultTab); // 'profile' | 'orders' | 'items' | '3dstudio' | 'uav' | 'home_products' | 'uav_custom' | 'users'
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // Tab containment guard per mode
  useEffect(() => {
    if (mode === 'products') {
      if (activeTab === 'orders' || activeTab === 'users' || activeTab === 'profile' || activeTab === 'uav_custom') {
        setActiveTab('3dstudio');
      }
    } else if (mode === 'orders') {
      if (activeTab === 'items' || activeTab === '3dstudio' || activeTab === 'uav' || activeTab === 'home_products' || activeTab === 'users' || activeTab === 'profile') {
        setActiveTab('orders');
      }
    }
  }, [mode, activeTab]);

  // Data states
  const [orders, setOrders] = useState([]);
  const [threeDItems, setThreeDItems] = useState([]);
  const [droneParts, setDroneParts] = useState([]);
  const [roboticsKits, setRoboticsKits] = useState([]);
  const [uavPreBuilt, setUavPreBuilt] = useState([]);
  const [homeProducts, setHomeProducts] = useState([]);
  const [uavCustomOrders, setUavCustomOrders] = useState([]);
  const [custom3DPrints, setCustom3DPrints] = useState([]);
  const [coupons3D, setCoupons3D] = useState([]);
  const [couponPanelOpen, setCouponPanelOpen] = useState(true);
  const [couponForm, setCouponForm] = useState({
    id: '',
    code: '',
    discountType: 'percent',
    discountValue: '',
    description: '',
    active: true
  });
  const [usersList, setUsersList] = useState([]);

  // Sub-tabs & filters
  const [orderFilter, setOrderFilter] = useState('all');
  const [orderSearch, setOrderSearch] = useState('');
  const [homeFilter, setHomeFilter] = useState('all');
  const [homeSearch, setHomeSearch] = useState('');
  const [itemsSubTab, setItemsSubTab] = useState('drone'); // 'drone' | 'robotics'
  const [droneCategoryFilter, setDroneCategoryFilter] = useState('all'); // 'all' | '3D Printers' | 'Drones' | 'RC Planes' | 'RC Cars' | 'hidden'
  const [visibilityFilter, setVisibilityFilter] = useState('all'); // 'all' | 'visible' | 'hidden'
  const [threeDSubTab, setThreeDSubTab] = useState('all'); // 'all' | 'Anime Models' | 'Game Characters' | '3D Lithophanes' | '3D Model Person (2D to 3D)' | 'Accessories' | 'Others'
  const [uavSubTab, setUavSubTab] = useState('prebuilt'); // 'prebuilt' | 'custom'
  const [productSearch, setProductSearch] = useState('');

  // Editing maps for Order ID assignment and MakerWorld URLs
  const [editingOrderIdMap, setEditingOrderIdMap] = useState({});
  const [editingMakerWorldMap, setEditingMakerWorldMap] = useState({});

  // Modal states for adding new items
  const [showAddModal, setShowAddModal] = useState(false);
  const [modalType, setModalType] = useState('3dstudio'); // '3dstudio' | 'drone' | 'robotics' | 'uav'
  const [newPhotosList, setNewPhotosList] = useState([]);
  const [addPhotoInput, setAddPhotoInput] = useState('');
  const [newItemForm, setNewItemForm] = useState({
    productId: '',
    name: '',
    category: 'Anime Models',
    brand: '',
    kitType: 'Chassis & Base',
    type: 'FPV Drone',
    price: '',
    quantity: '',
    size: '8 inch',
    image: '',
    images: [],
    desc: '',
    makerWorldUrl: '',
    flightTime: '',
    range: ''
  });

  // Modal states for updating photos on existing products
  const [photoModalOpen, setPhotoModalOpen] = useState(false);
  const [editingPhotoTarget, setEditingPhotoTarget] = useState(null); // { item, type, images: [] }
  const [editPhotoInput, setEditPhotoInput] = useState('');

  // Modal state for editing existing product details (Name, Desc, Category, Price, Stock, Brand, Specs)
  const [editProductModalOpen, setEditProductModalOpen] = useState(false);
  const [editingProductTarget, setEditingProductTarget] = useState(null); // { item, type }
  const [editProductError, setEditProductError] = useState('');
  const [editProductForm, setEditProductForm] = useState({
    productId: '',
    name: '',
    category: '',
    brand: '',
    price: '',
    price6Inch: '',
    price8Inch: '',
    price10Inch: '',
    quantity: '',
    desc: '',
    size: '',
    material: '',
    infill: '15% Strength',
    printTime: '',
    speed: '',
    flightTime: '',
    range: '',
    specsText: '',
    boxIncludesText: '',
    showSizeChart: false,
    sizeOptions: DEFAULT_SIZE_OPTIONS
  });

  // Lightbox for reviewing customer uploaded photos & packaging pics
  const [enlargedOrderPhoto, setEnlargedOrderPhoto] = useState(null);

  const handleOpenEditProduct = (item, type) => {
    try {
      if (!item) return;
      setEditingProductTarget({ item, type });
      const sizeOptsArr = Array.isArray(item.sizeOptions) ? item.sizeOptions : [];
      const p8 = typeof item.price8Inch === 'number' && item.price8Inch > 0
        ? item.price8Inch
        : (typeof item.price === 'number' && Number.isFinite(item.price) ? item.price : parseInt(String(item.price || '899').replace(/[^0-9]/g, ''), 10) || 899);
      const p6 = typeof item.price6Inch === 'number' && item.price6Inch > 0
        ? item.price6Inch
        : (sizeOptsArr.find((s) => String(s?.size || '').includes('6') || String(s?.size || '').includes('15'))?.price || Math.max(299, p8 - 250));
      const p10 = typeof item.price10Inch === 'number' && item.price10Inch > 0
        ? item.price10Inch
        : (sizeOptsArr.find((s) => String(s?.size || '').includes('10') || String(s?.size || '').includes('24'))?.price || (p8 + 450));

      const defaultHasSizeChart = type === '3dstudio' && item.category !== 'Accessories' && item.category !== 'Others';
      const hasSizeChart = typeof item.showSizeChart === 'boolean' ? item.showSizeChart : defaultHasSizeChart;
      const loadedSizeOptions = sizeOptsArr.length > 0
        ? sizeOptsArr.filter(Boolean).map((s) => ({
            size: s?.size || '20cm',
            unit: s?.unit || (String(s?.size || '').toLowerCase().includes('inch') ? 'inch' : 'cm'),
            price: typeof s?.price === 'number' && Number.isFinite(s.price) ? s.price : (parseInt(String(s?.price || 0).replace(/[^0-9]/g, ''), 10) || p8),
            printTime: s?.printTime || '6h 30m',
            dimension: s?.dimension || '',
            weight: s?.weight || '180g'
          }))
        : [
            { size: '15cm', unit: 'cm', price: p6, printTime: '3h 45m', dimension: '15 × 10 × 8 cm', weight: '120g' },
            { size: '20cm', unit: 'cm', price: p8, printTime: '6h 30m', dimension: '20 × 13 × 10 cm', weight: '240g' },
            { size: '24cm', unit: 'cm', price: p10, printTime: '11h 15m', dimension: '24 × 16 × 12 cm', weight: '420g' }
          ];

      const isLitho = String(item.category || '').toLowerCase().includes('litho') || String(item.name || '').toLowerCase().includes('litho');
      const resolvedInfill = item.infill && item.infill !== '25% Strength'
        ? item.infill
        : (isLitho ? '100% Solid Optical Infill' : '15% Strength');

      setEditProductForm({
        productId: item.productId || item.id || '',
        name: item.name || '',
        category: item.category || item.kitType || '',
        brand: type === 'home' ? (item.badge || 'HOT') : (item.brand || ''),
        oldPrice: item.oldPrice || '',
        showInMarquee: item.showInMarquee !== undefined ? item.showInMarquee : true,
        price: type === '3dstudio' ? p8 : (item.price || 0),
        price6Inch: p6,
        price8Inch: p8,
        price10Inch: p10,
        quantity: typeof item.quantity === 'number' ? item.quantity : 20,
        desc: item.desc || '',
        size: item.size || '20cm',
        material: item.material || (isLitho ? 'FDM Translucent PLA Optical Lithophane' : 'FDM Precision Tough PLA'),
        infill: resolvedInfill,
        printTime: item.printTime || '6h 30m',
        speed: item.speed || '',
        flightTime: item.flightTime || '',
        makerWorldUrl: item.makerWorldUrl || '',
        range: item.range || '',
        specsText: Array.isArray(item.specs) ? item.specs.filter(Boolean).map((s) => `${s?.label || 'Spec'}: ${s?.val || ''}`).join('\n') : '',
        boxIncludesText: Array.isArray(item.boxIncludes) ? item.boxIncludes.filter(Boolean).join('\n') : '',
        showSizeChart: hasSizeChart,
        sizeOptions: loadedSizeOptions
      });
      setEditProductError('');
      setEditProductModalOpen(true);
    } catch (err) {
      console.error('Failed to open edit product modal:', err);
      showToast(`❌ Could not open editor: ${err?.message || 'Unknown error'}`);
    }
  };

  const handleSaveProductDetails = async (e) => {
    if (e) e.preventDefault();
    if (!editingProductTarget) return;
    const { item, type } = editingProductTarget;

    const numPrice = typeof editProductForm.price === 'number' && Number.isFinite(editProductForm.price)
      ? editProductForm.price
      : parseInt(String(editProductForm.price || 0).replace(/[^0-9]/g, ''), 10) || 0;
    const numQty = typeof editProductForm.quantity === 'number' && Number.isFinite(editProductForm.quantity)
      ? editProductForm.quantity
      : parseInt(String(editProductForm.quantity || 0).replace(/[^0-9]/g, ''), 10) || 0;

    const updatedProductId = editProductForm.productId && editProductForm.productId.trim()
      ? editProductForm.productId.trim()
      : (item.productId || item.id);

    const hasSizeChart = Boolean(editProductForm.showSizeChart);
    const cleanedSizeOptions = hasSizeChart && Array.isArray(editProductForm.sizeOptions) && editProductForm.sizeOptions.length > 0
      ? editProductForm.sizeOptions.map((opt) => ({
          size: String(opt.size || '20cm').trim(),
          unit: opt.unit || 'cm',
          price: typeof opt.price === 'number' ? opt.price : (parseInt(String(opt.price || 0).replace(/[^0-9]/g, ''), 10) || numPrice || 899),
          printTime: String(opt.printTime || '6h 30m').trim(),
          dimension: String(opt.dimension || '').trim(),
          weight: String(opt.weight || '180g').trim()
        }))
      : undefined;

    const p6 = cleanedSizeOptions?.[0]?.price || parseInt(String(editProductForm.price6Inch).replace(/[^0-9]/g, ''), 10) || Math.max(299, numPrice - 250);
    const p8 = cleanedSizeOptions?.[Math.min(1, (cleanedSizeOptions?.length || 1) - 1)]?.price || parseInt(String(editProductForm.price8Inch).replace(/[^0-9]/g, ''), 10) || numPrice;
    const p10 = cleanedSizeOptions?.[Math.min(2, (cleanedSizeOptions?.length || 1) - 1)]?.price || parseInt(String(editProductForm.price10Inch).replace(/[^0-9]/g, ''), 10) || (numPrice + 450);

    const parsedSpecs = (editProductForm.specsText || '')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const colonIdx = line.indexOf(':');
        if (colonIdx === -1) return { label: 'Feature', val: line };
        return {
          label: line.slice(0, colonIdx).trim(),
          val: line.slice(colonIdx + 1).trim()
        };
      });

    const parsedBoxIncludes = (editProductForm.boxIncludesText || '')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const updatedItem = {
      ...item,
      productId: updatedProductId,
      name: editProductForm.name,
      category: editProductForm.category,
      brand: editProductForm.brand,
      makerWorldUrl: editProductForm.makerWorldUrl || '',
      showSizeChart: hasSizeChart,
      price: hasSizeChart ? p8 : numPrice,
      price15cm: p6,
      price20cm: p8,
      price24cm: p10,
      price6Inch: p6,
      price8Inch: p8,
      price10Inch: p10,
      sizes: hasSizeChart && cleanedSizeOptions ? cleanedSizeOptions.map((s) => s.size) : ["Standard"],
      ...(cleanedSizeOptions ? { sizeOptions: cleanedSizeOptions } : {}),
      quantity: numQty,
      desc: editProductForm.desc,
      ...((type === 'drone' || type === 'robotics') ? { specs: parsedSpecs, boxIncludes: parsedBoxIncludes } : {}),
      ...(type === 'robotics' ? { kitType: editProductForm.category || item.kitType || 'Robotics Kit' } : {}),
      size: hasSizeChart && cleanedSizeOptions ? cleanedSizeOptions[0].size : 'Standard',
      material: editProductForm.material,
      infill: editProductForm.infill || '15% Strength',
      printTime: editProductForm.printTime,
      speed: editProductForm.speed,
      flightTime: editProductForm.flightTime,
      range: editProductForm.range
    };

    setEditProductError('');
    setActionLoading(true);
    try {
      if (type === '3dstudio') {
        await save3DStudioItem(updatedItem);
        setThreeDItems((prev) => prev.map((i) => (i.id === item.id ? updatedItem : i)));
      } else if (type === 'drone') {
        await saveDroneAccessory(updatedItem);
        setDroneParts((prev) => prev.map((i) => (i.id === item.id ? updatedItem : i)));
      } else if (type === 'robotics') {
        await saveRoboticsKit(updatedItem);
        setRoboticsKits((prev) => prev.map((i) => (i.id === item.id ? updatedItem : i)));
      } else if (type === 'uav') {
        await saveUAVPreBuilt(updatedItem);
        setUavPreBuilt((prev) => prev.map((i) => (i.id === item.id ? updatedItem : i)));
      } else if (type === 'home') {
        const oldP = parseInt(String(editProductForm.oldPrice || 0).replace(/[^0-9]/g, ''), 10) || 0;
        const updatedHomeItem = {
          ...item,
          productId: updatedProductId,
          name: editProductForm.name,
          category: editProductForm.category || 'Featured',
          badge: editProductForm.brand || item.badge || 'HOT',
          makerWorldUrl: editProductForm.makerWorldUrl || '',
          price: numPrice,
          oldPrice: oldP,
          quantity: numQty,
          desc: editProductForm.desc,
          showInMarquee: editProductForm.showInMarquee !== undefined ? editProductForm.showInMarquee : true
        };
        await saveHomeProduct(updatedHomeItem);
        setHomeProducts((prev) => prev.map((i) => (i.id === item.id ? updatedHomeItem : i)));
      }
      showToast(`💾 Successfully updated details for "${updatedItem.name}"!`);
      setEditProductModalOpen(false);
    } catch (err) {
      const msg = err?.message || 'Unknown error while updating product.';
      setEditProductError(msg);
      showToast(`❌ Error updating product: ${msg}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleOpenPhotoManager = (item, type) => {
    const images = Array.isArray(item.images) && item.images.length > 0
      ? [...item.images]
      : [item.image || '/images/fpv_racing_drone.jpg'];
    setEditingPhotoTarget({ item, type, images });
    setEditPhotoInput('');
    setPhotoModalOpen(true);
  };

  const handleAddPhotoToTarget = () => {
    if (!editPhotoInput.trim()) return;
    const url = editPhotoInput.trim();
    setEditingPhotoTarget((prev) => ({
      ...prev,
      images: [...prev.images, url]
    }));
    setEditPhotoInput('');
  };

  const handleRemovePhotoFromTarget = (indexToRemove) => {
    if (editingPhotoTarget.images.length <= 1) {
      alert('Product must have at least one photo.');
      return;
    }
    setEditingPhotoTarget((prev) => ({
      ...prev,
      images: prev.images.filter((_, idx) => idx !== indexToRemove)
    }));
  };

  const handleSetPrimaryPhoto = (indexToPrimary) => {
    setEditingPhotoTarget((prev) => {
      const selected = prev.images[indexToPrimary];
      const rest = prev.images.filter((_, idx) => idx !== indexToPrimary);
      return {
        ...prev,
        images: [selected, ...rest]
      };
    });
  };

  const handleSavePhotoUpdates = async () => {
    if (!editingPhotoTarget) return;
    const { item, type, images } = editingPhotoTarget;
    const updatedItem = {
      ...item,
      image: images[0],
      images: images
    };

    setEditProductError('');
    setActionLoading(true);
    try {
      if (type === '3dstudio') {
        await save3DStudioItem(updatedItem);
        setThreeDItems((prev) => prev.map((i) => (i.id === item.id ? updatedItem : i)));
      } else if (type === 'drone') {
        await saveDroneAccessory(updatedItem);
        setDroneParts((prev) => prev.map((i) => (i.id === item.id ? updatedItem : i)));
      } else if (type === 'robotics') {
        await saveRoboticsKit(updatedItem);
        setRoboticsKits((prev) => prev.map((i) => (i.id === item.id ? updatedItem : i)));
      } else if (type === 'uav') {
        await saveUAVPreBuilt(updatedItem);
        setUavPreBuilt((prev) => prev.map((i) => (i.id === item.id ? updatedItem : i)));
      } else if (type === 'home') {
        await saveHomeProduct(updatedItem);
        setHomeProducts((prev) => prev.map((i) => (i.id === item.id ? updatedItem : i)));
      }
      showToast(`📸 Updated ${images.length} photos for "${item.name}"!`);
      setPhotoModalOpen(false);
    } catch (err) {
      showToast(`❌ Error saving photos: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleOpenAddModal = (type) => {
    setModalType(type);
    setNewPhotosList([]);
    setAddPhotoInput('');
    setNewItemForm({
      productId: type === 'home' ? `HP-${Math.floor(100 + Math.random() * 900)}` : '',
      name: '',
      category: type === 'home' ? 'Gaming Collectibles' : type === '3dstudio' ? 'Anime Models' : 'Motors',
      brand: type === 'home' ? 'SALE' : type === '3dstudio' ? 'P_Brothers × NaviDron 3D' : type === 'robotics' ? 'NaviDron Robotics' : 'NaviDron AeroLab',
      kitType: 'Chassis & Base',
      type: 'FPV Drone',
      price: '',
      oldPrice: '',
      quantity: '25',
      size: '8 inch',
      image: '',
      images: [],
      desc: '',
      makerWorldUrl: '',
      showInMarquee: true,
      flightTime: '',
      range: '',
      specsText: '',
      boxIncludesText: '',
      showOnMain: false,
      infill: '15% Strength',
      showSizeChart: type === '3dstudio',
      sizeOptions: DEFAULT_SIZE_OPTIONS
    });
    setShowAddModal(true);
  };

  const handleSaveCoupon3D = async (e) => {
    if (e) e.preventDefault();
    setActionLoading(true);
    try {
      const saved = await save3DCoupon(couponForm);
      setCoupons3D((prev) => [saved, ...prev.filter((c) => c.id !== saved.id)]);
      showToast(couponForm.id ? `🎟️ Updated 3D coupon "${saved.code}"!` : `🎟️ Created 3D coupon "${saved.code}"!`);
      setCouponForm({ id: '', code: '', discountType: 'percent', discountValue: '', description: '', active: true });
    } catch (err) {
      showToast(`❌ Coupon error: ${err?.message || 'Could not save coupon.'}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleEditCoupon3D = (cpn) => {
    setCouponPanelOpen(true);
    setCouponForm({
      id: cpn.id || '',
      code: cpn.code || '',
      discountType: cpn.discountType === 'flat' ? 'flat' : 'percent',
      discountValue: cpn.discountValue ?? '',
      description: cpn.description || '',
      active: cpn.active !== false
    });
  };

  const handleToggleCoupon3D = async (cpn) => {
    setActionLoading(true);
    try {
      const saved = await save3DCoupon({ ...cpn, active: cpn.active === false });
      setCoupons3D((prev) => prev.map((c) => (c.id === saved.id ? saved : c)));
      showToast(saved.active ? `✅ Coupon "${saved.code}" activated.` : `⏸️ Coupon "${saved.code}" paused.`);
    } catch (err) {
      showToast(`❌ Error toggling coupon: ${err?.message || 'Failed'}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteCoupon3D = async (id) => {
    if (!window.confirm('Delete this 3D Studio & Printing coupon code?')) return;
    setActionLoading(true);
    try {
      await delete3DCoupon(id);
      setCoupons3D((prev) => prev.filter((c) => c.id !== id));
      if (couponForm.id === id) {
        setCouponForm({ id: '', code: '', discountType: 'percent', discountValue: '', description: '', active: true });
      }
      showToast('🗑️ Coupon code deleted.');
    } catch (err) {
      showToast(`❌ Error deleting coupon: ${err?.message || 'Failed'}`);
    } finally {
      setActionLoading(false);
    }
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3800);
  };

  const loadAllData = async () => {
    setLoading(true);
    try {
      if (mode === 'products') {
        const [prints, parts, kits, uavs, homeProds, cpnList] = await Promise.all([
          get3DStudioItems(),
          getDroneAccessories(),
          getRoboticsKits(),
          getUAVPreBuilt(),
          getHomeProducts(),
          get3DCoupons()
        ]);
        setThreeDItems(prints || []);
        setDroneParts(parts || []);
        setRoboticsKits(kits || []);
        setUavPreBuilt(uavs || []);
        setHomeProducts(homeProds || []);
        setCoupons3D(cpnList || []);
      } else if (mode === 'orders') {
        const [ords, customs, stlQueries] = await Promise.all([
          getAllOrders(),
          getUAVCustomOrders(),
          getCustom3DPrintQueries()
        ]);
        setOrders(ords || []);
        setUavCustomOrders(customs || []);
        setCustom3DPrints(stlQueries || []);
      } else {
        const [ords, prints, parts, kits, uavs, customs, usrs, homeProds, stlQueries, cpnList] = await Promise.all([
          getAllOrders(),
          get3DStudioItems(),
          getDroneAccessories(),
          getRoboticsKits(),
          getUAVPreBuilt(),
          getUAVCustomOrders(),
          getAllUsers(),
          getHomeProducts(),
          getCustom3DPrintQueries(),
          get3DCoupons()
        ]);
        setOrders(ords || []);
        setThreeDItems(prints || []);
        setDroneParts(parts || []);
        setRoboticsKits(kits || []);
        setUavPreBuilt(uavs || []);
        setUavCustomOrders(customs || []);
        setUsersList(usrs || []);
        setHomeProducts(homeProds || []);
        setCustom3DPrints(stlQueries || []);
        setCoupons3D(cpnList || []);
      }
    } catch (err) {
      console.error('Error loading admin portal data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAdminLogin = (e) => {
    if (e) e.preventDefault();
    setLoginError('');
    const cleanId = (loginEmail || '').trim().toLowerCase();
    const cleanPass = (loginPassword || '').trim();

    const matched = VALID_ADMIN_ACCOUNTS.find(
      (acc) => acc.id === cleanId && acc.pass === cleanPass
    );

    if (!matched) {
      setLoginError('Access Denied: Invalid Admin ID or Password. Verify your credentials.');
      return;
    }

    // Role-based verification
    if (mode === 'main' && matched.role !== 'superadmin') {
      if (matched.role === 'products') {
        setLoginError('Access Restricted: This account has Products & Catalog access only. Please visit /admin/products.');
      } else if (matched.role === 'orders') {
        setLoginError('Access Restricted: This account has Orders access only. Please visit /admin/orders.');
      } else if (matched.role === 'pbrothers') {
        setLoginError('Access Restricted: This account has P_Brothers GTA 6 access only. Redirecting to /admin/pbrothers...');
        setTimeout(() => { window.location.href = '/admin/pbrothers'; }, 1000);
      } else {
        setLoginError('Access Denied: Main Super Admin credentials required to view this deck.');
      }
      return;
    }

    if (mode === 'products' && matched.role !== 'products' && matched.role !== 'superadmin') {
      setLoginError('Access Denied: This account is not authorized for Products & Catalog administration.');
      return;
    }

    if (mode === 'orders' && matched.role !== 'orders' && matched.role !== 'superadmin') {
      setLoginError('Access Denied: This account is not authorized for Orders & Logistics administration.');
      return;
    }

    // Persist authenticated state
    if (matched.role === 'superadmin' && mode === 'main') {
      sessionStorage.setItem('navidron_admin_authenticated', 'true');
      sessionStorage.setItem('navidron_admin_user', matched.display);
      sessionStorage.setItem('navidron_admin_role', 'superadmin');
    } else if (mode === 'products') {
      sessionStorage.setItem('navidron_products_admin_authenticated', 'true');
      sessionStorage.setItem('navidron_products_admin_user', matched.display);
      sessionStorage.setItem('navidron_products_admin_role', matched.role);
    } else if (mode === 'orders') {
      sessionStorage.setItem('navidron_orders_admin_authenticated', 'true');
      sessionStorage.setItem('navidron_orders_admin_user', matched.display);
      sessionStorage.setItem('navidron_orders_admin_role', matched.role);
    }

    setIsAuthenticated(true);
    setCurrentAdminUser(matched.display);
    setCurrentAdminRole(matched.role);
    setLoginError('');
    showToast(`Access granted. Welcome to ${mode === 'products' ? 'Products & Catalog' : mode === 'orders' ? 'Orders & Logistics' : 'Command'} Deck!`);
    try {
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
    } catch (_) {}
  };

  const handleAdminLogout = () => {
    if (mode === 'main') {
      sessionStorage.removeItem('navidron_admin_authenticated');
      sessionStorage.removeItem('navidron_admin_user');
      sessionStorage.removeItem('navidron_admin_role');
    } else if (mode === 'products') {
      sessionStorage.removeItem('navidron_products_admin_authenticated');
      sessionStorage.removeItem('navidron_products_admin_user');
      sessionStorage.removeItem('navidron_products_admin_role');
    } else if (mode === 'orders') {
      sessionStorage.removeItem('navidron_orders_admin_authenticated');
      sessionStorage.removeItem('navidron_orders_admin_user');
      sessionStorage.removeItem('navidron_orders_admin_role');
    }
    setIsAuthenticated(false);
    setLoginEmail('');
    setLoginPassword('');
    setLoginError('');
    showToast('Admin session locked successfully.');
  };

  useEffect(() => {
    if (mode === 'products') {
      document.title = "Products Admin Portal — NaviDron 3D Studio & Catalog";
    } else if (mode === 'orders') {
      document.title = "Orders Admin Portal — NaviDron Dispatch & Logistics";
    } else {
      document.title = "Admin Portal — NaviDron Operations & Catalog";
    }
    if (isAuthenticated) {
      loadAllData();
    }
  }, [isAuthenticated, mode]);

  // ── ORDER MANAGEMENT ──────────────────────────────────────────
  const handleStatusChange = async (orderId, newStatus) => {
    setEditProductError('');
    setActionLoading(true);
    try {
      await updateOrderStatus(orderId, newStatus);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
      showToast(`✅ Order #${orderId} status updated to "${newStatus}".`);
    } catch (err) {
      showToast(`❌ Error updating order: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateCustomOrderId = async (orderId, newCustomId) => {
    if (!newCustomId || !newCustomId.trim()) return;
    setEditProductError('');
    setActionLoading(true);
    try {
      await updateOrderData(orderId, { customOrderId: newCustomId.trim() });
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, customOrderId: newCustomId.trim() } : o))
      );
      showToast(`✅ Assigned Order ID updated to "${newCustomId.trim()}".`);
      setEditingOrderIdMap((prev) => ({ ...prev, [orderId]: false }));
    } catch (err) {
      showToast(`❌ Error updating Order ID: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateItemMakerWorldUrl = async (orderId, itemIndex, newUrl) => {
    setEditProductError('');
    setActionLoading(true);
    try {
      const order = orders.find((o) => o.id === orderId);
      if (!order) return;
      const updatedItems = [...(order.items || [])];
      if (updatedItems[itemIndex]) {
        updatedItems[itemIndex] = {
          ...updatedItems[itemIndex],
          makerWorldUrl: newUrl.trim()
        };
      }
      await updateOrderData(orderId, { items: updatedItems });
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, items: updatedItems } : o))
      );
      showToast(`🌐 MakerWorld .STL link saved for "${updatedItems[itemIndex]?.name}".`);
      setEditingMakerWorldMap((prev) => ({ ...prev, [`${orderId}_${itemIndex}`]: false }));
    } catch (err) {
      showToast(`❌ Error updating MakerWorld link: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  // ── BLUEDART TRACKING & WHATSAPP HELPERS ─────────────────────
  const handleUpdateOrderTracking = async (orderId, trackingUrl, trackingNumber) => {
    setEditProductError('');
    setActionLoading(true);
    try {
      const updates = {
        trackingUrl: (trackingUrl || '').trim(),
        blueDartUrl: (trackingUrl || '').trim(),
        trackingNumber: (trackingNumber || '').trim() || `BD-${orderId}`,
        shippingPartner: 'BlueDart Express Shipping'
      };
      await updateOrderData(orderId, updates);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, ...updates } : o)));
      showToast(`🚚 BlueDart Tracking saved for Order #${orderId}!`);
    } catch (err) {
      showToast(`❌ Error saving BlueDart tracking: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleCodCollected = async (ord) => {
    setEditProductError('');
    setActionLoading(true);
    try {
      const nextCollected = !ord.codCollected;
      const updates = {
        codCollected: nextCollected,
        paymentStatus: nextCollected
          ? `10% Advance + 90% COD Collected (Full Paid ₹${(ord.totalAmount || 0).toLocaleString('en-IN')})`
          : `10% Advance Paid (₹${(ord.advancePaid || 0).toLocaleString('en-IN')}) — 90% COD Due (₹${(ord.codRemaining || 0).toLocaleString('en-IN')})`
      };
      await updateOrderData(ord.id, updates);
      setOrders((prev) => prev.map((o) => (o.id === ord.id ? { ...o, ...updates } : o)));
      showToast(nextCollected ? `💵 Marked remaining COD as Collected for #${ord.id}!` : `Marked COD as Pending for #${ord.id}.`);
    } catch (err) {
      showToast(`❌ Error updating COD status: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const getWhatsAppOrderUrl = (ord) => {
    let rawPhone = ord.customer?.phone || '';
    if (!rawPhone && typeof ord.deliveryAddress === 'string') {
      const m = ord.deliveryAddress.match(/(\+?\d[\d\s-]{8,14}\d)/);
      if (m) rawPhone = m[1];
    }
    let digits = String(rawPhone).replace(/[^0-9]/g, '');
    if (digits.length === 10) digits = `91${digits}`;
    if (!digits) return null;
    const recipient = ord.customer?.name || 'Customer';
    const orderRef = ord.customOrderId || ord.id;
    const trackInfo = ord.trackingUrl ? ` BlueDart Tracking: ${ord.trackingUrl}` : (ord.trackingNumber ? ` Tracking ID: ${ord.trackingNumber}` : '');
    const msg = `Hello ${recipient}, update on your NaviDron Order #${orderRef} (Status: ${ord.status || 'Confirmed'}).${trackInfo} Thank you for shopping with NaviDron!`;
    return `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
  };

  // ── PUSH ANY PRODUCT TO HOME SCREEN OR P_BROTHERS TAB ─────────
  const handlePushToHomeScreen = async (item, sourceType) => {
    setEditProductError('');
    setActionLoading(true);
    try {
      const homeItem = {
        ...item,
        id: `home-${item.id}`,
        productId: item.productId || item.id,
        category: item.category || (sourceType === 'uav' ? (item.type || 'UAV Systems') : sourceType === 'robotics' ? 'Robotics Kits' : 'Featured Products'),
        badge: item.badge || 'FEATURED',
        showInMarquee: true,
        hidden: false
      };
      const created = await saveHomeProduct(homeItem);
      setHomeProducts((prev) => [created, ...prev.filter((i) => i.id !== created.id)]);
      showToast(`🏠 Added "${item.name}" to Home Screen Store!`);
    } catch (err) {
      showToast(`❌ Error adding to Home Screen: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handlePushToPBrothers = async (item, sourceType) => {
    setEditProductError('');
    setActionLoading(true);
    try {
      const pbroItem = {
        ...item,
        id: `pbro-${item.id}`,
        productId: item.productId || item.id,
        category: sourceType === '3dstudio' ? 'GTA 6 Figures' : (item.category || 'GTA 6 Figures'),
        badge: item.badge || '',
        size: item.size || '20cm',
        sizes: Array.isArray(item.sizes) && item.sizes.length > 0 ? item.sizes : ['15cm', '20cm', '24cm'],
        hidden: false
      };
      await savePBrothersProduct(pbroItem);
      showToast(`🎮 Added "${item.name}" to P_Brothers Tab!`);
    } catch (err) {
      showToast(`❌ Error adding to P_Brothers: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  // ── INLINE ITEM SAVE ──────────────────────────────────────────
  const handleSave3DItemInline = async (item) => {
    setEditProductError('');
    setActionLoading(true);
    try {
      const p8 = typeof item.price8Inch === 'number' && item.price8Inch > 0
        ? item.price8Inch
        : (typeof item.price === 'number' ? item.price : 899);
      const p6 = typeof item.price6Inch === 'number' && item.price6Inch > 0
        ? item.price6Inch
        : Math.max(299, p8 - 250);
      const p10 = typeof item.price10Inch === 'number' && item.price10Inch > 0
        ? item.price10Inch
        : (p8 + 450);

      const syncedSizeOptions = Array.isArray(item.sizeOptions) && item.sizeOptions.length > 0
        ? item.sizeOptions.map((opt, idx) => ({
            ...opt,
            price: idx === 0 ? p6 : idx === 1 ? p8 : idx === 2 ? p10 : opt.price
          }))
        : [
            { size: "15cm", unit: "cm", price: p6, printTime: "3h 45m", dimension: "15 × 10 × 8 cm", weight: "120g" },
            { size: "20cm", unit: "cm", price: p8, printTime: "6h 30m", dimension: "20 × 13 × 10 cm", weight: "240g" },
            { size: "24cm", unit: "cm", price: p10, printTime: "11h 15m", dimension: "24 × 16 × 12 cm", weight: "420g" }
          ];

      const updated = {
        ...item,
        price: p8,
        price6Inch: p6,
        price8Inch: p8,
        price10Inch: p10,
        sizes: syncedSizeOptions.map((s) => s.size),
        sizeOptions: syncedSizeOptions,
        infill: item.infill || '15% Strength'
      };

      await save3DStudioItem(updated);
      setThreeDItems((prev) => prev.map((i) => (i.id === item.id ? updated : i)));
      showToast(`💾 Saved 3D Figure "${updated.name}" (6": ₹${p6}, 8": ₹${p8}, 10": ₹${p10}, Stock: ${updated.quantity})`);
    } catch (err) {
      showToast(`❌ Error: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete3DItem = async (id) => {
    if (!window.confirm('Are you sure you want to delete this 3D product from catalog?')) return;
    setEditProductError('');
    setActionLoading(true);
    try {
      await delete3DStudioItem(id);
      setThreeDItems((prev) => prev.filter((i) => i.id !== id));
      showToast('🗑️ 3D Studio product deleted.');
    } catch (err) {
      showToast(`❌ Error: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleSaveDronePartInline = async (item) => {
    setEditProductError('');
    setActionLoading(true);
    try {
      await saveDroneAccessory(item);
      showToast(`💾 Saved part "${item.name}" (Price: ₹${item.price}, Stock: ${item.quantity})`);
    } catch (err) {
      showToast(`❌ Error: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteDronePart = async (id) => {
    if (!window.confirm('Delete this drone accessory?')) return;
    setEditProductError('');
    setActionLoading(true);
    try {
      await deleteDroneAccessory(id);
      setDroneParts((prev) => prev.filter((i) => i.id !== id));
      showToast('🗑️ Drone accessory deleted.');
    } catch (err) {
      showToast(`❌ Error: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleSaveRoboticsKitInline = async (item) => {
    setEditProductError('');
    setActionLoading(true);
    try {
      await saveRoboticsKit(item);
      showToast(`💾 Saved robotics kit "${item.name}" (Price: ₹${item.price}, Stock: ${item.quantity})`);
    } catch (err) {
      showToast(`❌ Error: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteRoboticsKit = async (id) => {
    if (!window.confirm('Delete this robotics kit?')) return;
    setEditProductError('');
    setActionLoading(true);
    try {
      await deleteRoboticsKit(id);
      setRoboticsKits((prev) => prev.filter((i) => i.id !== id));
      showToast('🗑️ Robotics kit deleted.');
    } catch (err) {
      showToast(`❌ Error: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleSaveUAVPreBuiltInline = async (item) => {
    setEditProductError('');
    setActionLoading(true);
    try {
      await saveUAVPreBuilt(item);
      showToast(`💾 Saved UAV "${item.name}" (Price: ₹${item.price}, Stock: ${item.quantity})`);
    } catch (err) {
      showToast(`❌ Error: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteUAVPreBuilt = async (id) => {
    if (!window.confirm('Delete this Pre-Built UAV from store?')) return;
    setEditProductError('');
    setActionLoading(true);
    try {
      await deleteUAVPreBuilt(id);
      setUavPreBuilt((prev) => prev.filter((i) => i.id !== id));
      showToast('🗑️ UAV removed from store.');
    } catch (err) {
      showToast(`❌ Error: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleSaveHomeProductInline = async (item) => {
    setEditProductError('');
    setActionLoading(true);
    try {
      await saveHomeProduct(item);
      setHomeProducts((prev) => prev.map((i) => (i.id === item.id ? item : i)));
      showToast(`💾 Saved home product "${item.name}" (Price: ₹${item.price}, Stock: ${item.quantity})`);
    } catch (err) {
      showToast(`❌ Error: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteHomeProduct = async (id) => {
    if (!window.confirm('Delete this product from Home Page?')) return;
    setEditProductError('');
    setActionLoading(true);
    try {
      await deleteHomeProduct(id);
      setHomeProducts((prev) => prev.filter((i) => i.id !== id));
      showToast('🗑️ Product removed from Home Page.');
    } catch (err) {
      showToast(`❌ Error: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  // ── HIDE / SHOW PRODUCT TOGGLE ACROSS ALL SECTIONS ───────────
  const handleToggleHideProduct = async (item, type) => {
    const updatedItem = { ...item, hidden: !item.hidden };
    setEditProductError('');
    setActionLoading(true);
    try {
      if (type === '3dstudio') {
        await save3DStudioItem(updatedItem);
        setThreeDItems((prev) => prev.map((i) => (i.id === item.id ? updatedItem : i)));
      } else if (type === 'drone') {
        await saveDroneAccessory(updatedItem);
        setDroneParts((prev) => prev.map((i) => (i.id === item.id ? updatedItem : i)));
      } else if (type === 'robotics') {
        await saveRoboticsKit(updatedItem);
        setRoboticsKits((prev) => prev.map((i) => (i.id === item.id ? updatedItem : i)));
      } else if (type === 'uav') {
        await saveUAVPreBuilt(updatedItem);
        setUavPreBuilt((prev) => prev.map((i) => (i.id === item.id ? updatedItem : i)));
      } else if (type === 'home') {
        await saveHomeProduct(updatedItem);
        setHomeProducts((prev) => prev.map((i) => (i.id === item.id ? updatedItem : i)));
      }
      showToast(updatedItem.hidden ? `🙈 "${item.name}" is now HIDDEN from store.` : `👁️ "${item.name}" is now VISIBLE in store.`);
    } catch (err) {
      showToast(`❌ Error: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  // ── UAV: TOGGLE SHOW ON MAIN SCREEN ─────────────────────────
  const handleToggleUAVMainScreen = async (item) => {
    const updatedItem = { ...item, showOnMain: !item.showOnMain };
    setEditProductError('');
    setActionLoading(true);
    try {
      await saveUAVPreBuilt(updatedItem);
      setUavPreBuilt((prev) => prev.map((i) => (i.id === item.id ? updatedItem : i)));
      showToast(updatedItem.showOnMain ? `⭐ "${item.name}" is now pinned to UAV Main Screen!` : `Removed "${item.name}" from UAV Main Screen.`);
    } catch (err) {
      showToast(`❌ Error: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  // ── ADD NEW PRODUCT SUBMISSION ────────────────────────────────
  const handleAddNewSubmit = async (e) => {
    e.preventDefault();
    setEditProductError('');
    setActionLoading(true);
    const priceVal = typeof newItemForm.price === 'number' ? newItemForm.price : parseInt(newItemForm.price, 10) || 0;
    const qtyVal = typeof newItemForm.quantity === 'number' ? newItemForm.quantity : parseInt(newItemForm.quantity, 10) || 0;
    const finalImages = newPhotosList.length > 0
      ? newPhotosList
      : (newItemForm.image ? [newItemForm.image] : ['/images/fpv_racing_drone.jpg']);

    const cleanedPayload = {
      ...newItemForm,
      price: priceVal,
      quantity: qtyVal,
      image: finalImages[0],
      images: finalImages
    };

    const customProductId = newItemForm.productId && newItemForm.productId.trim() ? newItemForm.productId.trim() : null;

    const hasCustomSizeChart = Boolean(newItemForm.showSizeChart);
    const cleanedAddSizeOptions = hasCustomSizeChart && Array.isArray(newItemForm.sizeOptions) && newItemForm.sizeOptions.length > 0
      ? newItemForm.sizeOptions.map((opt) => ({
          size: String(opt.size || '20cm').trim(),
          unit: opt.unit || 'cm',
          price: typeof opt.price === 'number' ? opt.price : (parseInt(String(opt.price || 0).replace(/[^0-9]/g, ''), 10) || priceVal || 899),
          printTime: String(opt.printTime || '6h 30m').trim(),
          dimension: String(opt.dimension || '').trim(),
          weight: String(opt.weight || '180g').trim()
        }))
      : undefined;

    try {
      if (modalType === '3dstudio') {
        const p8 = cleanedAddSizeOptions?.[Math.min(1, (cleanedAddSizeOptions?.length || 1) - 1)]?.price || priceVal || 899;
        const p6 = cleanedAddSizeOptions?.[0]?.price || Math.max(299, p8 - 250);
        const p10 = cleanedAddSizeOptions?.[Math.min(2, (cleanedAddSizeOptions?.length || 1) - 1)]?.price || (p8 + 450);
        const docId = customProductId ? safeSanitizeKey(customProductId).toLowerCase() : `3d-${Date.now()}`;
        const pId = customProductId || docId;
        const cat = cleanedPayload.category || 'Anime Characters';
        const hasSizeChart = typeof newItemForm.showSizeChart === 'boolean' ? newItemForm.showSizeChart : (cat !== 'Accessories' && cat !== 'Others');

        const created = await save3DStudioItem({
          ...cleanedPayload,
          id: docId,
          productId: pId,
          showSizeChart: hasSizeChart,
          price: hasSizeChart ? p8 : (priceVal || 499),
          price15cm: p6,
          price20cm: p8,
          price24cm: p10,
          price6Inch: p6,
          price8Inch: p8,
          price10Inch: p10,
          size: hasSizeChart && cleanedAddSizeOptions ? cleanedAddSizeOptions[0].size : "Standard",
          sizes: hasSizeChart && cleanedAddSizeOptions ? cleanedAddSizeOptions.map((s) => s.size) : ["Standard"],
          sizeOptions: hasSizeChart ? cleanedAddSizeOptions : undefined,
          infill: newItemForm.infill || (cat.toLowerCase().includes('litho') ? '100% Solid Optical Infill' : '15% Strength')
        });
        setThreeDItems((prev) => [created, ...prev]);
        showToast(`🎉 Added "${created.name}" (ID: ${pId}) to 3DStudio catalog with ${finalImages.length} photos!`);
      } else if (modalType === 'drone') {
        const docId = customProductId ? safeSanitizeKey(customProductId).toLowerCase() : `part-${Date.now()}`;
        const pId = customProductId || docId;
        const parsedSpecs = (newItemForm.specsText || '')
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean)
          .map((l) => {
            const idx = l.indexOf(':');
            return idx === -1 ? { label: 'Feature', val: l } : { label: l.slice(0, idx).trim(), val: l.slice(idx + 1).trim() };
          });
        const parsedBox = (newItemForm.boxIncludesText || '')
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean);
        const created = await saveDroneAccessory({
          ...cleanedPayload,
          id: docId,
          productId: pId,
          showSizeChart: hasCustomSizeChart,
          sizeOptions: cleanedAddSizeOptions,
          sizes: hasCustomSizeChart && cleanedAddSizeOptions ? cleanedAddSizeOptions.map((s) => s.size) : undefined,
          infill: newItemForm.infill || '15% Strength',
          specs: parsedSpecs.length > 0 ? parsedSpecs : undefined,
          boxIncludes: parsedBox.length > 0 ? parsedBox : undefined
        });
        setDroneParts((prev) => [created, ...prev]);
        showToast(`🎉 Added "${created.name}" (ID: ${pId}) to Products catalog with ${finalImages.length} photos!`);
      } else if (modalType === 'robotics') {
        const docId = customProductId ? safeSanitizeKey(customProductId).toLowerCase() : `kit-${Date.now()}`;
        const pId = customProductId || docId;
        const created = await saveRoboticsKit({
          ...cleanedPayload,
          id: docId,
          productId: pId
        });
        setRoboticsKits((prev) => [created, ...prev]);
        showToast(`🎉 Added "${created.name}" (ID: ${pId}) to Robotics Kits catalog with ${finalImages.length} photos!`);
      } else if (modalType === 'uav') {
        const docId = customProductId ? safeSanitizeKey(customProductId).toLowerCase() : `uav-${Date.now()}`;
        const pId = customProductId || docId;
        const created = await saveUAVPreBuilt({
          ...cleanedPayload,
          id: docId,
          productId: pId
        });
        setUavPreBuilt((prev) => [created, ...prev]);
        showToast(`🎉 Added "${created.name}" (ID: ${pId}) to Pre-Built UAV catalog with ${finalImages.length} photos!`);
      } else if (modalType === 'home') {
        const docId = customProductId ? safeSanitizeKey(customProductId).toLowerCase() : `hp-${Date.now()}`;
        const pId = customProductId || docId.toUpperCase();
        const oldPriceVal = typeof newItemForm.oldPrice === 'number' ? newItemForm.oldPrice : parseInt(newItemForm.oldPrice, 10) || 0;
        const created = await saveHomeProduct({
          ...cleanedPayload,
          id: docId,
          productId: pId,
          oldPrice: oldPriceVal,
          badge: newItemForm.brand || 'HOT',
          showInMarquee: newItemForm.showInMarquee !== undefined ? !!newItemForm.showInMarquee : true
        });
        setHomeProducts((prev) => [created, ...prev]);
        showToast(`🎉 Added "${created.name}" (ID: ${pId}) to Home Page Catalog with ${finalImages.length} photos!`);
      }

      try {
        confetti({ particleCount: 50, spread: 70, origin: { y: 0.6 } });
      } catch (err) {}

      setShowAddModal(false);
      setNewPhotosList([]);
      setAddPhotoInput('');
      setNewItemForm({
        productId: '',
        name: '',
        category: 'Anime',
        brand: '',
        kitType: 'Chassis & Base',
        type: 'FPV Drone',
        price: '',
        quantity: '',
        size: '8 inch',
        image: '',
        images: [],
        desc: '',
        flightTime: '',
        range: ''
      });
    } catch (err) {
      showToast(`❌ Error: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  // Total calculated revenue
  const totalRevenue = orders.reduce((acc, o) => {
    const raw = typeof o.totalAmount === 'number' ? o.totalAmount : parseInt(String(o.totalAmount || 0).replace(/[^0-9]/g, ''), 10) || 0;
    return acc + raw;
  }, 0);

  // Filtered orders
  const filteredOrders = orders.filter((o) => {
    if (orderFilter !== 'all' && o.status !== orderFilter) return false;
    if (orderSearch.trim()) {
      const q = orderSearch.toLowerCase();
      const matchId = (o.id || '').toLowerCase().includes(q);
      const matchCust = (o.customer?.name || o.customer?.email || '').toLowerCase().includes(q);
      const matchAddr = (o.deliveryAddress || '').toLowerCase().includes(q);
      const matchItems = Array.isArray(o.items) && o.items.some((it) =>
        (it.productId || it.id || '').toLowerCase().includes(q) ||
        (it.name || '').toLowerCase().includes(q)
      );
      return matchId || matchCust || matchAddr || matchItems;
    }
    return true;
  });

  const displayOrderDate = (o) => {
    if (o.orderDate) return o.orderDate;
    const dt = o.createdAt ? new Date(o.createdAt) : (o.date ? new Date(o.date) : null);
    if (dt && !isNaN(dt.getTime())) {
      return dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    }
    return o.date || 'Recent';
  };

  const displayOrderTime = (o) => {
    if (o.orderTime) return o.orderTime;
    const dt = o.createdAt ? new Date(o.createdAt) : (o.date && o.date.includes('T') ? new Date(o.date) : null);
    if (dt && !isNaN(dt.getTime())) {
      return dt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
    }
    return '';
  };

  if (!isAuthenticated) {
    return (
      <div className="admin-lock-screen">
        {toastMessage && (
          <div className="profile-toast-floating">
            <Sparkles size={18} className="neon-text" />
            <span>{toastMessage}</span>
          </div>
        )}

        <div className="admin-lock-card fade-in">
          <div style={{ textAlign: 'center' }}>
            <div className="admin-lock-badge">
              <Lock size={13} />
              <span>
                {mode === 'products'
                  ? 'Products & Catalog Gate'
                  : mode === 'orders'
                  ? 'Orders & Logistics Gate'
                  : 'NexFly Master Security Gate'}
              </span>
            </div>
            <h1 className="admin-lock-title">
              {mode === 'products' ? (
                <>Products <span>Admin Deck</span></>
              ) : mode === 'orders' ? (
                <>Orders <span>Admin Deck</span></>
              ) : (
                <>Admin <span>Portal Access</span></>
              )}
            </h1>
            <p className="admin-lock-subtitle">
              {mode === 'products'
                ? 'Authorized access for Catalog Managers: add and edit 3D Studio models, Robotics Kits, Drone Parts, and RC Planes.'
                : mode === 'orders'
                ? 'Authorized access for Logistics & Dispatch: review customer orders, packaging manifests, and custom UAV quotation requests.'
                : 'Master administrative deck. Full control over live catalog, orders, and registered user accounts.'}
            </p>
          </div>

          {loginError && (
            <div className="admin-lock-error" style={{ marginBottom: '1.25rem' }}>
              <AlertTriangle size={18} style={{ flexShrink: 0 }} />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="admin-lock-form">
            <div className="admin-lock-input-group">
              <label>
                <User size={14} />
                <span>
                  {mode === 'products'
                    ? 'Products Admin ID / Email'
                    : mode === 'orders'
                    ? 'Orders Admin ID / Email'
                    : 'Super Admin ID / Email'}
                </span>
              </label>
              <div className="admin-lock-input-wrap">
                <Mail size={16} className="input-icon-left" />
                <input
                  type="text"
                  autoComplete="username"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder=""
                  required
                />
              </div>
            </div>

            <div className="admin-lock-input-group">
              <label>
                <KeyRound size={14} />
                <span>Access Password</span>
              </label>
              <div className="admin-lock-input-wrap">
                <Lock size={16} className="input-icon-left" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder=""
                  required
                />
                <button
                  type="button"
                  className="input-toggle-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="admin-lock-btn"
            >
              <Unlock size={17} />
              <span>Authenticate & Enter Deck</span>
            </button>
          </form>

          {/* Quick Admin Portal Switcher */}
          <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.65rem', textAlign: 'center', paddingTop: '1.25rem', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
            <div style={{ fontSize: '0.74rem', color: '#64748b', fontWeight: 600, letterSpacing: '0.05em' }}>SWITCH ADMIN PANEL:</div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <Link
                to="/admin"
                style={{
                  fontSize: '0.74rem',
                  padding: '4px 10px',
                  borderRadius: '6px',
                  background: mode === 'main' ? 'rgba(0,200,255,0.18)' : 'rgba(255,255,255,0.05)',
                  color: mode === 'main' ? 'var(--neon)' : '#94a3b8',
                  textDecoration: 'none',
                  border: mode === 'main' ? '1px solid var(--neon)' : '1px solid rgba(255,255,255,0.1)'
                }}
              >
                👑 Main Admin
              </Link>
              <Link
                to="/admin/products"
                style={{
                  fontSize: '0.74rem',
                  padding: '4px 10px',
                  borderRadius: '6px',
                  background: mode === 'products' ? 'rgba(0,200,255,0.18)' : 'rgba(255,255,255,0.05)',
                  color: mode === 'products' ? 'var(--neon)' : '#94a3b8',
                  textDecoration: 'none',
                  border: mode === 'products' ? '1px solid var(--neon)' : '1px solid rgba(255,255,255,0.1)'
                }}
              >
                📦 Products Admin
              </Link>
              <Link
                to="/admin/orders"
                style={{
                  fontSize: '0.74rem',
                  padding: '4px 10px',
                  borderRadius: '6px',
                  background: mode === 'orders' ? 'rgba(0,200,255,0.18)' : 'rgba(255,255,255,0.05)',
                  color: mode === 'orders' ? 'var(--neon)' : '#94a3b8',
                  textDecoration: 'none',
                  border: mode === 'orders' ? '1px solid var(--neon)' : '1px solid rgba(255,255,255,0.1)'
                }}
              >
                📑 Orders Admin
              </Link>
              <Link
                to="/admin/pbrothers"
                style={{
                  fontSize: '0.74rem',
                  padding: '4px 10px',
                  borderRadius: '6px',
                  background: 'rgba(255,0,170,0.12)',
                  color: '#ff00aa',
                  textDecoration: 'none',
                  border: '1px solid rgba(255,0,170,0.3)'
                }}
              >
                🎮 P_Brothers Admin
              </Link>
            </div>

            <Link
              to="/"
              style={{ fontSize: '0.82rem', color: '#64748b', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem', marginTop: '0.35rem' }}
              onMouseOver={(e) => (e.currentTarget.style.color = 'var(--neon)')}
              onMouseOut={(e) => (e.currentTarget.style.color = '#64748b')}
            >
              ← Return to Public Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page-container">
      {/* Toast */}
      {toastMessage && (
        <div className="profile-toast-floating">
          <Sparkles size={18} className="neon-text" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Hero Banner */}
      <div className="admin-top-hero">
        <div className="admin-hero-inner">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
              <div className="admin-badge-live">
                <span className="pulse-dot"></span>
                {mode === 'products'
                  ? 'Products & Catalog Operations'
                  : mode === 'orders'
                  ? 'Orders & Logistics Operations'
                  : 'Command & Catalog Super Admin'}
              </div>

              <div style={{ display: 'inline-flex', gap: '0.35rem' }}>
                <Link
                  to="/admin"
                  style={{
                    fontSize: '0.72rem',
                    padding: '2px 8px',
                    borderRadius: '5px',
                    background: mode === 'main' ? 'rgba(0,200,255,0.2)' : 'rgba(255,255,255,0.06)',
                    color: mode === 'main' ? 'var(--neon)' : '#94a3b8',
                    textDecoration: 'none',
                    border: mode === 'main' ? '1px solid var(--neon)' : '1px solid rgba(255,255,255,0.1)'
                  }}
                >
                  👑 Main
                </Link>
                <Link
                  to="/admin/products"
                  style={{
                    fontSize: '0.72rem',
                    padding: '2px 8px',
                    borderRadius: '5px',
                    background: mode === 'products' ? 'rgba(0,200,255,0.2)' : 'rgba(255,255,255,0.06)',
                    color: mode === 'products' ? 'var(--neon)' : '#94a3b8',
                    textDecoration: 'none',
                    border: mode === 'products' ? '1px solid var(--neon)' : '1px solid rgba(255,255,255,0.1)'
                  }}
                >
                  📦 Products
                </Link>
                <Link
                  to="/admin/orders"
                  style={{
                    fontSize: '0.72rem',
                    padding: '2px 8px',
                    borderRadius: '5px',
                    background: mode === 'orders' ? 'rgba(0,200,255,0.2)' : 'rgba(255,255,255,0.06)',
                    color: mode === 'orders' ? 'var(--neon)' : '#94a3b8',
                    textDecoration: 'none',
                    border: mode === 'orders' ? '1px solid var(--neon)' : '1px solid rgba(255,255,255,0.1)'
                  }}
                >
                  📑 Orders
                </Link>
              </div>
            </div>

            <h1 className="admin-title-head">
              {mode === 'products' ? (
                <>Products & Catalog <span>Control Deck</span></>
              ) : mode === 'orders' ? (
                <>Orders & Logistics <span>Control Deck</span></>
              ) : (
                <>NaviDron <span>Operations Control</span></>
              )}
            </h1>
            <p style={{ margin: '0.4rem 0 0', fontSize: '0.88rem', color: '#94a3b8' }}>
              {mode === 'products'
                ? 'Create, edit, and manage products across 3D Studio, Drone Accessories, Robotics Kits, and UAV / RC Planes. Control live pricing, stock, specs, and multi-image galleries.'
                : mode === 'orders'
                ? 'Real-time order dispatch management: review customer details, delivery addresses with nearby landmarks, uploaded print files, and update shipping progress.'
                : 'Manage users, track dispatch addresses in Order collection, and decide live catalog prices & stock for 3D Studio, Drone Accessories, Robotics Kits, and UAVs.'}
            </p>
          </div>

          <div className="admin-hero-stats">
            {mode === 'products' ? (
              <>
                <div className="admin-hero-metric">
                  <div className="admin-metric-num">{threeDItems.length + droneParts.length + roboticsKits.length + uavPreBuilt.length}</div>
                  <div className="admin-metric-lbl">Total Catalog</div>
                </div>
                <div className="admin-hero-metric">
                  <div className="admin-metric-num">{threeDItems.length}</div>
                  <div className="admin-metric-lbl">3D Studio</div>
                </div>
                <div className="admin-hero-metric">
                  <div className="admin-metric-num">{droneParts.length + roboticsKits.length}</div>
                  <div className="admin-metric-lbl">Parts & Kits</div>
                </div>
                <div className="admin-hero-metric">
                  <div className="admin-metric-num">{uavPreBuilt.length}</div>
                  <div className="admin-metric-lbl">UAV / Planes</div>
                </div>
              </>
            ) : mode === 'orders' ? (
              <>
                <div className="admin-hero-metric">
                  <div className="admin-metric-num">{orders.length}</div>
                  <div className="admin-metric-lbl">Total Orders</div>
                </div>
                <div className="admin-hero-metric">
                  <div className="admin-metric-num" style={{ color: '#f59e0b' }}>
                    {orders.filter((o) => o.status === 'Pending').length}
                  </div>
                  <div className="admin-metric-lbl">Pending</div>
                </div>
                <div className="admin-hero-metric">
                  <div className="admin-metric-num" style={{ color: '#10b981' }}>
                    {orders.filter((o) => o.status === 'Delivered' || o.status === 'Dispatched').length}
                  </div>
                  <div className="admin-metric-lbl">Dispatched</div>
                </div>
                <div className="admin-hero-metric">
                  <div className="admin-metric-num">₹{totalRevenue.toLocaleString('en-IN')}</div>
                  <div className="admin-metric-lbl">Total Value</div>
                </div>
              </>
            ) : (
              <>
                <div className="admin-hero-metric">
                  <div className="admin-metric-num">{orders.length}</div>
                  <div className="admin-metric-lbl">Total Orders</div>
                </div>
                <div className="admin-hero-metric">
                  <div className="admin-metric-num">{usersList.length}</div>
                  <div className="admin-metric-lbl">Total Users</div>
                </div>
                <div className="admin-hero-metric">
                  <div className="admin-metric-num">₹{totalRevenue.toLocaleString('en-IN')}</div>
                  <div className="admin-metric-lbl">Total Volume</div>
                </div>
                <div className="admin-hero-metric">
                  <div className="admin-metric-num">{threeDItems.length + droneParts.length + roboticsKits.length + uavPreBuilt.length}</div>
                  <div className="admin-metric-lbl">Live Catalog</div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Admin Navbar */}
      <nav className="admin-nav-bar">
        <div className="admin-nav-inner">
          {mode === 'main' && (
            <button
              type="button"
              className={`admin-nav-item ${activeTab === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              <ShieldCheck size={18} />
              <span>Admin Profile</span>
            </button>
          )}

          {(mode === 'main' || mode === 'orders') && (
            <button
              type="button"
              className={`admin-nav-item ${activeTab === 'orders' ? 'active' : ''}`}
              onClick={() => setActiveTab('orders')}
            >
              <ShoppingBag size={18} />
              <span>Orders</span>
              <span className="admin-count-pill">{orders.length}</span>
            </button>
          )}

          {(mode === 'main' || mode === 'products') && (
            <button
              type="button"
              className={`admin-nav-item ${activeTab === 'items' ? 'active' : ''}`}
              onClick={() => setActiveTab('items')}
            >
              <Wrench size={18} />
              <span>Items (Parts & Kits)</span>
              <span className="admin-count-pill">{droneParts.length + roboticsKits.length}</span>
            </button>
          )}

          {(mode === 'main' || mode === 'products') && (
            <button
              type="button"
              className={`admin-nav-item ${activeTab === '3dstudio' ? 'active' : ''}`}
              onClick={() => setActiveTab('3dstudio')}
            >
              <Printer size={18} />
              <span>3DStudio</span>
              <span className="admin-count-pill">{threeDItems.length}</span>
            </button>
          )}

          {(mode === 'main' || mode === 'products') && (
            <button
              type="button"
              className={`admin-nav-item ${activeTab === 'uav' ? 'active' : ''}`}
              onClick={() => setActiveTab('uav')}
            >
              <Compass size={18} />
              <span>UAV & RC Planes</span>
              <span className="admin-count-pill">{uavPreBuilt.length + (mode === 'main' ? uavCustomOrders.length : 0)}</span>
            </button>
          )}

          {(mode === 'main' || mode === 'products') && (
            <button
              type="button"
              className={`admin-nav-item ${activeTab === 'home_products' ? 'active' : ''}`}
              onClick={() => setActiveTab('home_products')}
            >
              <Sparkles size={18} />
              <span>Home Products</span>
              <span className="admin-count-pill">{homeProducts.length}</span>
            </button>
          )}

          {(mode === 'orders' || mode === 'main') && (
            <button
              type="button"
              className={`admin-nav-item ${activeTab === 'uav_custom' ? 'active' : ''}`}
              onClick={() => setActiveTab('uav_custom')}
            >
              <FileCode size={18} />
              <span>STL &amp; Custom Quotes</span>
              <span className="admin-count-pill">{uavCustomOrders.length + custom3DPrints.length}</span>
            </button>
          )}

          {/* Users tab: STRICTLY Main Super Admin Only */}
          {mode === 'main' && (
            <button
              type="button"
              className={`admin-nav-item ${activeTab === 'users' ? 'active' : ''}`}
              onClick={() => setActiveTab('users')}
            >
              <Users size={18} />
              <span>Users & Logins</span>
              <span className="admin-count-pill">{usersList.length}</span>
            </button>
          )}

          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '0.75rem', paddingLeft: '1rem' }}>
            <div style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'rgba(255,255,255,0.04)', padding: '0.35rem 0.75rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)', whiteSpace: 'nowrap' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#00ffcc', display: 'inline-block' }}></span>
              <span>{currentAdminUser}</span>
            </div>
            <button
              type="button"
              className="admin-logout-btn"
              onClick={handleAdminLogout}
              title="Lock Portal & Sign Out"
            >
              <LogOut size={14} />
              <span>Lock Portal</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Main Body */}
      <div className="admin-body-wrap">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
            <RefreshCw size={36} className="spin-icon" color="var(--neon)" style={{ margin: '0 auto 1rem' }} />
            <p style={{ color: '#94a3b8' }}>Loading live database...</p>
          </div>
        ) : (
          <>
            {/* ── TAB 1: ADMIN PROFILE ─────────────────────────── */}
            {activeTab === 'profile' && (
              <div className="admin-panel-card fade-in">
                <div className="admin-card-header-bar">
                  <div>
                    <h2 style={{ fontFamily: 'var(--font-head)', fontSize: '1.4rem', color: '#fff', margin: 0 }}>
                      Administrator Identity & System Status
                    </h2>
                    <p style={{ margin: '0.25rem 0 0', fontSize: '0.85rem', color: '#94a3b8' }}>
                      Master credentials, operations hub address, and live system status.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="admin-btn-action-primary"
                    onClick={loadAllData}
                    disabled={actionLoading}
                  >
                    <RefreshCw size={15} className={actionLoading ? 'spin-icon' : ''} />
                    Refresh Cloud Data
                  </button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                  <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1.25rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.08)' }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--neon)', fontWeight: 800, textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                      Official Admin Contact
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem', color: '#fff' }}>
                      <Mail size={16} color="var(--neon)" />
                      <strong>navidron.a@gmail.com</strong>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#cbd5e1' }}>
                      <Phone size={16} color="#10b981" />
                      <span>+91 9508106177</span>
                    </div>
                  </div>

                  <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1.25rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.08)' }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--neon)', fontWeight: 800, textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                      Hangar & Workshop Location
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', color: '#cbd5e1', fontSize: '0.88rem' }}>
                      <MapPin size={18} color="#ff00aa" style={{ flexShrink: 0, marginTop: '2px' }} />
                      <span>A. M. Das Lane, Brahmpura, Muzaffarpur, Bihar, Pincode: 842003</span>
                    </div>
                  </div>

                  <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1.25rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.08)' }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--neon)', fontWeight: 800, textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                      Live System Collections
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                      {['users', 'Order', '3DStudio', 'DroneAccessories', 'Robotics_Kits', 'UAV_PreBuilt', 'UAV_Custom'].map((col) => (
                        <span key={col} style={{ fontSize: '0.75rem', background: 'rgba(0,200,255,0.15)', color: 'var(--neon)', padding: '3px 8px', borderRadius: '4px', fontWeight: 700 }}>
                          {col}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                  <Link
                    to="/"
                    className="btn btn-outline"
                    style={{ padding: '0.65rem 1.25rem', fontSize: '0.85rem' }}
                  >
                    View Customer Website <ExternalLink size={14} style={{ marginLeft: '4px' }} />
                  </Link>
                  <Link
                    to="/profile"
                    className="btn btn-primary"
                    style={{ padding: '0.65rem 1.25rem', fontSize: '0.85rem' }}
                  >
                    Go To Personal Profile
                  </Link>
                </div>
              </div>
            )}

            {/* ── TAB 2: ORDERS ────────────────────────────────── */}
            {activeTab === 'orders' && (
              <div className="admin-panel-card fade-in">
                <div className="admin-card-header-bar">
                  <div>
                    <h2 style={{ fontFamily: 'var(--font-head)', fontSize: '1.4rem', color: '#fff', margin: 0 }}>
                      Live User Orders & Delivery Addresses
                    </h2>
                    <p style={{ margin: '0.25rem 0 0', fontSize: '0.85rem', color: '#94a3b8' }}>
                      Stored globally in root collection <code>Order</code> with complete recipient details and particular delivery addresses.
                    </p>
                  </div>

                  {/* Search and status filters */}
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <div style={{ position: 'relative' }}>
                      <Search size={15} style={{ position: 'absolute', left: '10px', top: '10px', color: '#64748b' }} />
                      <input
                        type="text"
                        placeholder="Search order ID, customer, address..."
                        value={orderSearch}
                        onChange={(e) => setOrderSearch(e.target.value)}
                        style={{
                          background: 'rgba(0,0,0,0.3)',
                          border: '1px solid rgba(255,255,255,0.15)',
                          borderRadius: '8px',
                          color: '#fff',
                          padding: '0.45rem 0.85rem 0.45rem 2rem',
                          fontSize: '0.82rem',
                          minWidth: '220px',
                          outline: 'none'
                        }}
                      />
                    </div>

                    <select
                      value={orderFilter}
                      onChange={(e) => setOrderFilter(e.target.value)}
                      style={{
                        background: '#1e293b',
                        border: '1px solid rgba(255,255,255,0.15)',
                        color: '#fff',
                        padding: '0.45rem 0.85rem',
                        borderRadius: '8px',
                        fontSize: '0.82rem',
                        outline: 'none'
                      }}
                    >
                      <option value="all">All Statuses ({orders.length})</option>
                      <option value="Succeeded">Succeeded / Confirmed</option>
                      <option value="In Assembly">In Assembly</option>
                      <option value="Dispatched">Dispatched / In Transit</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                {filteredOrders.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '3.5rem 1rem', color: '#94a3b8' }}>
                    <ShoppingBag size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
                    <p>No orders match the current filter or search criteria.</p>
                  </div>
                ) : (
                  <div className="admin-orders-list">
                    {filteredOrders.map((ord) => {
                      const amount = typeof ord.totalAmount === 'number'
                        ? ord.totalAmount
                        : parseInt(String(ord.totalAmount || 0).replace(/[^0-9]/g, ''), 10) || 0;
                      return (
                        <div key={ord.id} className="admin-order-box">
                          <div className="admin-order-header">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                <span className="admin-order-id-badge" title="Assigned Order ID">
                                  #{ord.customOrderId || ord.assignedOrderId || ord.id}
                                </span>
                                {editingOrderIdMap[ord.id] ? (
                                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                    <input
                                      type="text"
                                      defaultValue={ord.customOrderId || ord.assignedOrderId || ord.id}
                                      id={`input-order-id-${ord.id}`}
                                      style={{
                                        background: '#0f172a',
                                        border: '1px solid var(--neon)',
                                        borderRadius: '4px',
                                        color: '#fff',
                                        fontSize: '0.75rem',
                                        padding: '2px 6px',
                                        fontFamily: 'monospace',
                                        width: '130px'
                                      }}
                                    />
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const inputVal = document.getElementById(`input-order-id-${ord.id}`)?.value;
                                        handleUpdateCustomOrderId(ord.id, inputVal);
                                      }}
                                      disabled={actionLoading}
                                      style={{
                                        background: 'var(--neon)',
                                        color: 'var(--navy)',
                                        border: 'none',
                                        borderRadius: '4px',
                                        padding: '2px 7px',
                                        fontSize: '0.72rem',
                                        fontWeight: 800,
                                        cursor: 'pointer'
                                      }}
                                    >
                                      Save ID
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditingOrderIdMap((prev) => ({ ...prev, [ord.id]: false }))}
                                      style={{
                                        background: 'rgba(255,255,255,0.1)',
                                        color: '#94a3b8',
                                        border: 'none',
                                        borderRadius: '4px',
                                        padding: '2px 6px',
                                        fontSize: '0.72rem',
                                        cursor: 'pointer'
                                      }}
                                    >
                                      ✕
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setEditingOrderIdMap((prev) => ({ ...prev, [ord.id]: true }))}
                                    style={{
                                      background: 'rgba(0, 200, 255, 0.1)',
                                      border: '1px solid rgba(0, 200, 255, 0.3)',
                                      color: 'var(--neon)',
                                      padding: '2px 7px',
                                      borderRadius: '4px',
                                      fontSize: '0.7rem',
                                      fontWeight: 700,
                                      cursor: 'pointer',
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '3px'
                                    }}
                                    title="Admin: Click to edit or write custom Order ID"
                                  >
                                    <Edit3 size={11} /> Assign/Edit ID
                                  </button>
                                )}
                              </div>
                              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.78rem', background: 'rgba(255, 255, 255, 0.05)', padding: '3px 8px', borderRadius: '4px', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
                                <Calendar size={12} color="#38bdf8" />
                                <span style={{ color: '#fff', fontWeight: 600 }}>{displayOrderDate(ord)}</span>
                                <span style={{ color: '#64748b' }}>•</span>
                                <Clock size={12} color="#38bdf8" />
                                <span style={{ color: '#38bdf8', fontWeight: 600 }}>{displayOrderTime(ord) || '12:00 PM'}</span>
                              </div>
                              {ord.type && (
                                <span style={{ fontSize: '0.7rem', padding: '2px 7px', background: 'rgba(0,200,255,0.15)', color: 'var(--neon)', borderRadius: '4px', fontWeight: 700 }}>
                                  {ord.type}
                                </span>
                              )}
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                              <div style={{ textAlign: 'right' }}>
                                <span style={{ fontSize: '0.92rem', fontWeight: 800, color: '#fff', display: 'block' }}>
                                  Total: ₹{amount.toLocaleString('en-IN')}
                                </span>
                                <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>
                                  Subtotal: ₹{(ord.subtotal || Math.round(amount / 1.18)).toLocaleString('en-IN')} | Delivery: ₹{ord.deliveryFee !== undefined ? ord.deliveryFee : ((ord.subtotal || Math.round(amount / 1.18)) >= 1000 ? 0 : 169)} | GST (18%): ₹{(ord.gstAmount || ord.tax || Math.round(amount * 0.18)).toLocaleString('en-IN')}
                                </span>
                              </div>
                              <select
                                className="admin-status-dropdown"
                                value={ord.status || 'Succeeded'}
                                onChange={(e) => handleStatusChange(ord.id, e.target.value)}
                                disabled={actionLoading}
                              >
                                <option value="Succeeded">🔵 Succeeded / Confirmed</option>
                                <option value="In Assembly">⚙️ In Assembly</option>
                                <option value="Dispatched">🚚 Dispatched / In Transit</option>
                                <option value="Delivered">🟢 Delivered</option>
                                <option value="Cancelled">🔴 Cancelled</option>
                              </select>
                            </div>
                          </div>

                          <div className="admin-order-grid-details">
                            {/* Customer Contact + WhatsApp Direct Chat */}
                            <div>
                              <div className="admin-order-section-lbl">Customer Contact</div>
                              <div style={{ fontSize: '0.88rem', color: '#fff', fontWeight: 700 }}>
                                {ord.customer?.name || 'Customer'}
                              </div>
                              <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                                {ord.customer?.email || 'No email'}
                              </div>
                              <div style={{ fontSize: '0.8rem', color: '#10b981', marginTop: '0.2rem', fontWeight: 700 }}>
                                {ord.customer?.phone || '+91 9508106177'}
                              </div>
                              {getWhatsAppOrderUrl(ord) && (
                                <a
                                  href={getWhatsAppOrderUrl(ord)}
                                  target="_blank"
                                  rel="noreferrer"
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '5px',
                                    marginTop: '0.45rem',
                                    padding: '4px 10px',
                                    borderRadius: '6px',
                                    background: '#16a34a',
                                    color: '#ffffff',
                                    fontSize: '0.75rem',
                                    fontWeight: 800,
                                    textDecoration: 'none',
                                    boxShadow: '0 2px 8px rgba(22, 163, 74, 0.35)'
                                  }}
                                  title="Send direct order update on WhatsApp to recipient"
                                >
                                  <MessageCircle size={13} /> Chat on WhatsApp
                                </a>
                              )}
                            </div>

                            {/* Particular Delivery Address */}
                            <div>
                              <div className="admin-order-section-lbl">Particular Delivery Address</div>
                              <div className="admin-order-address-box">
                                <MapPin size={15} color="#ff00aa" style={{ display: 'inline', marginRight: '4px', verticalAlign: 'text-bottom' }} />
                                {typeof ord.deliveryAddress === 'object'
                                  ? `${ord.deliveryAddress.street || ''}${ord.deliveryAddress.landmark ? ', Landmark: ' + ord.deliveryAddress.landmark : ''}, ${ord.deliveryAddress.city || ''} (${ord.deliveryAddress.pincode || ''})`
                                  : ord.deliveryAddress || 'Address on file'}
                              </div>
                            </div>

                            {/* Payment & BlueDart Tracking */}
                            <div>
                              <div className="admin-order-section-lbl">Payment &amp; BlueDart Tracking</div>
                              <div style={{ fontSize: '0.82rem', color: ord.codRemaining > 0 && !ord.codCollected ? '#fbbf24' : '#10b981', fontWeight: 700 }}>
                                {ord.paymentStatus || 'Paid Online'}
                              </div>

                              {/* COD 10% Advance + 90% Remaining Admin Control */}
                              {(ord.codRemaining > 0 || (ord.paymentMethod || '').toLowerCase().includes('cod')) && (
                                <div style={{ marginTop: '0.45rem', background: ord.codCollected ? 'rgba(16, 185, 129, 0.12)' : 'rgba(245, 158, 11, 0.12)', border: `1px solid ${ord.codCollected ? 'rgba(16, 185, 129, 0.4)' : 'rgba(245, 158, 11, 0.4)'}`, borderRadius: '8px', padding: '0.5rem' }}>
                                  <div style={{ fontSize: '0.74rem', fontWeight: 800, color: ord.codCollected ? '#34d399' : '#fbbf24', marginBottom: '3px' }}>
                                    💵 Cash on Delivery (10% Adv + 90% COD)
                                  </div>
                                  <div style={{ fontSize: '0.73rem', color: '#e2e8f0', display: 'flex', justifyContent: 'space-between' }}>
                                    <span>10% Advance Paid:</span>
                                    <strong>₹{(ord.advancePaid || Math.round(amount * 0.10)).toLocaleString('en-IN')}</strong>
                                  </div>
                                  <div style={{ fontSize: '0.73rem', color: ord.codCollected ? '#34d399' : '#fde68a', display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                                    <span>90% COD {ord.codCollected ? 'Collected' : 'Due'}:</span>
                                    <strong>₹{(ord.codRemaining || Math.max(0, amount - Math.round(amount * 0.10))).toLocaleString('en-IN')}</strong>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleToggleCodCollected(ord)}
                                    disabled={actionLoading}
                                    style={{
                                      width: '100%',
                                      padding: '4px 8px',
                                      borderRadius: '5px',
                                      border: 'none',
                                      background: ord.codCollected ? '#10b981' : '#f59e0b',
                                      color: '#000',
                                      fontSize: '0.72rem',
                                      fontWeight: 800,
                                      cursor: 'pointer'
                                    }}
                                  >
                                    {ord.codCollected ? '✓ Remaining COD Collected' : 'Mark 90% COD Collected'}
                                  </button>
                                </div>
                              )}
                              <div style={{ marginTop: '0.45rem', background: 'rgba(37, 99, 235, 0.12)', border: '1px solid rgba(59, 130, 246, 0.35)', borderRadius: '8px', padding: '0.5rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                                  <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#60a5fa', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                    <Truck size={12} /> BlueDart Tracking
                                  </span>
                                  {(ord.trackingUrl || ord.blueDartUrl) && (
                                    <a
                                      href={(ord.trackingUrl || ord.blueDartUrl).startsWith('http') ? (ord.trackingUrl || ord.blueDartUrl) : 'https://www.bluedart.com/tracking'}
                                      target="_blank"
                                      rel="noreferrer"
                                      style={{ fontSize: '0.7rem', color: '#38bdf8', fontWeight: 800, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '2px' }}
                                    >
                                      Track <ExternalLink size={11} />
                                    </a>
                                  )}
                                </div>
                                <input
                                  type="text"
                                  id={`bd-awb-${ord.id}`}
                                  defaultValue={ord.trackingNumber || `BD-${ord.id}`}
                                  placeholder="BlueDart AWB / Tracking ID"
                                  style={{ width: '100%', padding: '3px 6px', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.18)', background: '#0f172a', color: '#fff', fontSize: '0.72rem', fontFamily: 'monospace', marginBottom: '4px' }}
                                />
                                <div style={{ display: 'flex', gap: '4px' }}>
                                  <input
                                    type="url"
                                    id={`bd-url-${ord.id}`}
                                    defaultValue={ord.trackingUrl || ord.blueDartUrl || ''}
                                    placeholder="https://www.bluedart.com/tracking..."
                                    style={{ flex: 1, padding: '3px 6px', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.18)', background: '#0f172a', color: '#fff', fontSize: '0.72rem' }}
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const urlVal = document.getElementById(`bd-url-${ord.id}`)?.value || '';
                                      const awbVal = document.getElementById(`bd-awb-${ord.id}`)?.value || '';
                                      handleUpdateOrderTracking(ord.id, urlVal, awbVal);
                                    }}
                                    disabled={actionLoading}
                                    style={{ padding: '3px 8px', borderRadius: '4px', border: 'none', background: '#2563eb', color: '#fff', fontSize: '0.7rem', fontWeight: 800, cursor: 'pointer', whiteSpace: 'nowrap' }}
                                  >
                                    Save
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Items Breakdown with Product Pictures & User Uploaded Photos */}
                          <div style={{ background: 'rgba(0,0,0,0.25)', padding: '0.9rem', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)' }}>
                            <div className="admin-order-section-lbl" style={{ marginBottom: '0.65rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span>📦 Packaging & Products Manifest ({ord.items?.length || 0} items)</span>
                              <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Inspect photos & specs before packing</span>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                              {(ord.items || []).map((it, idx) => {
                                const itImage = it.image || '/images/fpv_racing_drone.jpg';
                                const userUploadedPhoto = it.uploadedPhoto || it.customPhoto || it.customImage;
                                return (
                                  <div
                                    key={idx}
                                    style={{
                                      display: 'flex',
                                      flexDirection: 'column',
                                      gap: '0.65rem',
                                      padding: '0.75rem',
                                      background: 'rgba(255,255,255,0.03)',
                                      borderRadius: '8px',
                                      border: '1px solid rgba(255,255,255,0.08)'
                                    }}
                                  >
                                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.85rem' }}>
                                      {/* Product Image Thumbnail */}
                                      <div
                                        style={{ position: 'relative', width: '60px', height: '60px', borderRadius: '8px', overflow: 'hidden', border: '1.5px solid rgba(255,255,255,0.2)', flexShrink: 0, cursor: 'pointer', background: '#0a0f2e' }}
                                        onClick={() => setEnlargedOrderPhoto({ url: itImage, title: it.name, subtitle: `Catalog Product Image &bull; Order #${ord.id}` })}
                                        title="Click to view enlarged"
                                      >
                                        <img
                                          src={itImage}
                                          alt={it.name}
                                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                          onError={(e) => { e.target.src = '/images/fpv_racing_drone.jpg'; }}
                                        />
                                        <span style={{ position: 'absolute', bottom: 0, right: 0, background: 'rgba(0,0,0,0.8)', color: '#fff', fontSize: '9px', fontWeight: 800, padding: '1px 4px', borderRadius: '4px 0 0 0' }}>
                                          {it.quantity || 1}x
                                        </span>
                                      </div>

                                      {/* Item Details & Specs */}
                                      <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.5rem', flexWrap: 'wrap' }}>
                                          <div style={{ fontWeight: 800, color: '#fff', fontSize: '0.9rem' }}>
                                            {it.name}
                                          </div>
                                          <span style={{ color: 'var(--neon)', fontWeight: 800, fontSize: '0.9rem', whiteSpace: 'nowrap' }}>
                                            ₹{((it.price || 0) * (it.quantity || 1)).toLocaleString('en-IN')}
                                          </span>
                                        </div>

                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginTop: '0.35rem' }}>
                                          {(it.productId || it.id) && (
                                            <span style={{ fontSize: '0.7rem', padding: '1px 6px', background: 'rgba(0,240,255,0.1)', border: '1px solid rgba(0,240,255,0.25)', borderRadius: '4px', color: 'var(--neon)', fontFamily: 'monospace', fontWeight: 600 }}>
                                              ID: {it.productId || it.id}
                                            </span>
                                          )}
                                          {it.category && (
                                            <span style={{ fontSize: '0.7rem', padding: '1px 6px', background: 'rgba(255,255,255,0.08)', borderRadius: '4px', color: '#cbd5e1' }}>
                                              {it.category}
                                            </span>
                                          )}
                                          {it.size && (
                                            <span style={{ fontSize: '0.7rem', padding: '1px 6px', background: 'rgba(0,200,255,0.15)', borderRadius: '4px', color: 'var(--neon)', fontWeight: 700 }}>
                                              Scale: {it.size}
                                            </span>
                                          )}
                                          {it.material && (
                                            <span style={{ fontSize: '0.7rem', padding: '1px 6px', background: 'rgba(16,185,129,0.15)', borderRadius: '4px', color: '#10b981', fontWeight: 700 }}>
                                              Material: {it.material}
                                            </span>
                                          )}
                                          {(it.strength || it.infill) && (
                                            <span style={{ fontSize: '0.7rem', padding: '1px 6px', background: 'rgba(56,189,248,0.15)', borderRadius: '4px', color: '#38bdf8', fontWeight: 700 }}>
                                              Strength: {it.strength || it.infill}
                                            </span>
                                          )}
                                        </div>

                                        {it.customEngraving && (
                                          <div style={{ fontSize: '0.74rem', color: '#f59e0b', marginTop: '0.3rem' }}>
                                            🏷️ Custom Engraving: &ldquo;<strong>{it.customEngraving}</strong>&rdquo;
                                          </div>
                                        )}

                                        {it.selectedAddOns && Array.isArray(it.selectedAddOns) && it.selectedAddOns.length > 0 && (
                                          <div style={{ fontSize: '0.74rem', color: '#a78bfa', marginTop: '0.25rem' }}>
                                            ⚡ UAV Installed Add-ons: {it.selectedAddOns.join(', ')}
                                          </div>
                                        )}
                                      </div>
                                    </div>

                                    {/* Prominent Customer Uploaded Photo for Custom Portrait / 3D Lithophane */}
                                    {userUploadedPhoto && (
                                      <div
                                        style={{
                                          display: 'flex',
                                          alignItems: 'center',
                                          gap: '0.85rem',
                                          background: 'rgba(245, 158, 11, 0.1)',
                                          border: '1.5px solid rgba(245, 158, 11, 0.45)',
                                          borderRadius: '8px',
                                          padding: '0.65rem 0.85rem'
                                        }}
                                      >
                                        <div
                                          style={{ position: 'relative', width: '64px', height: '64px', borderRadius: '6px', overflow: 'hidden', border: '2px solid #f59e0b', flexShrink: 0, cursor: 'pointer' }}
                                          onClick={() => setEnlargedOrderPhoto({ url: userUploadedPhoto, title: `Customer Uploaded Photo for ${it.name}`, subtitle: `Order #${ord.id} &bull; ${ord.customer?.name || 'Customer'}` })}
                                          title="Click to view full image"
                                        >
                                          <img
                                            src={userUploadedPhoto}
                                            alt="Customer Upload"
                                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                          />
                                        </div>

                                        <div style={{ flex: 1 }}>
                                          <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#f59e0b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            📷 CUSTOMER ATTACHED PHOTO FOR 3D LITHOPHANE / SCULPT
                                          </div>
                                          <p style={{ margin: '0.15rem 0 0.45rem', fontSize: '0.73rem', color: '#cbd5e1' }}>
                                            Customer provided this personal image for custom 3D printing. Use it to print model & confirm before dispatch packaging.
                                          </p>
                                          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                            <button
                                              type="button"
                                              onClick={() => setEnlargedOrderPhoto({ url: userUploadedPhoto, title: `Customer Uploaded Photo for ${it.name}`, subtitle: `Order #${ord.id} &bull; ${ord.customer?.name || 'Customer'}` })}
                                              style={{ background: '#f59e0b', color: '#000', border: 'none', padding: '3px 9px', borderRadius: '4px', fontSize: '0.72rem', fontWeight: 700, cursor: 'pointer' }}
                                            >
                                              View Full Photo
                                            </button>
                                            <a
                                              href={userUploadedPhoto}
                                              target="_blank"
                                              rel="noreferrer"
                                              download={`order-${ord.id}-user-photo.png`}
                                              style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', padding: '3px 9px', borderRadius: '4px', fontSize: '0.72rem', fontWeight: 600, textDecoration: 'none' }}
                                            >
                                              Download Image
                                            </a>
                                          </div>
                                        </div>
                                      </div>
                                    )}

                                    {/* MakerWorld STL Link for 3D Printing (Admin Only) */}
                                    {(() => {
                                      const itemMakerWorld = it.makerWorldUrl || threeDItems.find((x) => x.id === it.id || x.productId === it.productId || x.name === it.name)?.makerWorldUrl || '';
                                      const isEditingUrl = editingMakerWorldMap[`${ord.id}_${idx}`];

                                      return (
                                        <div style={{ marginTop: '0.45rem', padding: '0.5rem 0.75rem', background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.25)', borderRadius: '6px' }}>
                                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', flexWrap: 'wrap' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                                              <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#34d399', textTransform: 'uppercase' }}>
                                                🔒 MakerWorld (.STL) Link:
                                              </span>
                                              {itemMakerWorld ? (
                                                <a
                                                  href={itemMakerWorld}
                                                  target="_blank"
                                                  rel="noreferrer"
                                                  style={{
                                                    fontSize: '0.75rem',
                                                    color: '#fff',
                                                    backgroundColor: '#059669',
                                                    padding: '3px 8px',
                                                    borderRadius: '4px',
                                                    fontWeight: 700,
                                                    textDecoration: 'none',
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '4px',
                                                    boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                                                  }}
                                                  title="Admin Link: Open MakerWorld to download .STL file for 3D printing"
                                                >
                                                  <ExternalLink size={12} /> 🌐 Open MakerWorld (.STL)
                                                </a>
                                              ) : (
                                                <span style={{ fontSize: '0.72rem', color: '#f59e0b', fontStyle: 'italic' }}>
                                                  No MakerWorld link attached
                                                </span>
                                              )}
                                            </div>

                                            <button
                                              type="button"
                                              onClick={() => setEditingMakerWorldMap((prev) => ({ ...prev, [`${ord.id}_${idx}`]: !isEditingUrl }))}
                                              style={{
                                                background: 'none',
                                                border: '1px solid rgba(16, 185, 129, 0.4)',
                                                color: '#34d399',
                                                fontSize: '0.7rem',
                                                padding: '2px 6px',
                                                borderRadius: '4px',
                                                cursor: 'pointer',
                                                fontWeight: 700
                                              }}
                                            >
                                              {isEditingUrl ? 'Cancel' : (itemMakerWorld ? 'Edit STL Link' : '+ Add MakerWorld Link')}
                                            </button>
                                          </div>

                                          {isEditingUrl && (
                                            <div style={{ display: 'flex', gap: '6px', marginTop: '0.4rem', alignItems: 'center' }}>
                                              <input
                                                type="url"
                                                defaultValue={itemMakerWorld}
                                                id={`input-makerworld-${ord.id}-${idx}`}
                                                placeholder="https://makerworld.com/en/models/..."
                                                style={{
                                                  flex: 1,
                                                  background: '#0f172a',
                                                  border: '1px solid #10b981',
                                                  borderRadius: '4px',
                                                  padding: '3px 8px',
                                                  color: '#fff',
                                                  fontSize: '0.75rem',
                                                  outline: 'none'
                                                }}
                                              />
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  const val = document.getElementById(`input-makerworld-${ord.id}-${idx}`)?.value || '';
                                                  handleUpdateItemMakerWorldUrl(ord.id, idx, val);
                                                }}
                                                disabled={actionLoading}
                                                style={{
                                                  background: '#10b981',
                                                  color: '#fff',
                                                  border: 'none',
                                                  borderRadius: '4px',
                                                  padding: '3px 8px',
                                                  fontSize: '0.72rem',
                                                  fontWeight: 800,
                                                  cursor: 'pointer'
                                                }}
                                              >
                                                Save STL Link
                                              </button>
                                            </div>
                                          )}
                                        </div>
                                      );
                                    })()}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ── TAB 3: ITEMS (DRONE PARTS & ROBOTICS KITS) ──── */}
            {activeTab === 'items' && (
              <div className="admin-panel-card fade-in">
                <div className="admin-card-header-bar">
                  <div>
                    <h2 style={{ fontFamily: 'var(--font-head)', fontSize: '1.4rem', color: '#fff', margin: 0 }}>
                      Drone Parts & Robotics Kits
                    </h2>
                    <p style={{ margin: '0.25rem 0 0', fontSize: '0.85rem', color: '#94a3b8' }}>
                      Decide prices, stock quantities, and add new components. Changes immediately update customer store pages.
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <div style={{ position: 'relative', minWidth: '220px' }}>
                      <Search size={14} style={{ position: 'absolute', left: '10px', top: '10px', color: '#64748b' }} />
                      <input
                        type="text"
                        placeholder="Search Product ID, Name..."
                        value={productSearch}
                        onChange={(e) => setProductSearch(e.target.value)}
                        style={{
                          padding: '0.45rem 0.75rem 0.45rem 2rem',
                          background: 'rgba(255, 255, 255, 0.05)',
                          border: '1px solid rgba(255, 255, 255, 0.15)',
                          borderRadius: '6px',
                          color: '#fff',
                          fontSize: '0.8rem',
                          outline: 'none',
                          width: '100%'
                        }}
                      />
                    </div>

                    <div style={{ display: 'flex', background: '#1e293b', borderRadius: '8px', padding: '3px' }}>
                      <button
                        type="button"
                        onClick={() => setItemsSubTab('drone')}
                        style={{
                          background: itemsSubTab === 'drone' ? 'var(--neon)' : 'transparent',
                          color: itemsSubTab === 'drone' ? 'var(--navy)' : '#94a3b8',
                          border: 'none',
                          padding: '0.45rem 0.85rem',
                          borderRadius: '6px',
                          fontSize: '0.8rem',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        Drone Parts & 3D Printers ({droneParts.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setItemsSubTab('robotics')}
                        style={{
                          background: itemsSubTab === 'robotics' ? 'var(--neon)' : 'transparent',
                          color: itemsSubTab === 'robotics' ? 'var(--navy)' : '#94a3b8',
                          border: 'none',
                          padding: '0.45rem 0.85rem',
                          borderRadius: '6px',
                          fontSize: '0.8rem',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        Robotics Kits ({roboticsKits.length})
                      </button>
                    </div>

                    <button
                      type="button"
                      className="admin-btn-action-primary"
                      onClick={() => handleOpenAddModal(itemsSubTab === 'drone' ? 'drone' : 'robotics')}
                    >
                      <Plus size={16} /> Add {itemsSubTab === 'drone' ? 'Drone Part' : 'Robotics Kit'}
                    </button>
                  </div>
                </div>

                {/* Drone Parts & 3D Printers Sub-Tab */}
                {itemsSubTab === 'drone' && (
                  <>
                    {/* Category & Visibility Filter Bar */}
                    <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                      {['all', '3D Printers', 'Drones', 'RC Planes', 'RC Cars', 'Motors & Parts', 'hidden'].map((catFilter) => (
                        <button
                          key={catFilter}
                          type="button"
                          onClick={() => setDroneCategoryFilter(catFilter)}
                          style={{
                            padding: '0.35rem 0.75rem',
                            borderRadius: '999px',
                            fontSize: '0.76rem',
                            fontWeight: 700,
                            border: droneCategoryFilter === catFilter ? '1px solid var(--neon)' : '1px solid rgba(255,255,255,0.12)',
                            background: droneCategoryFilter === catFilter ? 'rgba(0, 200, 255, 0.16)' : 'rgba(255,255,255,0.04)',
                            color: droneCategoryFilter === catFilter ? 'var(--neon)' : '#94a3b8',
                            cursor: 'pointer'
                          }}
                        >
                          {catFilter === 'all' ? 'All Items' : catFilter === 'hidden' ? `Hidden (${droneParts.filter((d) => d.hidden).length})` : catFilter}
                        </button>
                      ))}
                    </div>

                    <div className="admin-items-grid">
                      {droneParts
                        .filter((item) => {
                          const c = (item.category || '').toLowerCase();
                          if (droneCategoryFilter === 'hidden' && !item.hidden) return false;
                          if (droneCategoryFilter === '3D Printers' && !c.includes('printer')) return false;
                          if (droneCategoryFilter === 'Drones' && (!c.includes('drone') || c.includes('part'))) return false;
                          if (droneCategoryFilter === 'RC Planes' && !c.includes('plane')) return false;
                          if (droneCategoryFilter === 'RC Cars' && !c.includes('car')) return false;
                          if (droneCategoryFilter === 'Motors & Parts' && (c.includes('printer') || (c.includes('drone') && !c.includes('part')) || c.includes('plane') || c.includes('car'))) return false;
                          if (!productSearch.trim()) return true;
                          const q = productSearch.toLowerCase();
                          return (
                            (item.productId || '').toLowerCase().includes(q) ||
                            (item.id || '').toLowerCase().includes(q) ||
                            (item.name || '').toLowerCase().includes(q) ||
                            (item.category || '').toLowerCase().includes(q) ||
                            (item.brand || '').toLowerCase().includes(q)
                          );
                        })
                        .map((item) => (
                        <div key={item.id} className="admin-prod-card" style={{ opacity: item.hidden ? 0.72 : 1, borderColor: item.hidden ? 'rgba(245, 158, 11, 0.45)' : undefined }}>
                          <div style={{ position: 'relative', marginBottom: '0.75rem' }}>
                            <ImageSlider
                              images={item.images || [item.image]}
                              alt={item.name}
                              aspectRatio="16/9"
                              compact={true}
                              showThumbnails={false}
                            />
                            {item.hidden && (
                              <span style={{ position: 'absolute', top: '8px', left: '8px', zIndex: 5, background: '#f59e0b', color: '#000', fontSize: '0.68rem', fontWeight: 900, padding: '2px 8px', borderRadius: '4px' }}>
                                🙈 HIDDEN FROM STORE
                              </span>
                            )}
                          </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem', gap: '4px' }}>
                          <span style={{ fontSize: '0.7rem', color: 'var(--neon)', fontWeight: 700, textTransform: 'uppercase' }}>
                            {item.category || 'Parts'}
                          </span>
                          <span style={{ fontSize: '0.72rem', background: 'rgba(0, 240, 255, 0.1)', color: 'var(--neon)', border: '1px solid rgba(0, 240, 255, 0.3)', padding: '2px 6px', borderRadius: '4px', fontFamily: 'monospace', fontWeight: 700 }} title="Product ID / SKU">
                            ID: {item.productId || item.id}
                          </span>
                          <a
                            href={`/products/${item.id}`}
                            target="_blank"
                            rel="noreferrer"
                            style={{ fontSize: '0.72rem', color: 'var(--neon)', display: 'inline-flex', alignItems: 'center', gap: '3px', textDecoration: 'none', marginLeft: 'auto' }}
                            title="Preview Customer Detail Page"
                          >
                            <ExternalLink size={12} /> Detail Page
                          </a>
                        </div>

                        <div className="admin-prod-title">{item.name}</div>
                        <div className="admin-prod-desc">{item.desc}</div>

                        {/* Action buttons: Edit Details and Update Photos */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', margin: '0.65rem 0' }}>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{
                              padding: '0.45rem',
                              fontSize: '0.78rem',
                              borderColor: 'var(--neon)',
                              color: 'var(--neon)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '4px'
                            }}
                            onClick={() => handleOpenEditProduct(item, 'drone')}
                          >
                            <Edit3 size={13} /> Edit Details
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{
                              padding: '0.45rem',
                              fontSize: '0.78rem',
                              borderColor: 'rgba(255,255,255,0.2)',
                              color: '#cbd5e1',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '4px'
                            }}
                            onClick={() => handleOpenPhotoManager(item, 'drone')}
                          >
                            <ImageIcon size={13} /> Photos ({(item.images || [item.image]).length})
                          </button>
                        </div>

                        {/* Inline editable price & quantity */}
                        <div className="admin-inline-inputs">
                          <div className="admin-input-group">
                            <label>Price (₹)</label>
                            <input
                              type="number"
                              className="admin-input-field"
                              value={item.price}
                              onChange={(e) => {
                                const val = parseInt(e.target.value, 10) || 0;
                                setDroneParts((prev) =>
                                  prev.map((i) => (i.id === item.id ? { ...i, price: val } : i))
                                );
                              }}
                            />
                          </div>
                          <div className="admin-input-group">
                            <label>Quantity / Stock</label>
                            <input
                              type="number"
                              className="admin-input-field"
                              value={item.quantity}
                              onChange={(e) => {
                                const val = parseInt(e.target.value, 10) || 0;
                                setDroneParts((prev) =>
                                  prev.map((i) => (i.id === item.id ? { ...i, quantity: val } : i))
                                );
                              }}
                            />
                          </div>
                        </div>

                        {/* Quick Push to Home Screen or P_Brothers */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5px', marginBottom: '0.5rem' }}>
                          <button
                            type="button"
                            onClick={() => handlePushToHomeScreen(item, 'drone')}
                            disabled={actionLoading}
                            style={{ padding: '0.35rem', borderRadius: '6px', border: '1px solid rgba(0,200,255,0.35)', background: 'rgba(0,200,255,0.08)', color: 'var(--neon)', fontSize: '0.72rem', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                          >
                            <Home size={12} /> + Home Screen
                          </button>
                          <button
                            type="button"
                            onClick={() => handlePushToPBrothers(item, 'drone')}
                            disabled={actionLoading}
                            style={{ padding: '0.35rem', borderRadius: '6px', border: '1px solid rgba(255,0,170,0.35)', background: 'rgba(255,0,170,0.08)', color: '#ff00aa', fontSize: '0.72rem', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                          >
                            <Sparkles size={12} /> + P_Brothers
                          </button>
                        </div>

                        <div className="admin-card-actions-row">
                          <button
                            type="button"
                            className="btn btn-primary"
                            style={{ flex: 1, padding: '0.45rem', fontSize: '0.78rem' }}
                            onClick={() => handleSaveDronePartInline(item)}
                            disabled={actionLoading}
                          >
                            <Save size={13} style={{ marginRight: '4px' }} /> Save
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{
                              padding: '0.45rem 0.65rem',
                              borderColor: item.hidden ? '#10b981' : '#f59e0b',
                              color: item.hidden ? '#10b981' : '#f59e0b',
                              fontSize: '0.75rem',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '3px'
                            }}
                            onClick={() => handleToggleHideProduct(item, 'drone')}
                            disabled={actionLoading}
                            title={item.hidden ? 'Show in customer store' : 'Hide from customer store'}
                          >
                            {item.hidden ? <Eye size={13} /> : <EyeOff size={13} />}
                            {item.hidden ? 'Show' : 'Hide'}
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{ padding: '0.45rem 0.65rem', borderColor: '#ef4444', color: '#ef4444' }}
                            onClick={() => handleDeleteDronePart(item.id)}
                            disabled={actionLoading}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                    </div>
                  </>
                )}

                {/* Robotics Kits Sub-Tab */}
                {itemsSubTab === 'robotics' && (
                  <div className="admin-items-grid">
                    {roboticsKits
                      .filter((item) => {
                        if (!productSearch.trim()) return true;
                        const q = productSearch.toLowerCase();
                        return (
                          (item.productId || '').toLowerCase().includes(q) ||
                          (item.id || '').toLowerCase().includes(q) ||
                          (item.name || '').toLowerCase().includes(q) ||
                          (item.kitType || '').toLowerCase().includes(q) ||
                          (item.brand || '').toLowerCase().includes(q)
                        );
                      })
                      .map((item) => (
                      <div key={item.id} className="admin-prod-card">
                        <div style={{ position: 'relative', marginBottom: '0.75rem' }}>
                          <ImageSlider
                            images={item.images || [item.image]}
                            alt={item.name}
                            aspectRatio="16/9"
                            compact={true}
                            showThumbnails={false}
                          />
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem', gap: '4px' }}>
                          <span style={{ fontSize: '0.7rem', color: '#10b981', fontWeight: 700, textTransform: 'uppercase' }}>
                            {item.kitType || 'Kit'}
                          </span>
                          <span style={{ fontSize: '0.72rem', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '2px 6px', borderRadius: '4px', fontFamily: 'monospace', fontWeight: 700 }} title="Product ID / SKU">
                            ID: {item.productId || item.id}
                          </span>
                          <a
                            href={`/products/${item.id}`}
                            target="_blank"
                            rel="noreferrer"
                            style={{ fontSize: '0.72rem', color: '#10b981', display: 'inline-flex', alignItems: 'center', gap: '3px', textDecoration: 'none', marginLeft: 'auto' }}
                            title="Preview Customer Detail Page"
                          >
                            <ExternalLink size={12} /> Detail Page
                          </a>
                        </div>

                        <div className="admin-prod-title">{item.name}</div>
                        <div className="admin-prod-desc">{item.desc}</div>

                        {/* Action buttons: Edit Details and Update Photos */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', margin: '0.65rem 0' }}>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{
                              padding: '0.45rem',
                              fontSize: '0.78rem',
                              borderColor: '#10b981',
                              color: '#10b981',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '4px'
                            }}
                            onClick={() => handleOpenEditProduct(item, 'robotics')}
                          >
                            <Edit3 size={13} /> Edit Details
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{
                              padding: '0.45rem',
                              fontSize: '0.78rem',
                              borderColor: 'rgba(255,255,255,0.2)',
                              color: '#cbd5e1',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '4px'
                            }}
                            onClick={() => handleOpenPhotoManager(item, 'robotics')}
                          >
                            <ImageIcon size={13} /> Photos ({(item.images || [item.image]).length})
                          </button>
                        </div>

                        {/* Inline editable price & quantity */}
                        <div className="admin-inline-inputs">
                          <div className="admin-input-group">
                            <label>Price (₹)</label>
                            <input
                              type="number"
                              className="admin-input-field"
                              value={item.price}
                              onChange={(e) => {
                                const val = parseInt(e.target.value, 10) || 0;
                                setRoboticsKits((prev) =>
                                  prev.map((i) => (i.id === item.id ? { ...i, price: val } : i))
                                );
                              }}
                            />
                          </div>
                          <div className="admin-input-group">
                            <label>Quantity / Stock</label>
                            <input
                              type="number"
                              className="admin-input-field"
                              value={item.quantity}
                              onChange={(e) => {
                                const val = parseInt(e.target.value, 10) || 0;
                                setRoboticsKits((prev) =>
                                  prev.map((i) => (i.id === item.id ? { ...i, quantity: val } : i))
                                );
                              }}
                            />
                          </div>
                        </div>

                        {/* Quick Push to Home Screen or P_Brothers */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5px', marginBottom: '0.5rem' }}>
                          <button
                            type="button"
                            onClick={() => handlePushToHomeScreen(item, 'robotics')}
                            disabled={actionLoading}
                            style={{ padding: '0.35rem', borderRadius: '6px', border: '1px solid rgba(0,200,255,0.35)', background: 'rgba(0,200,255,0.08)', color: 'var(--neon)', fontSize: '0.72rem', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                          >
                            <Home size={12} /> + Home Screen
                          </button>
                          <button
                            type="button"
                            onClick={() => handlePushToPBrothers(item, 'robotics')}
                            disabled={actionLoading}
                            style={{ padding: '0.35rem', borderRadius: '6px', border: '1px solid rgba(255,0,170,0.35)', background: 'rgba(255,0,170,0.08)', color: '#ff00aa', fontSize: '0.72rem', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                          >
                            <Sparkles size={12} /> + P_Brothers
                          </button>
                        </div>

                        <div className="admin-card-actions-row">
                          <button
                            type="button"
                            className="btn btn-primary"
                            style={{ flex: 1, padding: '0.45rem', fontSize: '0.78rem' }}
                            onClick={() => handleSaveRoboticsKitInline(item)}
                            disabled={actionLoading}
                          >
                            <Save size={13} style={{ marginRight: '4px' }} /> Save
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{
                              padding: '0.45rem 0.65rem',
                              borderColor: item.hidden ? '#10b981' : '#f59e0b',
                              color: item.hidden ? '#10b981' : '#f59e0b',
                              fontSize: '0.75rem',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '3px'
                            }}
                            onClick={() => handleToggleHideProduct(item, 'robotics')}
                            disabled={actionLoading}
                            title={item.hidden ? 'Show in customer store' : 'Hide from customer store'}
                          >
                            {item.hidden ? <Eye size={13} /> : <EyeOff size={13} />}
                            {item.hidden ? 'Show' : 'Hide'}
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{ padding: '0.45rem 0.65rem', borderColor: '#ef4444', color: '#ef4444' }}
                            onClick={() => handleDeleteRoboticsKit(item.id)}
                            disabled={actionLoading}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ── TAB 4: 3D STUDIO ─────────────────────────────── */}
            {activeTab === '3dstudio' && (
              <div className="admin-panel-card fade-in">
                <div className="admin-card-header-bar">
                  <div>
                    <h2 style={{ fontFamily: 'var(--font-head)', fontSize: '1.4rem', color: '#fff', margin: 0 }}>
                      3D Studio Catalog & Sizes
                    </h2>
                    <p style={{ margin: '0.25rem 0 0', fontSize: '0.85rem', color: '#94a3b8' }}>
                      Anime figures, game characters (GTA 6 / Valorant), and personal custom image portraits with size and price options.
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <div style={{ position: 'relative', minWidth: '220px' }}>
                      <Search size={14} style={{ position: 'absolute', left: '10px', top: '10px', color: '#64748b' }} />
                      <input
                        type="text"
                        placeholder="Search Product ID, Name..."
                        value={productSearch}
                        onChange={(e) => setProductSearch(e.target.value)}
                        style={{
                          padding: '0.45rem 0.75rem 0.45rem 2rem',
                          background: 'rgba(255, 255, 255, 0.05)',
                          border: '1px solid rgba(255, 255, 255, 0.15)',
                          borderRadius: '6px',
                          color: '#fff',
                          fontSize: '0.8rem',
                          outline: 'none',
                          width: '100%'
                        }}
                      />
                    </div>

                    <div style={{ display: 'flex', background: '#1e293b', borderRadius: '8px', padding: '3px', flexWrap: 'wrap', gap: '2px' }}>
                      {['all', '3D Model', '3D Lithophane', 'Game Characters', 'Movie Characters', 'Anime Characters', 'Accessories', 'Others'].map((sub) => (
                        <button
                          key={sub}
                          type="button"
                          onClick={() => setThreeDSubTab(sub)}
                          style={{
                            background: threeDSubTab === sub ? 'var(--neon)' : 'transparent',
                            color: threeDSubTab === sub ? 'var(--navy)' : '#94a3b8',
                            border: 'none',
                            padding: '0.45rem 0.85rem',
                            borderRadius: '6px',
                            fontSize: '0.8rem',
                            fontWeight: 700,
                            cursor: 'pointer'
                          }}
                        >
                          {sub === 'all' ? 'All' : sub}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      className="admin-btn-action-primary"
                      onClick={() => handleOpenAddModal('3dstudio')}
                    >
                      <Plus size={16} /> Add 3D Figure
                    </button>
                  </div>
                </div>

                {/* ── 3D STUDIO & PRINTING COUPON CODES (ONLY 3D PRODUCTS) ── */}
                <div style={{ background: 'rgba(15, 23, 42, 0.85)', border: '1.5px solid rgba(16, 185, 129, 0.35)', borderRadius: '14px', padding: '1rem 1.15rem', marginBottom: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <div>
                      <h3 style={{ margin: 0, color: '#fff', fontSize: '1.02rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                        🎟️ 3D Studio &amp; Printing Coupon Codes
                        <span style={{ fontSize: '0.68rem', padding: '2px 8px', borderRadius: '999px', background: 'rgba(16, 185, 129, 0.16)', color: '#34d399', border: '1px solid rgba(16,185,129,0.4)' }}>
                          Only 3D Products ({coupons3D.length})
                        </span>
                      </h3>
                      <p style={{ margin: '0.2rem 0 0', fontSize: '0.78rem', color: '#94a3b8' }}>
                        Create, edit, pause, or delete promo codes. Automatically applies only to 3D Studio &amp; 3D Printing products.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCouponPanelOpen((o) => !o)}
                      style={{ padding: '0.38rem 0.8rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.06)', color: '#e2e8f0', fontSize: '0.76rem', fontWeight: 700, cursor: 'pointer' }}
                    >
                      {couponPanelOpen ? 'Hide Coupons' : 'Manage Coupons'}
                    </button>
                  </div>

                  {couponPanelOpen && (
                    <div style={{ marginTop: '0.9rem' }}>
                      <form onSubmit={handleSaveCoupon3D} style={{ display: 'grid', gridTemplateColumns: 'minmax(130px, 1fr) minmax(130px, 0.9fr) minmax(110px, 0.8fr) minmax(160px, 1.5fr) auto', gap: '0.6rem', alignItems: 'end', marginBottom: '0.9rem' }}>
                        <div>
                          <label style={{ fontSize: '0.7rem', color: '#cbd5e1', fontWeight: 700, display: 'block', marginBottom: '3px' }}>Coupon Code *</label>
                          <input
                            type="text"
                            required
                            className="admin-input-field"
                            style={{ textTransform: 'uppercase', fontFamily: 'monospace', fontWeight: 800, color: '#34d399', padding: '0.45rem 0.65rem', fontSize: '0.84rem' }}
                            value={couponForm.code}
                            onChange={(e) => setCouponForm((prev) => ({ ...prev, code: e.target.value.toUpperCase() }))}
                            placeholder="e.g. NAVI3D20"
                          />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.7rem', color: '#cbd5e1', fontWeight: 700, display: 'block', marginBottom: '3px' }}>Discount Type</label>
                          <select
                            className="admin-input-field"
                            style={{ padding: '0.45rem 0.55rem', fontSize: '0.82rem' }}
                            value={couponForm.discountType}
                            onChange={(e) => setCouponForm((prev) => ({ ...prev, discountType: e.target.value }))}
                          >
                            <option value="percent">Percentage (%)</option>
                            <option value="flat">Flat Off (₹)</option>
                          </select>
                        </div>
                        <div>
                          <label style={{ fontSize: '0.7rem', color: '#cbd5e1', fontWeight: 700, display: 'block', marginBottom: '3px' }}>
                            {couponForm.discountType === 'flat' ? 'Amount (₹) *' : 'Discount (%) *'}
                          </label>
                          <input
                            type="number"
                            min="1"
                            max={couponForm.discountType === 'percent' ? 100 : undefined}
                            required
                            className="admin-input-field"
                            style={{ padding: '0.45rem 0.65rem', fontSize: '0.84rem' }}
                            value={couponForm.discountValue}
                            onChange={(e) => setCouponForm((prev) => ({ ...prev, discountValue: e.target.value }))}
                            placeholder={couponForm.discountType === 'flat' ? '150' : '20'}
                          />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.7rem', color: '#cbd5e1', fontWeight: 700, display: 'block', marginBottom: '3px' }}>Note / Description</label>
                          <input
                            type="text"
                            className="admin-input-field"
                            style={{ padding: '0.45rem 0.65rem', fontSize: '0.82rem' }}
                            value={couponForm.description}
                            onChange={(e) => setCouponForm((prev) => ({ ...prev, description: e.target.value }))}
                            placeholder="e.g. Festive 3D Print Offer"
                          />
                        </div>
                        <div style={{ display: 'flex', gap: '0.4rem' }}>
                          <button
                            type="submit"
                            disabled={actionLoading}
                            style={{ padding: '0.5rem 0.95rem', borderRadius: '8px', border: 'none', background: '#10b981', color: '#022c22', fontWeight: 800, fontSize: '0.8rem', cursor: 'pointer', whiteSpace: 'nowrap' }}
                          >
                            {couponForm.id ? 'Update Coupon' : '+ Create Coupon'}
                          </button>
                          {couponForm.id && (
                            <button
                              type="button"
                              onClick={() => setCouponForm({ id: '', code: '', discountType: 'percent', discountValue: '', description: '', active: true })}
                              style={{ padding: '0.5rem 0.7rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'transparent', color: '#cbd5e1', fontWeight: 700, fontSize: '0.78rem', cursor: 'pointer' }}
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </form>

                      {coupons3D.length === 0 ? (
                        <div style={{ fontSize: '0.8rem', color: '#64748b', fontStyle: 'italic' }}>
                          No 3D coupon codes created yet. Create one above so customers can apply discounts on 3D Studio &amp; 3D Printing.
                        </div>
                      ) : (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                          {coupons3D.map((cpn) => (
                            <div
                              key={cpn.id}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.65rem',
                                padding: '0.5rem 0.75rem',
                                borderRadius: '10px',
                                background: cpn.active !== false ? 'rgba(16, 185, 129, 0.1)' : 'rgba(148, 163, 184, 0.08)',
                                border: `1px solid ${cpn.active !== false ? 'rgba(16, 185, 129, 0.4)' : 'rgba(148, 163, 184, 0.25)'}`
                              }}
                            >
                              <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                  <span style={{ fontFamily: 'monospace', fontWeight: 900, fontSize: '0.9rem', color: cpn.active !== false ? '#34d399' : '#94a3b8' }}>
                                    {cpn.code}
                                  </span>
                                  <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#fff', background: 'rgba(0,200,255,0.2)', padding: '1px 6px', borderRadius: '4px' }}>
                                    {cpn.discountType === 'flat' ? `₹${cpn.discountValue} OFF` : `${cpn.discountValue}% OFF`}
                                  </span>
                                  {cpn.active === false && (
                                    <span style={{ fontSize: '0.68rem', color: '#fbbf24', fontWeight: 700 }}>PAUSED</span>
                                  )}
                                </div>
                                {cpn.description && (
                                  <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '1px' }}>{cpn.description}</div>
                                )}
                              </div>

                              <div style={{ display: 'flex', gap: '0.3rem', marginLeft: '0.35rem' }}>
                                <button
                                  type="button"
                                  onClick={() => handleEditCoupon3D(cpn)}
                                  style={{ padding: '3px 7px', borderRadius: '5px', border: '1px solid rgba(0,200,255,0.4)', background: 'rgba(0,200,255,0.1)', color: 'var(--neon)', fontSize: '0.7rem', fontWeight: 700, cursor: 'pointer' }}
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleToggleCoupon3D(cpn)}
                                  style={{ padding: '3px 7px', borderRadius: '5px', border: '1px solid rgba(251,191,36,0.4)', background: 'rgba(251,191,36,0.1)', color: '#fbbf24', fontSize: '0.7rem', fontWeight: 700, cursor: 'pointer' }}
                                >
                                  {cpn.active !== false ? 'Pause' : 'Activate'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteCoupon3D(cpn.id)}
                                  style={{ padding: '3px 7px', borderRadius: '5px', border: '1px solid rgba(239,68,68,0.4)', background: 'rgba(239,68,68,0.12)', color: '#f87171', fontSize: '0.7rem', fontWeight: 700, cursor: 'pointer' }}
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="admin-items-grid">
                  {threeDItems
                    .filter((it) => {
                      const itemCat = it.category || '';
                      const catLow = itemCat.toLowerCase();
                      const matchTab = threeDSubTab === 'all' ||
                        (threeDSubTab === '3D Model' && (catLow.includes('3d model') || catLow.includes('person') || catLow.includes('2d to 3d'))) ||
                        (threeDSubTab === '3D Lithophane' && catLow.includes('litho')) ||
                        (threeDSubTab === 'Game Characters' && catLow.includes('game')) ||
                        (threeDSubTab === 'Movie Characters' && (catLow.includes('movie') || catLow.includes('cinema') || catLow.includes('film'))) ||
                        (threeDSubTab === 'Anime Characters' && (catLow.includes('anime') || catLow.includes('manga'))) ||
                        (threeDSubTab === 'Accessories' && catLow.includes('access')) ||
                        (threeDSubTab === 'Others' && catLow.includes('other')) ||
                        itemCat === threeDSubTab;
                      if (!matchTab) return false;
                      if (!productSearch.trim()) return true;
                      const q = productSearch.toLowerCase();
                      return (
                        (it.productId || '').toLowerCase().includes(q) ||
                        (it.id || '').toLowerCase().includes(q) ||
                        (it.name || '').toLowerCase().includes(q) ||
                        (it.category || '').toLowerCase().includes(q) ||
                        (it.brand || '').toLowerCase().includes(q)
                      );
                    })
                    .map((item) => (
                      <div key={item.id} className="admin-prod-card">
                        <div style={{ position: 'relative', marginBottom: '0.75rem' }}>
                          <ImageSlider
                            images={item.images || [item.image]}
                            alt={item.name}
                            aspectRatio="16/9"
                            compact={true}
                            showThumbnails={false}
                          />
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem', gap: '4px' }}>
                          <span style={{ fontSize: '0.7rem', color: '#ff00aa', fontWeight: 700, textTransform: 'uppercase' }}>
                            {item.category || '3D Studio'}
                          </span>
                          <span style={{ fontSize: '0.72rem', background: 'rgba(255, 0, 170, 0.1)', color: '#ff00aa', border: '1px solid rgba(255, 0, 170, 0.3)', padding: '2px 6px', borderRadius: '4px', fontFamily: 'monospace', fontWeight: 700 }} title="Product ID / SKU">
                            ID: {item.productId || item.id}
                          </span>
                          <a
                            href={`/prints/${item.id}`}
                            target="_blank"
                            rel="noreferrer"
                            style={{ fontSize: '0.72rem', color: '#ff00aa', display: 'inline-flex', alignItems: 'center', gap: '3px', textDecoration: 'none', marginLeft: 'auto' }}
                            title="Preview Customer Detail Page"
                          >
                            <ExternalLink size={12} /> Detail Page
                          </a>
                        </div>

                        <div className="admin-prod-title">{item.name}</div>
                        <div className="admin-prod-desc">{item.desc}</div>

                        {/* MakerWorld STL Button for Admin */}
                        {item.makerWorldUrl && (
                          <a
                            href={item.makerWorldUrl}
                            target="_blank"
                            rel="noreferrer"
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '4px',
                              padding: '0.4rem',
                              backgroundColor: 'rgba(16, 185, 129, 0.15)',
                              border: '1px solid #10b981',
                              color: '#34d399',
                              borderRadius: '6px',
                              fontSize: '0.74rem',
                              fontWeight: 700,
                              textDecoration: 'none',
                              margin: '0.45rem 0'
                            }}
                            title="Admin Only: Download .STL file from MakerWorld"
                          >
                            <ExternalLink size={12} /> 🌐 MakerWorld STL (Admin Only)
                          </a>
                        )}

                        {/* Action buttons: Edit Details and Update Photos */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', margin: '0.65rem 0' }}>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{
                              padding: '0.45rem',
                              fontSize: '0.78rem',
                              borderColor: '#ff00aa',
                              color: '#ff00aa',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '4px'
                            }}
                            onClick={() => handleOpenEditProduct(item, '3dstudio')}
                          >
                            <Edit3 size={13} /> Edit Details
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{
                              padding: '0.45rem',
                              fontSize: '0.78rem',
                              borderColor: 'rgba(255,255,255,0.2)',
                              color: '#cbd5e1',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '4px'
                            }}
                            onClick={() => handleOpenPhotoManager(item, '3dstudio')}
                          >
                            <ImageIcon size={13} /> Photos ({(item.images || [item.image]).length})
                          </button>
                        </div>

                        {/* Inline price & stock editing with independent 6", 8", 10" sizes */}
                        <div style={{ background: 'rgba(0, 200, 255, 0.05)', border: '1px solid rgba(0, 200, 255, 0.2)', borderRadius: '8px', padding: '0.65rem', margin: '0.5rem 0' }}>
                          <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#00c8ff', marginBottom: '0.35rem' }}>
                            💰 Prices by Size (15% Density):
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '5px', marginBottom: '0.45rem' }}>
                            <div>
                              <label style={{ fontSize: '0.68rem', color: '#94a3b8' }}>6" (₹)</label>
                              <input
                                type="number"
                                className="admin-input-field"
                                style={{ padding: '0.35rem', fontSize: '0.8rem' }}
                                value={item.price6Inch ?? item.sizeOptions?.find((s) => String(s?.size || '').includes('6') || String(s?.size || '').includes('15'))?.price ?? Math.max(299, (item.price || 899) - 200)}
                                onChange={(e) => {
                                  const val = parseInt(e.target.value, 10) || 0;
                                  setThreeDItems((prev) =>
                                    prev.map((i) => (i.id === item.id ? { ...i, price6Inch: val } : i))
                                  );
                                }}
                              />
                            </div>
                            <div>
                              <label style={{ fontSize: '0.68rem', color: '#00c8ff', fontWeight: 700 }}>8" (₹)</label>
                              <input
                                type="number"
                                className="admin-input-field"
                                style={{ padding: '0.35rem', fontSize: '0.8rem' }}
                                value={item.price8Inch ?? item.price ?? 899}
                                onChange={(e) => {
                                  const val = parseInt(e.target.value, 10) || 0;
                                  setThreeDItems((prev) =>
                                    prev.map((i) => (i.id === item.id ? { ...i, price8Inch: val, price: val } : i))
                                  );
                                }}
                              />
                            </div>
                            <div>
                              <label style={{ fontSize: '0.68rem', color: '#94a3b8' }}>10" (₹)</label>
                              <input
                                type="number"
                                className="admin-input-field"
                                style={{ padding: '0.35rem', fontSize: '0.8rem' }}
                                value={item.price10Inch ?? item.sizeOptions?.find((s) => String(s?.size || '').includes('10') || String(s?.size || '').includes('24'))?.price ?? ((item.price || 899) + 400)}
                                onChange={(e) => {
                                  const val = parseInt(e.target.value, 10) || 0;
                                  setThreeDItems((prev) =>
                                    prev.map((i) => (i.id === item.id ? { ...i, price10Inch: val } : i))
                                  );
                                }}
                              />
                            </div>
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5px' }}>
                            <div>
                              <label style={{ fontSize: '0.68rem', color: '#94a3b8' }}>Stock / Qty</label>
                              <input
                                type="number"
                                className="admin-input-field"
                                style={{ padding: '0.35rem', fontSize: '0.8rem' }}
                                value={item.quantity}
                                onChange={(e) => {
                                  const val = parseInt(e.target.value, 10) || 0;
                                  setThreeDItems((prev) =>
                                    prev.map((i) => (i.id === item.id ? { ...i, quantity: val } : i))
                                  );
                                }}
                              />
                            </div>
                            <div>
                              <label style={{ fontSize: '0.68rem', color: '#94a3b8' }}>Density (Editable)</label>
                              <input
                                type="text"
                                className="admin-input-field"
                                style={{ padding: '0.35rem', fontSize: '0.8rem' }}
                                value={item.infill || '15% Strength'}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setThreeDItems((prev) =>
                                    prev.map((i) => (i.id === item.id ? { ...i, infill: val } : i))
                                  );
                                }}
                                placeholder="e.g. 15% Strength"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Quick Push to Home Screen or P_Brothers */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5px', marginBottom: '0.5rem' }}>
                          <button
                            type="button"
                            onClick={() => handlePushToHomeScreen(item, '3dstudio')}
                            disabled={actionLoading}
                            style={{ padding: '0.35rem', borderRadius: '6px', border: '1px solid rgba(0,200,255,0.35)', background: 'rgba(0,200,255,0.08)', color: 'var(--neon)', fontSize: '0.72rem', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                          >
                            <Home size={12} /> + Home Screen
                          </button>
                          <button
                            type="button"
                            onClick={() => handlePushToPBrothers(item, '3dstudio')}
                            disabled={actionLoading}
                            style={{ padding: '0.35rem', borderRadius: '6px', border: '1px solid rgba(255,0,170,0.35)', background: 'rgba(255,0,170,0.08)', color: '#ff00aa', fontSize: '0.72rem', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                          >
                            <Sparkles size={12} /> + P_Brothers
                          </button>
                        </div>

                        <div className="admin-card-actions-row">
                          <button
                            type="button"
                            className="btn btn-primary"
                            style={{ flex: 1, padding: '0.45rem', fontSize: '0.78rem' }}
                            onClick={() => handleSave3DItemInline(item)}
                            disabled={actionLoading}
                          >
                            <Save size={13} style={{ marginRight: '4px' }} /> Save
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{
                              padding: '0.45rem 0.65rem',
                              borderColor: item.hidden ? '#10b981' : '#f59e0b',
                              color: item.hidden ? '#10b981' : '#f59e0b',
                              fontSize: '0.75rem',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '3px'
                            }}
                            onClick={() => handleToggleHideProduct(item, '3dstudio')}
                            disabled={actionLoading}
                            title={item.hidden ? 'Show in 3D Studio' : 'Hide from 3D Studio'}
                          >
                            {item.hidden ? <Eye size={13} /> : <EyeOff size={13} />}
                            {item.hidden ? 'Show' : 'Hide'}
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{ padding: '0.45rem 0.65rem', borderColor: '#ef4444', color: '#ef4444' }}
                            onClick={() => handleDelete3DItem(item.id)}
                            disabled={actionLoading}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* ── TAB 5: UAV (PRE-BUILT & CUSTOM) ─────────────── */}
            {activeTab === 'uav' && (
              <div className="admin-panel-card fade-in">
                <div className="admin-card-header-bar">
                  <div>
                    <h2 style={{ fontFamily: 'var(--font-head)', fontSize: '1.4rem', color: '#fff', margin: 0 }}>
                      UAV Aircraft & Custom Flight Orders
                    </h2>
                    <p style={{ margin: '0.25rem 0 0', fontSize: '0.85rem', color: '#94a3b8' }}>
                      Ready-to-fly Prebuilt UAVs (RC Planes & Drones) and custom drone order requests from users.
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <div style={{ position: 'relative', minWidth: '220px' }}>
                      <Search size={14} style={{ position: 'absolute', left: '10px', top: '10px', color: '#64748b' }} />
                      <input
                        type="text"
                        placeholder="Search Product ID, Name..."
                        value={productSearch}
                        onChange={(e) => setProductSearch(e.target.value)}
                        style={{
                          padding: '0.45rem 0.75rem 0.45rem 2rem',
                          background: 'rgba(255, 255, 255, 0.05)',
                          border: '1px solid rgba(255, 255, 255, 0.15)',
                          borderRadius: '6px',
                          color: '#fff',
                          fontSize: '0.8rem',
                          outline: 'none',
                          width: '100%'
                        }}
                      />
                    </div>

                    <div style={{ display: 'flex', background: '#1e293b', borderRadius: '8px', padding: '3px' }}>
                      <button
                        type="button"
                        onClick={() => setUavSubTab('prebuilt')}
                        style={{
                          background: uavSubTab === 'prebuilt' ? 'var(--neon)' : 'transparent',
                          color: uavSubTab === 'prebuilt' ? 'var(--navy)' : '#94a3b8',
                          border: 'none',
                          padding: '0.45rem 0.85rem',
                          borderRadius: '6px',
                          fontSize: '0.8rem',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        Pre-Built UAVs ({uavPreBuilt.length})
                      </button>
                      {mode !== 'products' && (
                        <button
                          type="button"
                          onClick={() => setUavSubTab('custom')}
                          style={{
                            background: uavSubTab === 'custom' ? 'var(--neon)' : 'transparent',
                            color: uavSubTab === 'custom' ? 'var(--navy)' : '#94a3b8',
                            border: 'none',
                            padding: '0.45rem 0.85rem',
                            borderRadius: '6px',
                            fontSize: '0.8rem',
                            fontWeight: 700,
                            cursor: 'pointer'
                          }}
                        >
                          Custom UAV Orders ({uavCustomOrders.length})
                        </button>
                      )}
                    </div>

                    {uavSubTab === 'prebuilt' && (
                      <button
                        type="button"
                        className="admin-btn-action-primary"
                        onClick={() => handleOpenAddModal('uav')}
                      >
                        <Plus size={16} /> Add Pre-Built UAV
                      </button>
                    )}
                  </div>
                </div>

                {/* Prebuilt UAVs */}
                {uavSubTab === 'prebuilt' && (
                  <div className="admin-items-grid">
                    {uavPreBuilt
                      .filter((item) => {
                        if (!productSearch.trim()) return true;
                        const q = productSearch.toLowerCase();
                        return (
                          (item.productId || '').toLowerCase().includes(q) ||
                          (item.id || '').toLowerCase().includes(q) ||
                          (item.name || '').toLowerCase().includes(q) ||
                          (item.type || '').toLowerCase().includes(q) ||
                          (item.brand || '').toLowerCase().includes(q)
                        );
                      })
                      .map((item) => (
                      <div key={item.id} className="admin-prod-card">
                        <div style={{ position: 'relative', marginBottom: '0.75rem' }}>
                          <ImageSlider
                            images={item.images || [item.image]}
                            alt={item.name}
                            aspectRatio="16/9"
                            compact={true}
                            showThumbnails={false}
                          />
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem', gap: '4px' }}>
                          <span style={{ fontSize: '0.7rem', color: 'var(--neon)', fontWeight: 700, textTransform: 'uppercase' }}>
                            {item.type || 'UAV'}
                          </span>
                          <span style={{ fontSize: '0.72rem', background: 'rgba(0, 240, 255, 0.1)', color: 'var(--neon)', border: '1px solid rgba(0, 240, 255, 0.3)', padding: '2px 6px', borderRadius: '4px', fontFamily: 'monospace', fontWeight: 700 }} title="Product ID / SKU">
                            ID: {item.productId || item.id}
                          </span>
                          <a
                            href={`/uav/${item.id}`}
                            target="_blank"
                            rel="noreferrer"
                            style={{ fontSize: '0.72rem', color: 'var(--neon)', display: 'inline-flex', alignItems: 'center', gap: '3px', textDecoration: 'none', marginLeft: 'auto' }}
                            title="Preview Customer Detail Page"
                          >
                            <ExternalLink size={12} /> Detail Page
                          </a>
                        </div>

                        <div className="admin-prod-title">{item.name}</div>
                        <div className="admin-prod-desc">{item.desc}</div>
                        <div style={{ fontSize: '0.75rem', color: '#cbd5e1', marginBottom: '0.5rem' }}>
                          ⏱ Flight Time: {item.flightTime || '10 mins'} | 📡 Range: {item.range || '2 km'}
                        </div>

                        {/* Action buttons: Edit Details and Update Photos */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', margin: '0.65rem 0' }}>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{
                              padding: '0.45rem',
                              fontSize: '0.78rem',
                              borderColor: 'var(--neon)',
                              color: 'var(--neon)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '4px'
                            }}
                            onClick={() => handleOpenEditProduct(item, 'uav')}
                          >
                            <Edit3 size={13} /> Edit Details
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{
                              padding: '0.45rem',
                              fontSize: '0.78rem',
                              borderColor: 'rgba(255,255,255,0.2)',
                              color: '#cbd5e1',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '4px'
                            }}
                            onClick={() => handleOpenPhotoManager(item, 'uav')}
                          >
                            <ImageIcon size={13} /> Photos ({(item.images || [item.image]).length})
                          </button>
                        </div>

                        <div className="admin-inline-inputs">
                          <div className="admin-input-group">
                            <label>Price (₹)</label>
                            <input
                              type="number"
                              className="admin-input-field"
                              value={item.price}
                              onChange={(e) => {
                                const val = parseInt(e.target.value, 10) || 0;
                                setUavPreBuilt((prev) =>
                                  prev.map((i) => (i.id === item.id ? { ...i, price: val } : i))
                                );
                              }}
                            />
                          </div>
                          <div className="admin-input-group">
                            <label>Stock Qty</label>
                            <input
                              type="number"
                              className="admin-input-field"
                              value={item.quantity}
                              onChange={(e) => {
                                const val = parseInt(e.target.value, 10) || 0;
                                setUavPreBuilt((prev) =>
                                  prev.map((i) => (i.id === item.id ? { ...i, quantity: val } : i))
                                );
                              }}
                            />
                          </div>
                        </div>

                        {/* Quick Push to Home Screen or P_Brothers */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5px', marginBottom: '0.5rem' }}>
                          <button
                            type="button"
                            onClick={() => handlePushToHomeScreen(item, 'uav')}
                            disabled={actionLoading}
                            style={{ padding: '0.35rem', borderRadius: '6px', border: '1px solid rgba(0,200,255,0.35)', background: 'rgba(0,200,255,0.08)', color: 'var(--neon)', fontSize: '0.72rem', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                          >
                            <Home size={12} /> + Home Screen
                          </button>
                          <button
                            type="button"
                            onClick={() => handlePushToPBrothers(item, 'uav')}
                            disabled={actionLoading}
                            style={{ padding: '0.35rem', borderRadius: '6px', border: '1px solid rgba(255,0,170,0.35)', background: 'rgba(255,0,170,0.08)', color: '#ff00aa', fontSize: '0.72rem', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                          >
                            <Sparkles size={12} /> + P_Brothers
                          </button>
                        </div>

                        {/* UAV Main Screen Toggle */}
                        <button
                          type="button"
                          onClick={() => handleToggleUAVMainScreen(item)}
                          disabled={actionLoading}
                          style={{
                            width: '100%',
                            padding: '0.42rem 0.65rem',
                            borderRadius: '7px',
                            border: item.showOnMain ? '1.5px solid #00c8ff' : '1px solid rgba(255,255,255,0.18)',
                            background: item.showOnMain ? 'rgba(0, 200, 255, 0.16)' : 'rgba(255,255,255,0.04)',
                            color: item.showOnMain ? '#00c8ff' : '#cbd5e1',
                            fontSize: '0.76rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '5px',
                            marginBottom: '0.5rem'
                          }}
                        >
                          <Star size={13} fill={item.showOnMain ? '#00c8ff' : 'none'} />
                          {item.showOnMain ? 'Pinned to UAV Main Screen ✓' : 'Show on UAV Main Screen'}
                        </button>

                        <div className="admin-card-actions-row">
                          <button
                            type="button"
                            className="btn btn-primary"
                            style={{ flex: 1, padding: '0.45rem', fontSize: '0.78rem' }}
                            onClick={() => handleSaveUAVPreBuiltInline(item)}
                            disabled={actionLoading}
                          >
                            <Save size={13} style={{ marginRight: '4px' }} /> Save
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{
                              padding: '0.45rem 0.65rem',
                              borderColor: item.hidden ? '#10b981' : '#f59e0b',
                              color: item.hidden ? '#10b981' : '#f59e0b',
                              fontSize: '0.75rem',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '3px'
                            }}
                            onClick={() => handleToggleHideProduct(item, 'uav')}
                            disabled={actionLoading}
                            title={item.hidden ? 'Show in UAV page' : 'Hide from UAV page'}
                          >
                            {item.hidden ? <Eye size={13} /> : <EyeOff size={13} />}
                            {item.hidden ? 'Show' : 'Hide'}
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{ padding: '0.45rem 0.65rem', borderColor: '#ef4444', color: '#ef4444' }}
                            onClick={() => handleDeleteUAVPreBuilt(item.id)}
                            disabled={actionLoading}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Custom UAV Orders */}
                {uavSubTab === 'custom' && mode !== 'products' && (
                  <div>
                    {uavCustomOrders.length === 0 ? (
                      <div style={{ textAlign: 'center', padding: '3.5rem 1rem', color: '#94a3b8' }}>
                        <Compass size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
                        <p>No custom UAV requests submitted yet.</p>
                      </div>
                    ) : (
                      <div className="admin-orders-list">
                        {uavCustomOrders.map((ord) => (
                          <div key={ord.id} className="admin-order-box">
                            <div className="admin-order-header">
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                                <span className="admin-order-id-badge">#{ord.id}</span>
                                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.78rem', background: 'rgba(255, 255, 255, 0.05)', padding: '3px 8px', borderRadius: '4px', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
                                  <Calendar size={12} color="#38bdf8" />
                                  <span style={{ color: '#fff', fontWeight: 600 }}>{displayOrderDate(ord)}</span>
                                  <span style={{ color: '#64748b' }}>•</span>
                                  <Clock size={12} color="#38bdf8" />
                                  <span style={{ color: '#38bdf8', fontWeight: 600 }}>{displayOrderTime(ord) || '12:00 PM'}</span>
                                </div>
                              </div>
                              <select
                                className="admin-status-dropdown"
                                value={ord.status || 'Pending Review'}
                                onChange={async (e) => {
                                  await updateUAVCustomOrderStatus(ord.id, e.target.value);
                                  setUavCustomOrders((prev) =>
                                    prev.map((o) => (o.id === ord.id ? { ...o, status: e.target.value } : o))
                                  );
                                  showToast(`Status updated to "${e.target.value}"`);
                                }}
                              >
                                <option value="Pending Review">⏳ Pending Review</option>
                                <option value="In Assembly">⚙️ In Assembly / Sourcing</option>
                                <option value="Flight Tested">✈️ Flight Tested & Bench OK</option>
                                <option value="Dispatched">🚚 Dispatched</option>
                                <option value="Delivered">🟢 Delivered</option>
                              </select>
                            </div>

                            <div className="admin-order-grid-details">
                              <div>
                                <div className="admin-order-section-lbl">Client Contact</div>
                                <div style={{ color: '#fff', fontWeight: 700 }}>{ord.customerName || ord.name || 'Client'}</div>
                                <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{ord.customerEmail || ord.email}</div>
                                <div style={{ fontSize: '0.8rem', color: '#10b981' }}>{ord.customerPhone || ord.phone || '+91 9508106177'}</div>
                              </div>
                              <div>
                                <div className="admin-order-section-lbl">Specifications</div>
                                <div style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>
                                  Type: <strong>{ord.droneType || 'Custom Drone'}</strong> | Frame: <strong>{ord.frameSize || '5 inch'}</strong>
                                </div>
                                <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '0.2rem' }}>
                                  {ord.purpose || ord.notes || 'Custom build requirements'}
                                </div>
                              </div>
                              <div>
                                <div className="admin-order-section-lbl">Estimated Price</div>
                                <div style={{ color: 'var(--neon)', fontWeight: 800, fontSize: '1rem' }}>
                                  ₹{(ord.estimatedPrice || ord.price || 14999).toLocaleString('en-IN')}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ── TAB: HOME PAGE PRODUCTS ────────────────────── */}
            {(mode === 'main' || mode === 'products') && activeTab === 'home_products' && (
              <div className="admin-panel-card fade-in">
                <div className="admin-card-header-bar">
                  <div>
                    <h2 style={{ fontFamily: 'var(--font-head)', fontSize: '1.4rem', color: '#fff', margin: 0 }}>
                      Home Page Products & Deals
                    </h2>
                    <p style={{ margin: '0.25rem 0 0', fontSize: '0.85rem', color: '#94a3b8' }}>
                      Manage products, action figures, drones, and collectibles displayed on the Home Page, with marquee banner controls and live customer ordering.
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <div style={{ position: 'relative', minWidth: '220px' }}>
                      <Search size={14} style={{ position: 'absolute', left: '10px', top: '10px', color: '#64748b' }} />
                      <input
                        type="text"
                        placeholder="Search Product ID, Name..."
                        value={homeSearch}
                        onChange={(e) => setHomeSearch(e.target.value)}
                        style={{
                          padding: '0.45rem 0.75rem 0.45rem 2rem',
                          background: 'rgba(255, 255, 255, 0.05)',
                          border: '1px solid rgba(255, 255, 255, 0.15)',
                          borderRadius: '6px',
                          color: '#fff',
                          fontSize: '0.8rem',
                          outline: 'none',
                          width: '100%'
                        }}
                      />
                    </div>

                    <div style={{ display: 'flex', background: '#1e293b', borderRadius: '8px', padding: '3px', flexWrap: 'wrap', gap: '2px' }}>
                      {['all', 'Gaming Collectibles', 'GTA 6 × P_Brothers', 'Anime & Manga', 'Curated Gift Sets', 'UAV Systems', 'Robotics Kits'].map((sub) => (
                        <button
                          key={sub}
                          type="button"
                          onClick={() => setHomeFilter(sub)}
                          style={{
                            background: homeFilter === sub ? 'var(--neon)' : 'transparent',
                            color: homeFilter === sub ? 'var(--navy)' : '#94a3b8',
                            border: 'none',
                            padding: '0.45rem 0.75rem',
                            borderRadius: '6px',
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            cursor: 'pointer'
                          }}
                        >
                          {sub === 'all' ? 'All' : sub.split(' ')[0]}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      className="admin-btn-action-primary"
                      onClick={() => handleOpenAddModal('home')}
                    >
                      <Plus size={16} /> Add Home Product
                    </button>
                  </div>
                </div>

                {/* Home Products Grid */}
                {(() => {
                  const filtered = homeProducts.filter((item) => {
                    if (homeFilter !== 'all' && item.category !== homeFilter) return false;
                    if (homeSearch.trim()) {
                      const q = homeSearch.toLowerCase();
                      const matchId = (item.productId || item.id || '').toLowerCase().includes(q);
                      const matchName = (item.name || '').toLowerCase().includes(q);
                      const matchCat = (item.category || '').toLowerCase().includes(q);
                      return matchId || matchName || matchCat;
                    }
                    return true;
                  });

                  if (filtered.length === 0) {
                    return (
                      <div className="admin-empty-state">
                        <Package size={40} style={{ opacity: 0.3, marginBottom: '0.75rem' }} />
                        <h4 style={{ margin: 0, color: '#fff' }}>No home products found</h4>
                        <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>
                          Add products to display on the Home Page storefront for customers to view and order.
                        </p>
                        <button
                          type="button"
                          className="admin-btn-action-primary"
                          style={{ marginTop: '1rem' }}
                          onClick={() => handleOpenAddModal('home')}
                        >
                          <Plus size={15} /> Add First Home Product
                        </button>
                      </div>
                    );
                  }

                  return (
                    <div className="admin-items-grid">
                      {filtered.map((item) => {
                        const imgs = Array.isArray(item.images) && item.images.length > 0 ? item.images : [item.image || '/images/valorant_action_figures_1791059182363.jpg'];
                        const stockCount = typeof item.quantity === 'number' ? item.quantity : (parseInt(String(item.quantity || 0), 10) || 0);

                        return (
                          <div key={item.id} className="admin-prod-card" style={{ opacity: item.hidden ? 0.72 : 1, borderColor: item.hidden ? 'rgba(245, 158, 11, 0.45)' : undefined }}>
                            <div style={{ position: 'relative', marginBottom: '0.75rem' }}>
                              <ImageSlider
                                images={imgs}
                                alt={item.name}
                                aspectRatio="16/9"
                                compact={true}
                                showThumbnails={false}
                              />

                              <span style={{ position: 'absolute', top: '8px', left: '8px', zIndex: 5, textTransform: 'uppercase', background: 'var(--neon)', color: 'var(--navy)', fontSize: '0.68rem', fontWeight: 900, padding: '2px 7px', borderRadius: '4px' }}>
                                {item.badge || 'HOT'}
                              </span>

                              {item.hidden && (
                                <span style={{ position: 'absolute', bottom: '8px', right: '8px', zIndex: 5, background: '#f59e0b', color: '#000', fontSize: '0.66rem', fontWeight: 900, padding: '2px 7px', borderRadius: '4px' }}>
                                  🙈 HIDDEN
                                </span>
                              )}

                              <span
                                style={{
                                  position: 'absolute',
                                  bottom: '8px',
                                  left: '8px',
                                  zIndex: 5,
                                  background: 'rgba(10, 15, 46, 0.88)',
                                  color: 'var(--neon)',
                                  fontSize: '0.68rem',
                                  fontFamily: 'monospace',
                                  fontWeight: 800,
                                  padding: '2px 7px',
                                  borderRadius: '4px',
                                  border: '1px solid rgba(0, 255, 204, 0.4)'
                                }}
                              >
                                ID: {item.productId || item.id}
                              </span>

                              <button
                                type="button"
                                onClick={() => {
                                  const updated = { ...item, showInMarquee: !item.showInMarquee };
                                  handleSaveHomeProductInline(updated);
                                }}
                                style={{
                                  position: 'absolute',
                                  top: '8px',
                                  right: '8px',
                                  zIndex: 5,
                                  background: item.showInMarquee !== false ? 'rgba(16, 185, 129, 0.9)' : 'rgba(100, 116, 139, 0.8)',
                                  color: '#fff',
                                  border: 'none',
                                  fontSize: '0.66rem',
                                  fontWeight: 800,
                                  padding: '2px 7px',
                                  borderRadius: '12px',
                                  cursor: 'pointer'
                                }}
                                title="Click to toggle display in top marquee ticker"
                              >
                                {item.showInMarquee !== false ? '⚡ Ticker: ON' : 'Ticker: OFF'}
                              </button>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                                <span style={{ fontSize: '0.72rem', color: 'var(--neon)', textTransform: 'uppercase', fontWeight: 800 }}>
                                  {item.category || 'Featured'}
                                </span>
                                <span style={{ fontSize: '0.72rem', color: stockCount > 0 ? '#10b981' : '#ef4444', fontWeight: 700 }}>
                                  {stockCount > 0 ? `${stockCount} in stock` : 'Out of Stock'}
                                </span>
                              </div>

                              <h4 style={{ margin: '0 0 0.45rem', fontSize: '0.98rem', color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={item.name}>
                                {item.name}
                              </h4>

                              <p style={{ margin: '0 0 0.75rem', fontSize: '0.8rem', color: '#94a3b8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={item.desc}>
                                {item.desc || 'Featured product on homepage.'}
                              </p>

                              {/* MakerWorld STL Button for Admin */}
                              {item.makerWorldUrl && (
                                <a
                                  href={item.makerWorldUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '4px',
                                    padding: '0.35rem',
                                    backgroundColor: 'rgba(16, 185, 129, 0.15)',
                                    border: '1px solid #10b981',
                                    color: '#34d399',
                                    borderRadius: '6px',
                                    fontSize: '0.72rem',
                                    fontWeight: 700,
                                    textDecoration: 'none',
                                    marginBottom: '0.55rem'
                                  }}
                                  title="Admin Only: Download .STL file from MakerWorld"
                                >
                                  <ExternalLink size={12} /> 🌐 MakerWorld STL (Admin Only)
                                </a>
                              )}

                              {/* Edit details & photos buttons */}
                              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.45rem', marginBottom: '0.75rem' }}>
                                <button
                                  type="button"
                                  className="btn btn-outline"
                                  style={{ padding: '0.4rem', fontSize: '0.78rem', borderColor: 'rgba(255,255,255,0.2)', color: '#cbd5e1', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                                  onClick={() => handleOpenEditProduct(item, 'home')}
                                >
                                  <Edit3 size={13} /> Edit Details
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-outline"
                                  style={{ padding: '0.4rem', fontSize: '0.78rem', borderColor: 'rgba(255,255,255,0.2)', color: '#cbd5e1', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                                  onClick={() => handleOpenPhotoManager(item, 'home')}
                                >
                                  <ImageIcon size={13} /> Photos ({imgs.length})
                                </button>
                              </div>

                              {/* Inline editable price, old price, quantity */}
                              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.45rem', marginBottom: '0.75rem' }}>
                                <div className="admin-input-group">
                                  <label style={{ fontSize: '0.7rem' }}>Price (₹)</label>
                                  <input
                                    type="number"
                                    className="admin-input-field"
                                    value={item.price}
                                    onChange={(e) => {
                                      const val = parseInt(e.target.value, 10) || 0;
                                      setHomeProducts((prev) => prev.map((i) => (i.id === item.id ? { ...i, price: val } : i)));
                                    }}
                                  />
                                </div>
                                <div className="admin-input-group">
                                  <label style={{ fontSize: '0.7rem' }}>Old Price (₹)</label>
                                  <input
                                    type="number"
                                    className="admin-input-field"
                                    value={item.oldPrice || ''}
                                    onChange={(e) => {
                                      const val = e.target.value === '' ? 0 : parseInt(e.target.value, 10) || 0;
                                      setHomeProducts((prev) => prev.map((i) => (i.id === item.id ? { ...i, oldPrice: val } : i)));
                                    }}
                                  />
                                </div>
                                <div className="admin-input-group">
                                  <label style={{ fontSize: '0.7rem' }}>Stock Units</label>
                                  <input
                                    type="number"
                                    className="admin-input-field"
                                    value={item.quantity}
                                    onChange={(e) => {
                                      const val = parseInt(e.target.value, 10) || 0;
                                      setHomeProducts((prev) => prev.map((i) => (i.id === item.id ? { ...i, quantity: val } : i)));
                                    }}
                                  />
                                </div>
                              </div>

                              <div className="admin-card-actions-row">
                                <button
                                  type="button"
                                  className="btn btn-primary"
                                  style={{ flex: 1, padding: '0.45rem', fontSize: '0.78rem' }}
                                  onClick={() => handleSaveHomeProductInline(item)}
                                  disabled={actionLoading}
                                >
                                  <Save size={13} style={{ marginRight: '4px' }} /> Save
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-outline"
                                  style={{
                                    padding: '0.45rem 0.65rem',
                                    borderColor: item.hidden ? '#10b981' : '#f59e0b',
                                    color: item.hidden ? '#10b981' : '#f59e0b',
                                    fontSize: '0.75rem',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '3px'
                                  }}
                                  onClick={() => handleToggleHideProduct(item, 'home')}
                                  disabled={actionLoading}
                                  title={item.hidden ? 'Show on Home Page' : 'Hide from Home Page'}
                                >
                                  {item.hidden ? <Eye size={13} /> : <EyeOff size={13} />}
                                  {item.hidden ? 'Show' : 'Hide'}
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-outline"
                                  style={{ padding: '0.45rem 0.65rem', borderColor: 'rgba(239, 68, 68, 0.4)', color: '#ef4444' }}
                                  onClick={() => handleDeleteHomeProduct(item.id)}
                                  title="Remove from Home Page"
                                  disabled={actionLoading}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            )}

            {/* ── TAB 5b: CUSTOM UAV QUOTES & CUSTOM 3D PRINT (.STL) QUERIES ── */}
            {activeTab === 'uav_custom' && (mode === 'orders' || mode === 'main') && (
              <div className="admin-panel-card fade-in">
                <div className="admin-card-header-bar">
                  <div>
                    <h2 style={{ fontFamily: 'var(--font-head)', fontSize: '1.4rem', color: '#fff', margin: 0 }}>
                      Custom 3D Print (.STL) &amp; Custom UAV Quotes
                    </h2>
                    <p style={{ margin: '0.25rem 0 0', fontSize: '0.85rem', color: '#94a3b8' }}>
                      Customer .STL file uploads for call consultation, custom payload specs, and direct client contact details.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="admin-btn-action-primary"
                    onClick={loadAllData}
                  >
                    <RefreshCw size={15} /> Refresh Quotes
                  </button>
                </div>

                {/* Custom 3D Print (.STL) Queries Section */}
                {custom3DPrints.length > 0 && (
                  <div style={{ marginBottom: '2rem' }}>
                    <h3 style={{ fontSize: '1rem', color: '#00c8ff', fontWeight: 800, marginBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <FileCode size={17} /> Custom 3D Print (.STL) Call Queries ({custom3DPrints.length})
                    </h3>
                    <div className="admin-orders-list">
                      {custom3DPrints.map((q) => (
                        <div key={q.id} className="admin-order-box" style={{ borderColor: 'rgba(0, 200, 255, 0.35)' }}>
                          <div className="admin-order-header">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                              <span className="admin-order-id-badge" style={{ background: 'rgba(0,200,255,0.18)', color: '#00c8ff' }}>#{q.id}</span>
                              <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#cbd5e1' }}>
                                {q.orderDate} • {q.orderTime}
                              </span>
                            </div>
                            <select
                              className="admin-status-dropdown"
                              value={q.status || 'Pending Call'}
                              onChange={async (e) => {
                                await updateCustom3DPrintStatus(q.id, e.target.value);
                                setCustom3DPrints((prev) => prev.map((x) => (x.id === q.id ? { ...x, status: e.target.value } : x)));
                                showToast(`STL Query status updated to "${e.target.value}"`);
                              }}
                            >
                              <option value="Pending Call">📞 Pending Call</option>
                              <option value="Quoted on Call">💬 Quoted on Call</option>
                              <option value="Printing">🖨️ Printing</option>
                              <option value="Dispatched">🚚 Dispatched</option>
                              <option value="Completed">🟢 Completed</option>
                            </select>
                          </div>

                          <div className="admin-order-grid-details">
                            <div>
                              <div className="admin-order-section-lbl">Client Contact (Call Discussion)</div>
                              <div style={{ color: '#fff', fontWeight: 700 }}>{q.customerName}</div>
                              <a href={`tel:${q.customerPhone}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.85rem', color: '#10b981', fontWeight: 800, textDecoration: 'none', marginTop: '2px' }}>
                                <Phone size={13} /> {q.customerPhone} (Tap to Call)
                              </a>
                              {q.customerEmail && <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>{q.customerEmail}</div>}
                            </div>
                            <div>
                              <div className="admin-order-section-lbl">.STL Model &amp; Print Specs</div>
                              <div style={{ fontSize: '0.82rem', color: '#e2e8f0' }}>
                                <strong>Material:</strong> {q.material} • <strong>Infill:</strong> {q.infill} • <strong>Color:</strong> {q.color}
                              </div>
                              {q.notes && (
                                <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '4px' }}>
                                  <strong>Notes:</strong> {q.notes}
                                </div>
                              )}
                              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                                {q.stlFileData ? (
                                  <a
                                    href={q.stlFileData}
                                    download={q.stlFileName || 'model.stl'}
                                    style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 10px', borderRadius: '6px', background: '#10b981', color: '#fff', fontSize: '0.76rem', fontWeight: 800, textDecoration: 'none' }}
                                  >
                                    <Download size={13} /> Download {q.stlFileName || '.STL'} ({q.stlFileSize})
                                  </a>
                                ) : q.stlFileName ? (
                                  <span style={{ fontSize: '0.76rem', color: '#fbbf24', fontWeight: 700 }}>
                                    📎 File: {q.stlFileName} ({q.stlFileSize}) — Request on Call
                                  </span>
                                ) : null}
                                {q.stlLink && (
                                  <a
                                    href={q.stlLink}
                                    target="_blank"
                                    rel="noreferrer"
                                    style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 10px', borderRadius: '6px', background: 'rgba(0,200,255,0.18)', border: '1px solid #00c8ff', color: '#00c8ff', fontSize: '0.76rem', fontWeight: 800, textDecoration: 'none' }}
                                  >
                                    <ExternalLink size={13} /> Open STL Link
                                  </a>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  {uavCustomOrders.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '3.5rem 1rem', color: '#94a3b8' }}>
                      <Compass size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
                      <p>No custom UAV quotation requests submitted yet.</p>
                    </div>
                  ) : (
                    <div className="admin-orders-list">
                      {uavCustomOrders.map((ord) => (
                        <div key={ord.id} className="admin-order-box">
                          <div className="admin-order-header">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                              <span className="admin-order-id-badge">#{ord.id}</span>
                              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.78rem', background: 'rgba(255, 255, 255, 0.05)', padding: '3px 8px', borderRadius: '4px', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
                                <Calendar size={12} color="#38bdf8" />
                                <span style={{ color: '#fff', fontWeight: 600 }}>{displayOrderDate(ord)}</span>
                                <span style={{ color: '#64748b' }}>•</span>
                                <Clock size={12} color="#38bdf8" />
                                <span style={{ color: '#38bdf8', fontWeight: 600 }}>{displayOrderTime(ord) || '12:00 PM'}</span>
                              </div>
                            </div>
                            <select
                              className="admin-status-dropdown"
                              value={ord.status || 'Pending Review'}
                              onChange={async (e) => {
                                await updateUAVCustomOrderStatus(ord.id, e.target.value);
                                setUavCustomOrders((prev) =>
                                  prev.map((o) => (o.id === ord.id ? { ...o, status: e.target.value } : o))
                                );
                                showToast(`Status updated to "${e.target.value}"`);
                              }}
                            >
                              <option value="Pending Review">⏳ Pending Review</option>
                              <option value="In Assembly">⚙️ In Assembly / Sourcing</option>
                              <option value="Flight Tested">✈️ Flight Tested & Bench OK</option>
                              <option value="Dispatched">🚚 Dispatched</option>
                              <option value="Delivered">🟢 Delivered</option>
                            </select>
                          </div>

                          <div className="admin-order-grid-details">
                            <div>
                              <div className="admin-order-section-lbl">Client Contact</div>
                              <div style={{ color: '#fff', fontWeight: 700 }}>{ord.customerName || ord.name || 'Client'}</div>
                              <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{ord.customerEmail || ord.email}</div>
                              <div style={{ fontSize: '0.8rem', color: '#10b981' }}>{ord.customerPhone || ord.phone || '+91 9508106177'}</div>
                            </div>
                            <div>
                              <div className="admin-order-section-lbl">Specifications</div>
                              <div style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>
                                Type: <strong>{ord.droneType || 'Custom Drone'}</strong> | Frame: <strong>{ord.frameSize || '5 inch'}</strong>
                              </div>
                              <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '0.2rem' }}>
                                {ord.purpose || ord.notes || 'Custom build requirements'}
                              </div>
                            </div>
                            <div>
                              <div className="admin-order-section-lbl">Estimated Price</div>
                              <div style={{ color: 'var(--neon)', fontWeight: 800, fontSize: '1rem' }}>
                                ₹{(ord.estimatedPrice || ord.price || 14999).toLocaleString('en-IN')}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ── TAB 6: USERS (STRICTLY MAIN ADMIN ONLY) ───────── */}
            {activeTab === 'users' && mode === 'main' && (
              <div className="admin-panel-card fade-in">
                <div className="admin-card-header-bar">
                  <div>
                    <h2 style={{ fontFamily: 'var(--font-head)', fontSize: '1.4rem', color: '#fff', margin: 0 }}>
                      User Management & Customer Support
                    </h2>
                    <p style={{ margin: '0.25rem 0 0', fontSize: '0.85rem', color: '#94a3b8' }}>
                      Every user registered in <code>users</code> collection with their profile details, saved delivery addresses, order counts, and active carts.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="admin-btn-action-primary"
                    onClick={loadAllData}
                  >
                    <RefreshCw size={15} /> Refresh Users
                  </button>
                </div>

                <div className="admin-users-grid">
                  {usersList.map((usr) => (
                    <div key={usr.id} className="admin-user-card">
                      <div className="admin-user-avatar-row">
                        <div className="admin-user-initials">
                          {usr.name ? usr.name.slice(0, 2).toUpperCase() : 'ND'}
                        </div>
                        <div>
                          <div className="admin-user-name">{usr.name || 'Pilot User'}</div>
                          <div className="admin-user-email">{usr.email || 'No email registered'}</div>
                          <div style={{ fontSize: '0.7rem', color: '#64748b', wordBreak: 'break-all' }}>
                            UID: <code>{usr.id}</code>
                          </div>
                        </div>
                      </div>

                      {usr.phone && (
                        <div className="admin-user-contact-row">
                          <Phone size={14} color="#10b981" />
                          <span>{usr.phone}</span>
                        </div>
                      )}

                      {/* User Stats: Addresses, Orders, Cart */}
                      <div className="admin-user-stats-strip">
                        <div className="admin-user-mini-stat">
                          <div className="admin-user-stat-num">{usr.addressesCount}</div>
                          <div className="admin-user-stat-lbl">Addresses</div>
                        </div>
                        <div className="admin-user-mini-stat">
                          <div className="admin-user-stat-num">{usr.ordersCount}</div>
                          <div className="admin-user-stat-lbl">Orders</div>
                        </div>
                        <div className="admin-user-mini-stat">
                          <div className="admin-user-stat-num">{usr.cartCount}</div>
                          <div className="admin-user-stat-lbl">In Cart</div>
                        </div>
                      </div>

                      {/* Saved addresses snippet */}
                      {usr.addresses && usr.addresses.length > 0 && (
                        <div style={{ fontSize: '0.78rem', color: '#94a3b8', background: 'rgba(0,0,0,0.2)', padding: '0.5rem', borderRadius: '6px', marginBottom: '0.85rem' }}>
                          <MapPin size={12} color="var(--neon)" style={{ display: 'inline', marginRight: '4px' }} />
                          {usr.addresses[0].street}{usr.addresses[0].landmark ? `, Landmark: ${usr.addresses[0].landmark}` : ''}, {usr.addresses[0].city} ({usr.addresses[0].pincode})
                        </div>
                      )}

                      {/* Assist actions */}
                      <div className="admin-user-assist-btns">
                        <a
                          href={`https://wa.me/${(usr.phone || '919508106177').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hello ${usr.name || ''}, this is NaviDron Support regarding your orders and UAV configuration.`)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="admin-btn-assist admin-btn-wa"
                        >
                          <Phone size={13} /> Assist on WhatsApp
                        </a>

                        <a
                          href={`mailto:${usr.email || 'navidron.a@gmail.com'}?subject=NaviDron%20Customer%20Assistance`}
                          className="admin-btn-assist admin-btn-mail"
                        >
                          <Mail size={13} /> Email
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* ── MODAL: ADD NEW ITEM ───────────────────────────── */}
      {showAddModal && (
        <div className="admin-modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.85rem' }}>
              <h3 style={{ fontFamily: 'var(--font-head)', color: '#fff', margin: 0, fontSize: '1.25rem' }}>
                Add New {modalType === 'home' ? 'Home Page Product' : modalType === '3dstudio' ? '3D Studio Figure' : modalType === 'drone' ? 'Drone Part' : modalType === 'robotics' ? 'Robotics Kit' : 'Pre-Built UAV'}
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                style={{ background: 'transparent', border: 'none', color: '#94a3b8', fontSize: '1.2rem', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddNewSubmit} className="admin-modal-form-grid">
              <div className="full-span" style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '0.75rem' }}>
                <div>
                  <label className="form-field-label" style={{ color: '#cbd5e1' }}>Product ID / SKU</label>
                  <input
                    type="text"
                    className="profile-input"
                    style={{ fontFamily: 'monospace', fontWeight: 600, color: 'var(--neon)' }}
                    value={newItemForm.productId}
                    onChange={(e) => setNewItemForm({ ...newItemForm, productId: e.target.value })}
                    placeholder="e.g. ND-PROD-01 (Auto if empty)"
                  />
                </div>
                <div>
                  <label className="form-field-label" style={{ color: '#cbd5e1' }}>Item Name *</label>
                  <input
                    type="text"
                    className="profile-input"
                    value={newItemForm.name}
                    onChange={(e) => setNewItemForm({ ...newItemForm, name: e.target.value })}
                    placeholder="Enter full product name"
                    required
                  />
                </div>
              </div>

              {/* Category for Home Page Product */}
              {modalType === 'home' && (
                <div>
                  <label className="form-field-label" style={{ color: '#cbd5e1' }}>Category *</label>
                  <select
                    className="profile-input"
                    value={newItemForm.category}
                    onChange={(e) => setNewItemForm({ ...newItemForm, category: e.target.value })}
                  >
                    <option value="Gaming Collectibles">Gaming Collectibles</option>
                    <option value="GTA 6 × P_Brothers">GTA 6 × P_Brothers</option>
                    <option value="Anime & Manga">Anime & Manga</option>
                    <option value="Curated Gift Sets">Curated Gift Sets</option>
                    <option value="UAV Systems">UAV Systems</option>
                    <option value="Robotics Kits">Robotics Kits</option>
                    <option value="Streetwear Apparel">Streetwear Apparel</option>
                    <option value="Custom 3D Prints">Custom 3D Prints</option>
                  </select>
                </div>
              )}

              {/* Badge for Home Page Product */}
              {modalType === 'home' && (
                <div>
                  <label className="form-field-label" style={{ color: '#cbd5e1' }}>Sale Badge Tag *</label>
                  <select
                    className="profile-input"
                    value={newItemForm.brand}
                    onChange={(e) => setNewItemForm({ ...newItemForm, brand: e.target.value })}
                  >
                    <option value="SALE">SALE (Discount)</option>
                    <option value="HOT">HOT (Trending)</option>
                    <option value="NEW">NEW (Latest)</option>
                    <option value="BESTSELLER">BESTSELLER</option>
                    <option value="COMBO">COMBO (Bundle)</option>
                    <option value="FLAGSHIP">FLAGSHIP</option>
                  </select>
                </div>
              )}

              {/* Category for 3D Studio */}
              {modalType === '3dstudio' && (
                <div>
                  <label className="form-field-label" style={{ color: '#cbd5e1' }}>Category *</label>
                  <select
                    className="profile-input"
                    value={newItemForm.category}
                    onChange={(e) => setNewItemForm({ ...newItemForm, category: e.target.value })}
                  >
                    <option value="3D Model">3D Model</option>
                    <option value="3D Lithophane">3D Lithophane</option>
                    <option value="Game Characters">Game Characters</option>
                    <option value="Movie Characters">Movie Characters</option>
                    <option value="Anime Characters">Anime Characters</option>
                    <option value="Accessories">Accessories</option>
                    <option value="Others">Others</option>
                  </select>
                </div>
              )}

              {/* MakerWorld Link (Admin Only) */}
              <div>
                <label className="form-field-label" style={{ color: '#cbd5e1' }}>
                  MakerWorld .STL Link (Private - Admin Only)
                </label>
                <input
                  type="url"
                  className="profile-input"
                  placeholder="https://makerworld.com/en/models/..."
                  value={newItemForm.makerWorldUrl || ''}
                  onChange={(e) => setNewItemForm({ ...newItemForm, makerWorldUrl: e.target.value })}
                />
                <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
                  🔒 Hidden from customers. Used by admin to download .STL 3D print file directly from MakerWorld upon receiving orders.
                </span>
              </div>

              {/* Admin Size Chart Visibility & Dynamic Sizes Builder (Available for All Products) */}
              {modalType !== 'home' && (
                <div style={{ gridColumn: '1 / -1', background: 'rgba(0,200,255,0.06)', border: '1px solid rgba(0,200,255,0.22)', padding: '0.85rem', borderRadius: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: newItemForm.showSizeChart ? '0.75rem' : 0 }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#fff', fontSize: '0.84rem', fontWeight: 800, cursor: 'pointer', margin: 0 }}>
                      <input
                        type="checkbox"
                        checked={Boolean(newItemForm.showSizeChart)}
                        onChange={(e) => setNewItemForm((prev) => ({ ...prev, showSizeChart: e.target.checked }))}
                        style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                      />
                      <span>Enable Size Chart Selection for Customers</span>
                    </label>
                    {newItemForm.showSizeChart && (
                      <button
                        type="button"
                        onClick={() => setNewItemForm((prev) => ({
                          ...prev,
                          sizeOptions: [...(prev.sizeOptions || []), { size: '30cm', unit: 'cm', price: 1499, printTime: '12h 00m', dimension: '30 × 20 × 15 cm', weight: '500g' }]
                        }))}
                        style={{ padding: '3px 9px', borderRadius: '6px', border: '1px solid var(--neon)', background: 'rgba(0,200,255,0.14)', color: 'var(--neon)', fontSize: '0.74rem', fontWeight: 800, cursor: 'pointer' }}
                      >
                        + Add Size
                      </button>
                    )}
                  </div>

                  {newItemForm.showSizeChart && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {(newItemForm.sizeOptions || []).map((opt, sIdx) => (
                        <div key={sIdx} style={{ display: 'grid', gridTemplateColumns: 'minmax(70px, 1fr) 68px minmax(70px, 0.9fr) minmax(80px, 1fr) minmax(105px, 1.3fr) 32px', gap: '0.4rem', alignItems: 'center', background: 'rgba(15,23,42,0.7)', padding: '0.45rem', borderRadius: '8px' }}>
                          <input
                            type="text"
                            placeholder="Size (15cm)"
                            value={opt.size}
                            onChange={(e) => {
                              const next = [...newItemForm.sizeOptions];
                              next[sIdx] = { ...next[sIdx], size: e.target.value };
                              setNewItemForm((prev) => ({ ...prev, sizeOptions: next }));
                            }}
                            style={{ minWidth: 0, width: '100%', padding: '4px 6px', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.15)', background: '#0f172a', color: '#fff', fontSize: '0.75rem' }}
                          />
                          <select
                            value={opt.unit || 'cm'}
                            onChange={(e) => {
                              const u = e.target.value;
                              const next = [...newItemForm.sizeOptions];
                              const num = String(next[sIdx].size || '').replace(/[^0-9.]/g, '');
                              next[sIdx] = { ...next[sIdx], unit: u, size: num ? `${num}${u === 'inch' ? ' inch' : 'cm'}` : next[sIdx].size };
                              setNewItemForm((prev) => ({ ...prev, sizeOptions: next }));
                            }}
                            style={{ minWidth: 0, width: '100%', padding: '4px', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.15)', background: '#0f172a', color: '#fff', fontSize: '0.75rem' }}
                          >
                            <option value="cm">cm</option>
                            <option value="inch">inch</option>
                          </select>
                          <input
                            type="number"
                            placeholder="Price ₹"
                            value={opt.price}
                            onChange={(e) => {
                              const next = [...newItemForm.sizeOptions];
                              next[sIdx] = { ...next[sIdx], price: parseInt(e.target.value, 10) || 0 };
                              setNewItemForm((prev) => ({ ...prev, sizeOptions: next }));
                            }}
                            style={{ minWidth: 0, width: '100%', padding: '4px 6px', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.15)', background: '#0f172a', color: '#fff', fontSize: '0.75rem' }}
                          />
                          <input
                            type="text"
                            placeholder="Print Time"
                            value={opt.printTime}
                            onChange={(e) => {
                              const next = [...newItemForm.sizeOptions];
                              next[sIdx] = { ...next[sIdx], printTime: e.target.value };
                              setNewItemForm((prev) => ({ ...prev, sizeOptions: next }));
                            }}
                            style={{ minWidth: 0, width: '100%', padding: '4px 6px', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.15)', background: '#0f172a', color: '#fff', fontSize: '0.75rem' }}
                          />
                          <input
                            type="text"
                            placeholder="Dimensions"
                            value={opt.dimension || ''}
                            onChange={(e) => {
                              const next = [...newItemForm.sizeOptions];
                              next[sIdx] = { ...next[sIdx], dimension: e.target.value };
                              setNewItemForm((prev) => ({ ...prev, sizeOptions: next }));
                            }}
                            style={{ minWidth: 0, width: '100%', padding: '4px 6px', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.15)', background: '#0f172a', color: '#fff', fontSize: '0.75rem' }}
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const next = newItemForm.sizeOptions.filter((_, i) => i !== sIdx);
                              setNewItemForm((prev) => ({ ...prev, sizeOptions: next }));
                            }}
                            style={{ background: 'rgba(239,68,68,0.2)', border: 'none', color: '#f87171', borderRadius: '4px', padding: '4px 7px', cursor: 'pointer', fontSize: '0.75rem' }}
                            title="Remove size"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div style={{ marginTop: '0.65rem' }}>
                    <label className="form-field-label" style={{ color: '#cbd5e1', fontSize: '0.75rem' }}>Core Density / Infill (Default: 15% Strength)</label>
                    <input
                      type="text"
                      className="profile-input"
                      value={newItemForm.infill || '15% Strength'}
                      onChange={(e) => setNewItemForm((prev) => ({ ...prev, infill: e.target.value }))}
                      placeholder="e.g. 15% Strength or 100% Solid Optical Infill"
                    />
                  </div>
                </div>
              )}

              {/* Type for UAV */}
              {modalType === 'uav' && (
                <div>
                  <label className="form-field-label" style={{ color: '#cbd5e1' }}>Aircraft Type *</label>
                  <select
                    className="profile-input"
                    value={newItemForm.type}
                    onChange={(e) => setNewItemForm({ ...newItemForm, type: e.target.value })}
                  >
                    <option value="FPV Drone">FPV Drone</option>
                    <option value="RC Plane">RC Scale Airplane</option>
                    <option value="Agri Drone">Agricultural Drone</option>
                    <option value="Toy Drone">Toy / Micro Drone</option>
                  </select>
                </div>
              )}

              {/* Kit Type for Robotics */}
              {modalType === 'robotics' && (
                <div>
                  <label className="form-field-label" style={{ color: '#cbd5e1' }}>Kit Type *</label>
                  <select
                    className="profile-input"
                    value={newItemForm.kitType}
                    onChange={(e) => setNewItemForm({ ...newItemForm, kitType: e.target.value })}
                  >
                    <option value="Chassis & Base">Chassis & Base</option>
                    <option value="Microcontrollers & IoT">Microcontrollers (ESP32/Arduino)</option>
                    <option value="Motors & Wheels">Motors & Wheels</option>
                    <option value="Learning Kits">Complete Learning Kits</option>
                  </select>
                </div>
              )}

              {/* Drone / Printer / RC Category for Products */}
              {modalType === 'drone' && (
                <div>
                  <label className="form-field-label" style={{ color: '#cbd5e1' }}>Category *</label>
                  <select
                    className="profile-input"
                    value={newItemForm.category}
                    onChange={(e) => {
                      const val = e.target.value;
                      const tpl = SPEC_TEMPLATES[val];
                      setNewItemForm((prev) => ({
                        ...prev,
                        category: val,
                        specsText: tpl ? tpl.specsText : prev.specsText,
                        boxIncludesText: tpl ? tpl.boxIncludesText : prev.boxIncludesText
                      }));
                    }}
                  >
                    <option value="3D Printers">3D Printers (Creality / Bambu Lab)</option>
                    <option value="Drones">Drones &amp; Quadcopters</option>
                    <option value="RC Planes">RC Planes</option>
                    <option value="RC Cars">RC Cars</option>
                    <option value="Motors">Motors</option>
                    <option value="Electronics">Electronics (ESC/FC/DJI O3)</option>
                    <option value="Frames">Frames</option>
                    <option value="Propellers">Propellers</option>
                    <option value="Batteries">Batteries &amp; Power</option>
                    <option value="3D Parts">3D Printed Accessories</option>
                    <option value="Agricultural Parts">Agricultural Parts</option>
                    <option value="Others">Others</option>
                  </select>
                </div>
              )}

              {/* Specs & Box Contents in Add Modal for Drone/Printer/RC */}
              {modalType === 'drone' && SPEC_TEMPLATES[newItemForm.category] && (
                <div style={{ background: 'rgba(0,200,255,0.06)', border: '1px solid rgba(0,200,255,0.2)', padding: '0.75rem', borderRadius: '8px' }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--neon)', marginBottom: '0.5rem' }}>
                    ⚙️ {newItemForm.category} Technical Specifications (Auto-Template Loaded)
                  </div>
                  <textarea
                    rows={4}
                    className="profile-input"
                    style={{ fontFamily: 'monospace', fontSize: '0.78rem', marginBottom: '0.5rem' }}
                    value={newItemForm.specsText || ''}
                    onChange={(e) => setNewItemForm((prev) => ({ ...prev, specsText: e.target.value }))}
                    placeholder="Label: Value (one per line)"
                  />
                  <label className="form-field-label" style={{ color: '#cbd5e1', fontSize: '0.74rem' }}>What&apos;s In The Box (one item per line)</label>
                  <textarea
                    rows={3}
                    className="profile-input"
                    style={{ fontSize: '0.78rem' }}
                    value={newItemForm.boxIncludesText || ''}
                    onChange={(e) => setNewItemForm((prev) => ({ ...prev, boxIncludesText: e.target.value }))}
                    placeholder="1x Main Unit"
                  />
                </div>
              )}

              <div>
                <label className="form-field-label" style={{ color: '#cbd5e1' }}>Price (₹) *</label>
                <input
                  type="number"
                  className="profile-input"
                  value={newItemForm.price}
                  onChange={(e) => setNewItemForm({ ...newItemForm, price: e.target.value === '' ? '' : parseInt(e.target.value, 10) || 0 })}
                  placeholder=""
                  required
                />
              </div>

              <div>
                <label className="form-field-label" style={{ color: '#cbd5e1' }}>Stock Quantity *</label>
                <input
                  type="number"
                  className="profile-input"
                  value={newItemForm.quantity}
                  onChange={(e) => setNewItemForm({ ...newItemForm, quantity: e.target.value === '' ? '' : parseInt(e.target.value, 10) || 0 })}
                  placeholder=""
                  required
                />
              </div>

              {modalType === 'home' && (
                <div>
                  <label className="form-field-label" style={{ color: '#cbd5e1' }}>Old / Original Price (₹)</label>
                  <input
                    type="number"
                    className="profile-input"
                    value={newItemForm.oldPrice}
                    onChange={(e) => setNewItemForm({ ...newItemForm, oldPrice: e.target.value === '' ? '' : parseInt(e.target.value, 10) || 0 })}
                    placeholder="e.g. 1199 (optional)"
                  />
                </div>
              )}

              {modalType === 'home' && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginTop: '0.5rem' }}>
                  <input
                    type="checkbox"
                    id="addShowInMarqueeCheck"
                    checked={newItemForm.showInMarquee !== false}
                    onChange={(e) => setNewItemForm({ ...newItemForm, showInMarquee: e.target.checked })}
                    style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                  />
                  <label htmlFor="addShowInMarqueeCheck" style={{ color: '#cbd5e1', fontSize: '0.85rem', cursor: 'pointer', margin: 0 }}>
                    Show in Top Sale Marquee Ticker
                  </label>
                </div>
              )}

              <div className="full-span">
                <label className="form-field-label" style={{ color: '#cbd5e1' }}>Primary Image URL / Asset Path *</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input
                    type="text"
                    className="profile-input"
                    value={newItemForm.image}
                    onChange={(e) => setNewItemForm({ ...newItemForm, image: e.target.value })}
                    placeholder="e.g. /images/fpv_racing_drone.jpg or https://..."
                    required={newPhotosList.length === 0}
                  />
                  <button
                    type="button"
                    className="admin-btn-assist"
                    style={{ background: '#2563eb', color: '#fff', border: 'none', padding: '0.5rem 1rem', whiteSpace: 'nowrap', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }}
                    onClick={() => {
                      if (newItemForm.image.trim() && !newPhotosList.includes(newItemForm.image.trim())) {
                        setNewPhotosList([...newPhotosList, newItemForm.image.trim()]);
                      }
                    }}
                  >
                    + Add to Gallery
                  </button>
                </div>
              </div>

              {/* Multi-Photo Input for New Item */}
              <div className="full-span" style={{ background: 'rgba(255,255,255,0.03)', padding: '0.85rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)' }}>
                <label className="form-field-label" style={{ color: '#cbd5e1', marginBottom: '0.4rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <ImageIcon size={14} color="#38bdf8" /> Multiple Photos Gallery ({newPhotosList.length} photos)
                  </span>
                  <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>First photo is Cover / Primary</span>
                </label>
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.6rem' }}>
                  <input
                    type="text"
                    className="profile-input"
                    value={addPhotoInput}
                    onChange={(e) => setAddPhotoInput(e.target.value)}
                    placeholder="Paste additional image URL (e.g. /images/drone_flying_sunset.jpg)"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (addPhotoInput.trim()) {
                          setNewPhotosList([...newPhotosList, addPhotoInput.trim()]);
                          if (!newItemForm.image) setNewItemForm({ ...newItemForm, image: addPhotoInput.trim() });
                          setAddPhotoInput('');
                        }
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="admin-btn-assist"
                    style={{ background: '#10b981', color: '#fff', border: 'none', padding: '0.5rem 1.1rem', whiteSpace: 'nowrap', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }}
                    onClick={() => {
                      if (addPhotoInput.trim()) {
                        setNewPhotosList([...newPhotosList, addPhotoInput.trim()]);
                        if (!newItemForm.image) setNewItemForm({ ...newItemForm, image: addPhotoInput.trim() });
                        setAddPhotoInput('');
                      }
                    }}
                  >
                    Add Photo
                  </button>
                </div>

                {newPhotosList.length > 0 ? (
                  <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                    {newPhotosList.map((photo, idx) => (
                      <div key={idx} style={{ position: 'relative', width: '70px', height: '70px', borderRadius: '8px', overflow: 'hidden', border: idx === 0 ? '2px solid #38bdf8' : '1px solid rgba(255,255,255,0.15)', background: '#0f172a' }}>
                        <img src={photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { e.target.src = '/images/fpv_racing_drone.jpg'; }} />
                        {idx === 0 && (
                          <span style={{ position: 'absolute', top: 0, left: 0, background: '#0284c7', color: '#fff', fontSize: '9px', padding: '1px 4px', fontWeight: 700, borderRadius: '0 0 4px 0' }}>COVER</span>
                        )}
                        <button
                          type="button"
                          onClick={() => setNewPhotosList(newPhotosList.filter((_, i) => i !== idx))}
                          style={{ position: 'absolute', top: '3px', right: '3px', background: 'rgba(0,0,0,0.75)', color: '#fff', border: 'none', borderRadius: '50%', width: '18px', height: '18px', fontSize: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                          title="Remove photo"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ margin: 0, fontSize: '0.78rem', color: '#64748b' }}>
                    No extra photos added yet. Add multiple photos so customers can slide and view angles on the detail page.
                  </p>
                )}
              </div>

              <div className="full-span">
                <label className="form-field-label" style={{ color: '#cbd5e1' }}>Description</label>
                <textarea
                  rows={3}
                  className="profile-textarea"
                  value={newItemForm.desc}
                  onChange={(e) => setNewItemForm({ ...newItemForm, desc: e.target.value })}
                  placeholder=""
                />
              </div>

              <div className="full-span" style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                <button
                  type="button"
                  className="modal-btn-cancel"
                  onClick={() => setShowAddModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="modal-btn-save"
                  disabled={actionLoading}
                >
                  {actionLoading ? 'Saving...' : 'Add Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL: PHOTO GALLERY MANAGER ───────────────────────────── */}
      {photoModalOpen && editingPhotoTarget && (
        <div className="admin-modal-overlay" onClick={() => setPhotoModalOpen(false)}>
          <div className="admin-modal-card" style={{ maxWidth: '680px', width: '92%' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.85rem' }}>
              <div>
                <h3 style={{ fontFamily: 'var(--font-head)', color: '#fff', margin: 0, fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <ImageIcon size={18} color="#38bdf8" /> Manage Product Photos
                </h3>
                <p style={{ margin: '0.2rem 0 0', fontSize: '0.82rem', color: '#94a3b8' }}>
                  {editingPhotoTarget.item.name} &bull; <span style={{ color: '#38bdf8', textTransform: 'capitalize' }}>{editingPhotoTarget.type}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPhotoModalOpen(false)}
                style={{ background: 'transparent', border: 'none', color: '#94a3b8', fontSize: '1.3rem', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <div style={{ marginTop: '1.2rem', display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              {/* Live Preview Slider */}
              <div>
                <label className="form-field-label" style={{ color: '#cbd5e1', marginBottom: '0.4rem', display: 'block' }}>
                  Customer Live Slider Preview ({editingPhotoTarget.images.length} Photos)
                </label>
                <div style={{ borderRadius: '10px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.12)', background: '#0a0f2e' }}>
                  <ImageSlider
                    images={editingPhotoTarget.images}
                    alt={editingPhotoTarget.item.name}
                    height="200px"
                  />
                </div>
              </div>

              {/* Add New Photo Input */}
              <div style={{ background: 'rgba(255,255,255,0.03)', padding: '0.9rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)' }}>
                <label className="form-field-label" style={{ color: '#cbd5e1', marginBottom: '0.4rem', display: 'block' }}>
                  Add Another Photo to this Product
                </label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input
                    type="text"
                    className="profile-input"
                    value={editPhotoInput}
                    onChange={(e) => setEditPhotoInput(e.target.value)}
                    placeholder="Enter image URL or local path (e.g. /images/fpv_racing_drone.jpg)"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddPhotoToTarget();
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleAddPhotoToTarget}
                    className="admin-btn-action-primary"
                    style={{ whiteSpace: 'nowrap', padding: '0.55rem 1.1rem' }}
                  >
                    + Add Photo
                  </button>
                </div>

                {/* Quick suggestions */}
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.6rem' }}>
                  <span style={{ fontSize: '0.72rem', color: '#64748b', alignSelf: 'center' }}>Presets:</span>
                  {[
                    '/images/fpv_racing_drone.jpg',
                    '/images/hero_drone_bg.jpg',
                    '/images/drone_flying_sunset.jpg',
                    '/images/drone_farming_action.jpg'
                  ].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        if (!editingPhotoTarget.images.includes(preset)) {
                          setEditingPhotoTarget((prev) => ({
                            ...prev,
                            images: [...prev.images, preset]
                          }));
                        }
                      }}
                      style={{
                        background: 'rgba(255,255,255,0.06)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        color: '#94a3b8',
                        fontSize: '0.72rem',
                        padding: '0.2rem 0.5rem',
                        borderRadius: '4px',
                        cursor: 'pointer'
                      }}
                    >
                      + {preset.replace('/images/', '')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Photo Thumbnails List with Reorder / Delete */}
              <div>
                <label className="form-field-label" style={{ color: '#cbd5e1', marginBottom: '0.4rem', display: 'block' }}>
                  Current Photos in Gallery (Drag order or click to set Cover)
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '0.75rem' }}>
                  {editingPhotoTarget.images.map((photo, idx) => (
                    <div
                      key={idx}
                      style={{
                        position: 'relative',
                        borderRadius: '8px',
                        overflow: 'hidden',
                        border: idx === 0 ? '2px solid #0284c7' : '1px solid rgba(255,255,255,0.12)',
                        background: '#090d24',
                        display: 'flex',
                        flexDirection: 'column'
                      }}
                    >
                      <div style={{ height: '90px', width: '100%', position: 'relative' }}>
                        <img
                          src={photo}
                          alt=""
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={(e) => { e.target.src = '/images/fpv_racing_drone.jpg'; }}
                        />
                        {idx === 0 && (
                          <span style={{ position: 'absolute', top: '4px', left: '4px', background: '#0284c7', color: '#fff', fontSize: '9px', padding: '2px 5px', fontWeight: 700, borderRadius: '4px', boxShadow: '0 2px 4px rgba(0,0,0,0.4)' }}>
                            PRIMARY COVER
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemovePhotoFromTarget(idx)}
                          style={{
                            position: 'absolute',
                            top: '4px',
                            right: '4px',
                            background: 'rgba(239,68,68,0.85)',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '50%',
                            width: '20px',
                            height: '20px',
                            fontSize: '11px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer'
                          }}
                          title="Remove photo"
                        >
                          ✕
                        </button>
                      </div>

                      <div style={{ padding: '0.4rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#060a1f' }}>
                        <span style={{ fontSize: '0.7rem', color: '#64748b' }}>#{idx + 1}</span>
                        {idx !== 0 && (
                          <button
                            type="button"
                            onClick={() => handleSetPrimaryPhoto(idx)}
                            style={{
                              background: 'transparent',
                              border: '1px solid #38bdf8',
                              color: '#38bdf8',
                              borderRadius: '4px',
                              padding: '2px 6px',
                              fontSize: '0.68rem',
                              cursor: 'pointer'
                            }}
                          >
                            Set Cover
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions Footer */}
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '1rem', marginTop: '0.5rem' }}>
                <button
                  type="button"
                  className="modal-btn-cancel"
                  onClick={() => setPhotoModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="modal-btn-save"
                  onClick={handleSavePhotoUpdates}
                  disabled={actionLoading}
                  style={{ background: '#0284c7', color: '#fff', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                >
                  <Save size={14} />
                  {actionLoading ? 'Saving Changes...' : `Save Photos (${editingPhotoTarget.images.length})`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: EDIT PRODUCT DETAILS & DESCRIPTION ────────── */}
      {editProductModalOpen && editingProductTarget && (
        <div className="admin-modal-overlay" onClick={() => setEditProductModalOpen(false)}>
          <div
            className="admin-modal-card"
            style={{ maxWidth: '780px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <Edit3 size={20} className="neon-text" />
                <div>
                  <h3 style={{ margin: 0, color: '#fff', fontSize: '1.2rem' }}>
                    Edit Product Details & Description
                  </h3>
                  <p style={{ margin: '0.15rem 0 0', fontSize: '0.78rem', color: '#94a3b8' }}>
                    Updating: <strong style={{ color: '#fff' }}>{editingProductTarget.item?.name}</strong>
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setEditProductModalOpen(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveProductDetails} className="admin-modal-body" noValidate>
              {editProductError && (
                <div style={{ marginBottom: '0.85rem', padding: '0.65rem 0.85rem', borderRadius: '8px', background: 'rgba(239,68,68,0.14)', border: '1px solid rgba(239,68,68,0.5)', color: '#fca5a5', fontSize: '0.82rem', fontWeight: 700 }}>
                  ❌ {editProductError}
                </div>
              )}
              {/* Product ID & Product Name */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '0.75rem', marginBottom: '0.9rem' }}>
                <div className="admin-input-group">
                  <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span>Product ID / SKU *</span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--neon)', fontWeight: 700 }}>Custom / Editable</span>
                  </label>
                  <input
                    type="text"
                    required
                    className="admin-input-field"
                    style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--neon)', letterSpacing: '0.5px' }}
                    value={editProductForm.productId}
                    onChange={(e) => setEditProductForm((prev) => ({ ...prev, productId: e.target.value }))}
                    placeholder="e.g. ND-PART-2207"
                  />
                </div>
                <div className="admin-input-group">
                  <label>Product Name *</label>
                  <input
                    type="text"
                    required
                    className="admin-input-field"
                    value={editProductForm.name}
                    onChange={(e) => setEditProductForm((prev) => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g. Gojo Satoru 3D Figure"
                  />
                </div>
              </div>

              {/* Category & Brand */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.9rem' }}>
                <div className="admin-input-group">
                  <label>Category / Type</label>
                  {editingProductTarget.type === '3dstudio' ? (
                    <select
                      className="admin-input-field"
                      value={editProductForm.category}
                      onChange={(e) => setEditProductForm((prev) => ({ ...prev, category: e.target.value }))}
                    >
                      <option value="3D Model">3D Model</option>
                      <option value="3D Lithophane">3D Lithophane</option>
                      <option value="Game Characters">Game Characters</option>
                      <option value="Movie Characters">Movie Characters</option>
                      <option value="Anime Characters">Anime Characters</option>
                      <option value="Accessories">Accessories</option>
                      <option value="Others">Others</option>
                    </select>
                  ) : editingProductTarget.type === 'drone' ? (
                    <select
                      className="admin-input-field"
                      value={editProductForm.category}
                      onChange={(e) => setEditProductForm((prev) => ({ ...prev, category: e.target.value }))}
                    >
                      <option value="3D Printers">3D Printers</option>
                      <option value="Drones">Drones</option>
                      <option value="RC Planes">RC Planes</option>
                      <option value="RC Cars">RC Cars</option>
                      <option value="Motors">Motors</option>
                      <option value="Electronics">Electronics</option>
                      <option value="Frames">Frames</option>
                      <option value="Propellers">Propellers</option>
                      <option value="Batteries">Batteries</option>
                      <option value="3D Parts">3D Printed Parts</option>
                      <option value="Agricultural Parts">Agricultural Parts</option>
                      <option value="Others">Others</option>
                    </select>
                  ) : (
                    <input
                      type="text"
                      className="admin-input-field"
                      value={editProductForm.category}
                      onChange={(e) => setEditProductForm((prev) => ({ ...prev, category: e.target.value }))}
                      placeholder="e.g. Motors, Electronics, Frames"
                    />
                  )}
                </div>
                <div className="admin-input-group">
                  <label>{editingProductTarget.type === 'home' ? 'Sale Badge Tag (e.g. SALE, HOT, NEW)' : 'Brand / Manufacturer'}</label>
                  <input
                    type="text"
                    className="admin-input-field"
                    value={editProductForm.brand}
                    onChange={(e) => setEditProductForm((prev) => ({ ...prev, brand: e.target.value }))}
                    placeholder={editingProductTarget.type === 'home' ? 'e.g. SALE, HOT, NEW, BESTSELLER' : 'e.g. NexFly Studio, T-Motor'}
                  />
                </div>
              </div>

              {/* MakerWorld Link (Admin Only) */}
              <div className="admin-input-group" style={{ marginBottom: '0.9rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span>MakerWorld .STL Link (Private - Admin Only)</span>
                  {editProductForm.makerWorldUrl && (
                    <a
                      href={editProductForm.makerWorldUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: '#38bdf8', fontSize: '0.72rem', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '3px' }}
                    >
                      <ExternalLink size={11} /> Open STL Link
                    </a>
                  )}
                </label>
                <input
                  type="url"
                  className="admin-input-field"
                  placeholder="https://makerworld.com/en/models/..."
                  value={editProductForm.makerWorldUrl || ''}
                  onChange={(e) => setEditProductForm((prev) => ({ ...prev, makerWorldUrl: e.target.value }))}
                />
                <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
                  🔒 Hidden from customers. Used by admin to download .STL 3D print file directly from MakerWorld upon receiving orders.
                </span>
              </div>

              {/* Price & Quantity */}
              {editingProductTarget.type === 'home' ? (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem', marginBottom: '0.9rem' }}>
                  <div className="admin-input-group">
                    <label>Price (₹) *</label>
                    <input
                      type="number"
                      required
                      className="admin-input-field"
                      value={editProductForm.price}
                      onChange={(e) => setEditProductForm((prev) => ({ ...prev, price: e.target.value }))}
                    />
                  </div>
                  <div className="admin-input-group">
                    <label>Old Price (₹)</label>
                    <input
                      type="number"
                      className="admin-input-field"
                      value={editProductForm.oldPrice}
                      onChange={(e) => setEditProductForm((prev) => ({ ...prev, oldPrice: e.target.value }))}
                      placeholder="e.g. 1199"
                    />
                  </div>
                  <div className="admin-input-group">
                    <label>Stock / In-Stock Units *</label>
                    <input
                      type="number"
                      required
                      className="admin-input-field"
                      value={editProductForm.quantity}
                      onChange={(e) => setEditProductForm((prev) => ({ ...prev, quantity: e.target.value }))}
                    />
                  </div>
                </div>
              ) : (
                <div style={{ background: 'rgba(0, 200, 255, 0.05)', border: '1.5px solid rgba(0, 200, 255, 0.25)', borderRadius: '10px', padding: '0.85rem', marginBottom: '0.9rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.65rem' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#fff', fontSize: '0.84rem', fontWeight: 800, cursor: 'pointer', margin: 0 }}>
                      <input
                        type="checkbox"
                        checked={Boolean(editProductForm.showSizeChart)}
                        onChange={(e) => setEditProductForm((prev) => ({ ...prev, showSizeChart: e.target.checked }))}
                        style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                      />
                      <span>Enable Size Chart Selection for Customers</span>
                    </label>
                    {editProductForm.showSizeChart && (
                      <button
                        type="button"
                        onClick={() => setEditProductForm((prev) => ({
                          ...prev,
                          sizeOptions: [...(prev.sizeOptions || []), { size: '30cm', unit: 'cm', price: 1499, printTime: '12h 00m', dimension: '30 × 20 × 15 cm', weight: '500g' }]
                        }))}
                        style={{ padding: '3px 9px', borderRadius: '6px', border: '1px solid var(--neon)', background: 'rgba(0,200,255,0.14)', color: 'var(--neon)', fontSize: '0.74rem', fontWeight: 800, cursor: 'pointer' }}
                      >
                        + Add Size
                      </button>
                    )}
                  </div>

                  {editProductForm.showSizeChart ? (
                    <div style={{ marginBottom: '0.75rem' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(70px, 1fr) 68px minmax(70px, 0.9fr) minmax(80px, 1fr) minmax(105px, 1.3fr) 32px', gap: '0.4rem', fontSize: '0.68rem', color: '#94a3b8', fontWeight: 700, marginBottom: '4px', padding: '0 4px' }}>
                        <span>Size</span>
                        <span>Unit</span>
                        <span>Price (₹)</span>
                        <span>Print Time</span>
                        <span>Dimensions</span>
                        <span></span>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                        {(editProductForm.sizeOptions || []).map((opt, sIdx) => (
                          <div key={sIdx} style={{ display: 'grid', gridTemplateColumns: 'minmax(70px, 1fr) 68px minmax(70px, 0.9fr) minmax(80px, 1fr) minmax(105px, 1.3fr) 32px', gap: '0.4rem', alignItems: 'center', background: 'rgba(15,23,42,0.7)', padding: '0.4rem', borderRadius: '8px' }}>
                            <input
                              type="text"
                              className="admin-input-field"
                              style={{ padding: '4px 6px', fontSize: '0.78rem' }}
                              value={opt.size}
                              onChange={(e) => {
                                const next = [...editProductForm.sizeOptions];
                                next[sIdx] = { ...next[sIdx], size: e.target.value };
                                setEditProductForm((prev) => ({ ...prev, sizeOptions: next }));
                              }}
                              placeholder="15cm"
                            />
                            <select
                              className="admin-input-field"
                              style={{ padding: '4px', fontSize: '0.78rem' }}
                              value={opt.unit || 'cm'}
                              onChange={(e) => {
                                const u = e.target.value;
                                const next = [...editProductForm.sizeOptions];
                                const num = String(next[sIdx].size || '').replace(/[^0-9.]/g, '');
                                next[sIdx] = { ...next[sIdx], unit: u, size: num ? `${num}${u === 'inch' ? ' inch' : 'cm'}` : next[sIdx].size };
                                setEditProductForm((prev) => ({ ...prev, sizeOptions: next }));
                              }}
                            >
                              <option value="cm">cm</option>
                              <option value="inch">inch</option>
                            </select>
                            <input
                              type="number"
                              className="admin-input-field"
                              style={{ padding: '4px 6px', fontSize: '0.78rem' }}
                              value={opt.price}
                              onChange={(e) => {
                                const next = [...editProductForm.sizeOptions];
                                next[sIdx] = { ...next[sIdx], price: parseInt(e.target.value, 10) || 0 };
                                setEditProductForm((prev) => ({ ...prev, sizeOptions: next }));
                              }}
                            />
                            <input
                              type="text"
                              className="admin-input-field"
                              style={{ padding: '4px 6px', fontSize: '0.78rem' }}
                              value={opt.printTime}
                              onChange={(e) => {
                                const next = [...editProductForm.sizeOptions];
                                next[sIdx] = { ...next[sIdx], printTime: e.target.value };
                                setEditProductForm((prev) => ({ ...prev, sizeOptions: next }));
                              }}
                              placeholder="6h 30m"
                            />
                            <input
                              type="text"
                              className="admin-input-field"
                              style={{ padding: '4px 6px', fontSize: '0.78rem' }}
                              value={opt.dimension || ''}
                              onChange={(e) => {
                                const next = [...editProductForm.sizeOptions];
                                next[sIdx] = { ...next[sIdx], dimension: e.target.value };
                                setEditProductForm((prev) => ({ ...prev, sizeOptions: next }));
                              }}
                              placeholder="20×13×10 cm"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const next = editProductForm.sizeOptions.filter((_, i) => i !== sIdx);
                                setEditProductForm((prev) => ({ ...prev, sizeOptions: next }));
                              }}
                              style={{ background: 'rgba(239,68,68,0.2)', border: 'none', color: '#f87171', borderRadius: '4px', padding: '5px 8px', cursor: 'pointer', fontSize: '0.75rem' }}
                              title="Remove size"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="admin-input-group" style={{ marginBottom: '0.65rem' }}>
                      <label style={{ fontSize: '0.75rem' }}>Fixed Product Price (₹) *</label>
                      <input
                        type="number"
                        required
                        className="admin-input-field"
                        value={editProductForm.price}
                        onChange={(e) => setEditProductForm((prev) => ({ ...prev, price: e.target.value }))}
                      />
                    </div>
                  )}

                  <div className="admin-input-group">
                    <label style={{ fontSize: '0.75rem' }}>Stock / In-Stock Units *</label>
                    <input
                      type="number"
                      required
                      className="admin-input-field"
                      value={editProductForm.quantity}
                      onChange={(e) => setEditProductForm((prev) => ({ ...prev, quantity: e.target.value }))}
                    />
                  </div>
                </div>
              )}

              {editingProductTarget.type === 'home' && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.9rem' }}>
                  <input
                    type="checkbox"
                    id="editShowInMarqueeCheck"
                    checked={editProductForm.showInMarquee !== false}
                    onChange={(e) => setEditProductForm((prev) => ({ ...prev, showInMarquee: e.target.checked }))}
                    style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                  />
                  <label htmlFor="editShowInMarqueeCheck" style={{ color: '#cbd5e1', fontSize: '0.85rem', cursor: 'pointer', margin: 0 }}>
                    Show in Top Sale Marquee Ticker
                  </label>
                </div>
              )}

              {/* Description */}
              <div className="admin-input-group" style={{ marginBottom: '0.9rem' }}>
                <label>Comprehensive Product Description</label>
                <textarea
                  rows={4}
                  className="admin-input-field"
                  style={{ resize: 'vertical', lineHeight: 1.5 }}
                  value={editProductForm.desc}
                  onChange={(e) => setEditProductForm((prev) => ({ ...prev, desc: e.target.value }))}
                  placeholder="Provide rich details about material quality, craftsmanship, technical specifications, and compatibility..."
                />
              </div>

              {/* Dynamic Specs & Box Contents for Drone Parts, 3D Printers & Robotics Kits */}
              {(editingProductTarget.type === 'drone' || editingProductTarget.type === 'robotics') && (
                <div style={{ background: 'rgba(0,200,255,0.06)', border: '1px solid rgba(0,200,255,0.2)', padding: '0.85rem', borderRadius: '8px', marginBottom: '0.9rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.65rem' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--neon)' }}>
                      ⚙️ Technical Specifications & Box Contents
                    </span>
                    {SPEC_TEMPLATES[editProductForm.category] && (
                      <button
                        type="button"
                        onClick={() => {
                          const tpl = SPEC_TEMPLATES[editProductForm.category];
                          setEditProductForm((prev) => ({
                            ...prev,
                            specsText: tpl.specsText,
                            boxIncludesText: tpl.boxIncludesText
                          }));
                        }}
                        style={{ padding: '3px 9px', borderRadius: '6px', border: '1px solid var(--neon)', background: 'rgba(0,200,255,0.12)', color: 'var(--neon)', fontSize: '0.72rem', fontWeight: 800, cursor: 'pointer' }}
                      >
                        ✨ Load {editProductForm.category} Spec Template
                      </button>
                    )}
                  </div>
                  <div className="admin-input-group" style={{ marginBottom: '0.75rem' }}>
                    <label style={{ fontSize: '0.75rem' }}>Technical Specifications (Format: &quot;Label: Value&quot; — one per line)</label>
                    <textarea
                      rows={4}
                      className="admin-input-field"
                      style={{ resize: 'vertical', lineHeight: 1.45, fontFamily: 'monospace', fontSize: '0.8rem' }}
                      value={editProductForm.specsText}
                      onChange={(e) => setEditProductForm((prev) => ({ ...prev, specsText: e.target.value }))}
                      placeholder={"Build Volume: 256 × 256 × 256 mm\nMax Print Speed: 500 mm/s"}
                    />
                  </div>
                  <div className="admin-input-group">
                    <label style={{ fontSize: '0.75rem' }}>What&apos;s In The Box (one item per line)</label>
                    <textarea
                      rows={3}
                      className="admin-input-field"
                      style={{ resize: 'vertical', lineHeight: 1.45, fontSize: '0.8rem' }}
                      value={editProductForm.boxIncludesText}
                      onChange={(e) => setEditProductForm((prev) => ({ ...prev, boxIncludesText: e.target.value }))}
                      placeholder={"1x 3D Printer Frame\n1x PEI Build Plate"}
                    />
                  </div>
                </div>
              )}

              {/* Dynamic Specifics for 3D Studio Items */}
              {editingProductTarget.type === '3dstudio' && (
                <div style={{ background: 'rgba(255,0,170,0.06)', border: '1px solid rgba(255,0,170,0.2)', padding: '0.85rem', borderRadius: '8px', marginBottom: '0.9rem' }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#ff00aa', marginBottom: '0.65rem' }}>
                    🖨️ FDM 3D Printing & Filament Specs
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.65rem', marginBottom: '0.65rem' }}>
                    <div className="admin-input-group">
                      <label style={{ fontSize: '0.75rem' }}>Core Infill / Density (Editable — Default: 15% Strength)</label>
                      <input
                        type="text"
                        className="admin-input-field"
                        value={editProductForm.infill || '15% Strength'}
                        onChange={(e) => setEditProductForm((prev) => ({ ...prev, infill: e.target.value }))}
                        placeholder="e.g. 15% Strength, 20% Strength, 100% Solid Optical Infill"
                      />
                    </div>
                  </div>
                  <div className="admin-input-group">
                    <label style={{ fontSize: '0.75rem' }}>Filament Materials (FDM)</label>
                    <input
                      type="text"
                      className="admin-input-field"
                      value={editProductForm.material}
                      onChange={(e) => setEditProductForm((prev) => ({ ...prev, material: e.target.value }))}
                      placeholder="e.g. FDM Precision Tough PLA"
                    />
                  </div>
                </div>
              )}

              {/* Dynamic Specifics for UAVs */}
              {editingProductTarget.type === 'uav' && (
                <div style={{ background: 'rgba(0,200,255,0.06)', border: '1px solid rgba(0,200,255,0.2)', padding: '0.85rem', borderRadius: '8px', marginBottom: '0.9rem' }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--neon)', marginBottom: '0.65rem' }}>
                    ✈️ UAV Flight Performance Specifications
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                    <div className="admin-input-group">
                      <label style={{ fontSize: '0.75rem' }}>Flight Time</label>
                      <input
                        type="text"
                        className="admin-input-field"
                        value={editProductForm.flightTime}
                        onChange={(e) => setEditProductForm((prev) => ({ ...prev, flightTime: e.target.value }))}
                        placeholder="e.g. 18 mins"
                      />
                    </div>
                    <div className="admin-input-group">
                      <label style={{ fontSize: '0.75rem' }}>Radio / Video Range</label>
                      <input
                        type="text"
                        className="admin-input-field"
                        value={editProductForm.range}
                        onChange={(e) => setEditProductForm((prev) => ({ ...prev, range: e.target.value }))}
                        placeholder="e.g. 3.5 km"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '0.85rem' }}>
                <button
                  type="button"
                  className="modal-btn-cancel"
                  onClick={() => setEditProductModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="modal-btn-save"
                  disabled={actionLoading}
                  style={{ background: 'var(--neon)', color: 'var(--navy)', display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700 }}
                >
                  <Save size={14} />
                  {actionLoading ? 'Saving...' : 'Save Product Updates'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── LIGHTBOX: CUSTOMER UPLOADED PHOTO & PACKAGING PICS ────────── */}
      {enlargedOrderPhoto && (
        <div
          className="admin-modal-overlay"
          style={{ zIndex: 99999, background: 'rgba(3, 7, 24, 0.95)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onClick={() => setEnlargedOrderPhoto(null)}
        >
          <div
            style={{
              position: 'relative',
              maxWidth: '90vw',
              maxHeight: '90vh',
              background: '#0a0f2e',
              border: '1.5px solid var(--neon)',
              borderRadius: '14px',
              padding: '1.25rem',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              boxShadow: '0 20px 60px rgba(0,0,0,0.8)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <div>
                <h4 style={{ margin: 0, color: '#fff', fontSize: '1.05rem', fontWeight: 800 }}>
                  {enlargedOrderPhoto.title || 'Order Image'}
                </h4>
                <div
                  style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '2px' }}
                  dangerouslySetInnerHTML={{ __html: enlargedOrderPhoto.subtitle || '' }}
                />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <a
                  href={enlargedOrderPhoto.url}
                  download="order_attachment.png"
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary"
                  style={{ padding: '0.4rem 0.75rem', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  <Download size={14} /> Download
                </a>
                <button
                  type="button"
                  onClick={() => setEnlargedOrderPhoto(null)}
                  style={{
                    background: 'rgba(255,255,255,0.1)',
                    border: 'none',
                    color: '#fff',
                    borderRadius: '50%',
                    width: '32px',
                    height: '32px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    fontSize: '1rem'
                  }}
                >
                  ✕
                </button>
              </div>
            </div>

            <div style={{ maxWidth: '85vw', maxHeight: '72vh', overflow: 'hidden', display: 'flex', justifyContent: 'center', borderRadius: '8px', background: '#000' }}>
              <img
                src={enlargedOrderPhoto.url}
                alt={enlargedOrderPhoto.title || 'Enlarged'}
                style={{ maxWidth: '100%', maxHeight: '72vh', objectFit: 'contain' }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

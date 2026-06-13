/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from "react";
import { 
  ShoppingCart, Plus, Minus, Info, MapPin, Phone, User, 
  CheckCircle2, Trash2, Lock, Activity, TrendingDown, Clock, 
  ArrowRight, Search, Sparkles, ExternalLink, Mail, LogOut
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// CONSTANTS (as defined in products.json / business requirements)
const DELIVERY_FREE_MIN = 500;
const DELIVERY_CHARGE = 40;

interface Product {
  id: string;
  name: string;
  eggs: number;
  price: number;
  mrp: number;
  image: string;
  type: "kadaknath" | "desi";
  desc: string;
  longDesc: string;
  healthBenefits: string[];
  nutrition: string[];
  benefits: string[];
  bestFor: string[];
  shelfLife: string;
  henType: string;
  rating: number;
}

// Inline constant from products.json to avoid sync load delays & provide instant offline UI
const PRODUCTS_CATALOG: Product[] = [
  {
    "id": "kadaknath-6",
    "name": "Kadaknath Black Pack",
    "eggs": 6,
    "price": 120,
    "mrp": 160,
    "image": "kadaknath.jpg",
    "type": "kadaknath",
    "desc": "Rare, nutrient-dense black eggs from native Kadaknath hens.",
    "longDesc": "Sourced from the legendary black-feathered Kadaknath chicken, these eggs are famous for their high protein, low cholesterol, and distinct rich taste. The hens are raised free-range at Shetty's Farm, feeding on natural forage.",
    "healthBenefits": [
      "Extremely rich in protein & amino acids",
      "Low in fat & cholesterol compared to regular eggs",
      "High in iron, vitamins B1, B2, B6, B12 and E"
    ],
    "nutrition": [
      "Energy: 140 kcal",
      "Protein: 14.5g (per 100g)",
      "Fat: 7.2g",
      "Iron: 2.1mg"
    ],
    "benefits": [
      "Boosts immunity",
      "Excellent dietary choice for diabetic patients",
      "Aids in recovering from chronic illnesses"
    ],
    "bestFor": [
      "Athletes & fitness trainers",
      "Immunity boosting diets",
      "Traditional gourmet curing recipes"
    ],
    "shelfLife": "21 days under refrigeration",
    "henType": "Native Kadaknath (Pure Black)",
    "rating": 4.9
  },
  {
    "id": "desi-6",
    "name": "Desi Golden — Starter",
    "eggs": 6,
    "price": 90,
    "mrp": 115,
    "image": "desi-eggs-6.jpg",
    "type": "desi",
    "desc": "Freshly gathered nutrient-rich daily country eggs, starter pack.",
    "longDesc": "Classic country-style eggs gathered fresh every morning at Shetty's Farm. Laid by freely roaming native desi hens, these eggs feature rich golden yolks and a thick white that holds up beautifully in any recipe.",
    "healthBenefits": [
      "Loaded with natural Omega-3 fatty acids",
      "Good source of fat-soluble vitamins A, D, and E",
      "Rich in choline for brain development"
    ],
    "nutrition": [
      "Energy: 143 kcal",
      "Protein: 12.6g (per 100g)",
      "Fat: 9.5g",
      "Calcium: 50mg"
    ],
    "benefits": [
      "Supports healthy eyesight",
      "Enhances cognitive health and memory",
      "Stronger bones & muscles"
    ],
    "bestFor": [
      "Half-fry & boiled breakfast eggs",
      "Baking rustic country cakes",
      "Daily family nutrition"
    ],
    "shelfLife": "25 days under refrigeration",
    "henType": "Free-Range Desi Country Hen",
    "rating": 4.8
  },
  {
    "id": "desi-12",
    "name": "Desi Golden — Dozen",
    "eggs": 12,
    "price": 175,
    "mrp": 230,
    "image": "desi-eggs-12.jpg",
    "type": "desi",
    "desc": "Perfect dozen of fresh golden-yolk native country eggs.",
    "longDesc": "Ensure your kitchen never runs out of native daily goodness. Generous golden country eggs loaded with high-quality protein and Omega-3, gathered fresh from Shetty's Farm pastures.",
    "healthBenefits": [
      "Premium source of highly bioavailable protein",
      "Natural lutein and zeaxanthin for eye health",
      "No added hormones or routine antibiotics"
    ],
    "nutrition": [
      "Energy: 143 kcal",
      "Protein: 12.6g (per 100g)",
      "Fat: 9.5g",
      "Calcium: 50mg"
    ],
    "benefits": [
      "Complete protein source for cell repair",
      "Promotes skin and hair health",
      "Supports active growing children"
    ],
    "bestFor": [
      "Rich eggy breakfasts",
      "Egg curry & traditional biryanis",
      "Fitness enthusiasts and families"
    ],
    "shelfLife": "25 days under refrigeration",
    "henType": "Free-Range Desi Country Hen",
    "rating": 4.85
  },
  {
    "id": "desi-30",
    "name": "Desi Family Tray (Best Value)",
    "eggs": 30,
    "price": 430,
    "mrp": 550,
    "image": "desi-eggs-30.jpg",
    "type": "desi",
    "desc": "Bulk family tray of 30 farm-fresh country eggs. Maximum savings!",
    "longDesc": "Sustain your egg-loving household with our most economical choice. 30 freshly harvested, high-protein native golden-yolk eggs delivered in a protective eco-friendly pulp tray.",
    "healthBenefits": [
      "Unmatched source of fresh daily nutrition for all ages",
      "Helps improve good HDL cholesterol levels",
      "High trace mineral content (Selenium, Zinc)"
    ],
    "nutrition": [
      "Energy: 143 kcal",
      "Protein: 12.6g (per 100g)",
      "Fat: 9.5g",
      "Selenium: 30mcg"
    ],
    "benefits": [
      "Maximum value with best price per egg",
      "Sustainable tray packing reduces plastic waste",
      "Ensures continuous daily healthy breakfast supply"
    ],
    "bestFor": [
      "Egg-loving households",
      "Weekly meal preppers",
      "Healthy active families"
    ],
    "shelfLife": "25 days under refrigeration",
    "henType": "Free-Range Desi Country Hen",
    "rating": 4.95
  }
];

interface CartItem {
  product: Product;
  quantity: number;
}

interface Customer {
  name: string;
  phone: string;
  address: string;
  notes: string;
}

interface Order {
  id: string;
  status: string;
  customer: Customer;
  items: Array<{
    productId: string;
    name: string;
    eggs: number;
    price: number;
    mrp: number;
    quantity: number;
    subtotal: number;
  }>;
  subtotal: number;
  deliveryCharge: number;
  marketTotal: number;
  savings: number;
  total: number;
  createdAt: string;
}

function KadaknathVisual({ size = "small" }: { size?: "small" | "large" }) {
  const isLarge = size === "large";
  return (
    <div className={`relative w-full h-full bg-[#faf5eb] flex flex-col justify-between overflow-hidden select-none font-sans text-[#1c3d27] border border-[#e5d5be]/40 ${isLarge ? 'p-4 sm:p-6 rounded-2xl' : 'p-3 rounded-xl'}`}>
      {/* Decorative textured weave backdrop */}
      <div className="absolute inset-0 opacity-[0.06] bg-current pointer-events-none nest-weave" />
      
      {/* Upper header section */}
      <div className="relative z-10 flex justify-between items-start w-full">
        <div className="bg-farm-green text-white px-2 py-0.5 rounded text-[8px] sm:text-[9px] font-black tracking-wider uppercase shadow-xs flex items-center gap-1">
          <span className="text-[10px] leading-none">🌿</span>
          <span>Shetty's Poultry Farm</span>
        </div>
        <div className="bg-farm-orange/15 text-farm-orange border border-farm-orange/30 px-1.5 py-0.5 rounded text-[7px] sm:text-[8px] font-bold uppercase tracking-wider">
          Mudipu Original
        </div>
      </div>

      {/* Main typography & graphic content */}
      <div className="relative z-10 my-auto flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="text-left space-y-1 sm:max-w-[55%]">
          <h2 className="font-baloo font-extrabold text-[#1c3d27] m-0 uppercase leading-none tracking-tight text-lg sm:text-xl lg:text-2xl">
            KADAKNATH EGG
          </h2>
          <p className="font-semibold text-[8px] sm:text-[9px] text-farm-green/95 italic leading-none m-0">
            From India's Prized Indigenous Breed
          </p>
          <p className="text-[7px] sm:text-[8px] text-[#d35400] font-bold leading-tight uppercase tracking-wider m-0">
            Free-Range, Naturally Reared
          </p>
          
          {/* Circular badge row */}
          <div className="flex gap-1.5 pt-1 sm:pt-1.5">
            <div className="flex flex-col items-center text-center">
              <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-farm-green/10 flex items-center justify-center border border-farm-green/20">
                <span className="text-[10px]">🐓</span>
              </div>
              <span className="text-[5px] sm:text-[6px] font-bold mt-0.5 text-farm-green/85 uppercase">Breed</span>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-farm-green/10 flex items-center justify-center border border-farm-green/20">
                <span className="text-[10px]">🌾</span>
              </div>
              <span className="text-[5px] sm:text-[6px] font-bold mt-0.5 text-farm-green/85 uppercase">Pasture</span>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-farm-green/10 flex items-center justify-center border border-farm-green/20">
                <span className="text-[10px]">🛡️</span>
              </div>
              <span className="text-[5px] sm:text-[6px] font-bold mt-0.5 text-farm-green/85 uppercase">Organic</span>
            </div>
          </div>
        </div>

        {/* Realistic creamy egg illustration representation */}
        <div className="relative flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20">
          {/* Straw Nest backer */}
          <div className="absolute inset-0 bg-gradient-to-tr from-[#ead2ac] to-[#dcb374] rounded-full opacity-[0.35] blur-[1px] border border-[#c19551]/30" />
          
          {/* Egg elements - pale cream tinted realistic egg shape with shadows */}
          <div className="absolute w-[60%] h-[75%] bg-[#fcf5e9] rounded-[50%_50%_40%_40%] shadow-[inset_-4px_-6px_8px_rgba(100,50,0,0.06),_0_3px_5px_rgba(124,74,27,0.12)] rotate-[-15deg] translate-x-[-6px] translate-y-[3px]" />
          <div className="absolute w-[58%] h-[75%] bg-[#fffcf5] rounded-[50%_50%_40%_40%] shadow-[inset_-4px_-6px_8px_rgba(100,50,0,0.05),_0_3px_5px_rgba(124,74,27,0.12)] rotate-[20deg] translate-x-[7px] translate-y-[-1px]" />
          <div className="absolute w-[55%] h-[72%] bg-[#faf3e3] rounded-[50%_50%_35%_35%] shadow-[inset_-3px_-5px_6px_rgba(100,50,0,0.07),_0_3px_5px_rgba(124,74,27,0.15)] rotate-[5deg] translate-y-[5px]" />
          
          {/* Feather overlay */}
          <div className="absolute bottom-1 right-0 text-xs sm:text-sm select-none opacity-90 filter drop-shadow-md transform hover:rotate-12 transition-transform cursor-pointer">
            🪶
          </div>
        </div>
      </div>

      {/* Footer parameter ribbon - deep forest green background */}
      <div className="relative z-10 w-full bg-farm-green text-[6px] sm:text-[7px] text-farm-cream rounded-md py-0.5 px-1.5 mt-1 sm:mt-1.5 flex justify-between items-center font-bold tracking-wider uppercase">
        <span className="flex items-center gap-0.5">🐓 BREED: Native</span>
        <span className="flex items-center gap-0.5">🥚 SHELL: Cream</span>
        <span className="flex items-center gap-0.5">💪 NUTRI: Low Chol</span>
        <span className="flex items-center gap-0.5 font-black text-farm-yolk">🌱 REARED: Free</span>
      </div>
    </div>
  );
}

export default function App() {
  // Navigation / Tabs (Login Nest, Shop Dashboard, Nest Orders, Admin Panel)
  const [currentTab, setCurrentTab] = useState<"shop" | "orders" | "admin">("shop");
  const [user, setUser] = useState<{ name: string; phone: string; address: string } | null>(null);

  // States for Shop Controls
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<"all" | "kadaknath" | "desi">("all");
  const [sortOption, setSortOption] = useState<"default" | "price-low" | "price-high" | "saves">("default");

  // Cart / Basket State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Product Preview Modal State
  const [activeModalProduct, setActiveModalProduct] = useState<Product | null>(null);

  // Checkout State
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [shippingDetails, setShippingDetails] = useState<Customer>({
    name: "",
    phone: "",
    address: "",
    notes: ""
  });
  const [checkoutSubmitting, setCheckoutSubmitting] = useState(false);

  // Orders State (Api + Local offline backup)
  const [apiOrders, setApiOrders] = useState<Order[]>([]);
  const [localOrders, setLocalOrders] = useState<Order[]>([]);
  const [recentPurchasedOrder, setRecentPurchasedOrder] = useState<Order | null>(null);

  // Auth/Login Inputs
  const [loginPhone, setLoginPhone] = useState("");
  const [loginName, setLoginName] = useState("");
  const [loginAddress, setLoginAddress] = useState("");
  const [loginError, setLoginError] = useState("");

  // Admin Access State
  const [adminPassword, setAdminPassword] = useState("");
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [adminError, setAdminError] = useState("");

  // Toast Alerts State
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  // Fallback Audio Cluck Synthesizer
  const speakCluckFallback = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const chirp = (delay: number, duration: number, startFreq: number, endFreq: number) => {
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(startFreq, audioCtx.currentTime + delay);
        osc.frequency.exponentialRampToValueAtTime(endFreq, audioCtx.currentTime + delay + duration);
        gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime + delay);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + delay + duration);
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        osc.start(audioCtx.currentTime + delay);
        osc.stop(audioCtx.currentTime + delay + duration);
      };
      chirp(0, 0.12, 380, 100);
      chirp(0.14, 0.12, 400, 110);
      chirp(0.35, 0.16, 360, 80);
    } catch (e) {
      console.warn("Cluck sound generation failed:", e);
    }
  };

  const playHenCluck = () => {
    const audio = new Audio("/audio/hen-cluck.wav");
    audio.play().catch((err) => {
      console.log("Audio file playback delayed/prevented, playing fallback Web Audio...", err);
      speakCluckFallback();
    });
  };

  // Trigger brief alert Toast notification
  const triggerToast = (message: string, type: "success" | "error" | "info" = "info") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4500);
  };

  // LOAD USER & LOCAL ORDERS ON MOUNT
  useEffect(() => {
    // Read cached login
    const cachedUserStr = localStorage.getItem("egg_eaterz_user");
    if (cachedUserStr) {
      try {
        const parsedUser = JSON.parse(cachedUserStr);
        setUser(parsedUser);
        setShippingDetails((prev) => ({
          ...prev,
          name: parsedUser.name || "",
          phone: parsedUser.phone || "",
          address: parsedUser.address || ""
        }));
      } catch (err) {
        console.error("Failed to parse cached user", err);
      }
    }

    // Read cached offline local orders
    const cachedLocalOrdersStr = localStorage.getItem("egg_eaterz_local_orders");
    if (cachedLocalOrdersStr) {
      try {
        setLocalOrders(JSON.parse(cachedLocalOrdersStr));
      } catch (err) {
        console.error("Failed to parse cached local orders", err);
      }
    }

    // Load original orders from Server side orders.json
    fetchServerOrders();
  }, []);

  const fetchServerOrders = async () => {
    try {
      const res = await fetch("/api/orders");
      if (res.ok) {
        const data = await res.json();
        setApiOrders(data.orders || []);
      }
    } catch (err) {
      console.warn("System is operating in offline-backed local mode. Server orders will sync once reconnected.", err);
    }
  };

  // COMPUTE CORE STATS (as specified in functions requirements)
  const cartTotal = (items: CartItem[]) => {
    return items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  };

  const cartMrpTotal = (items: CartItem[]) => {
    return items.reduce((sum, item) => sum + item.product.mrp * item.quantity, 0);
  };

  const cartSavings = (items: CartItem[]) => {
    return cartMrpTotal(items) - cartTotal(items);
  };

  const deliveryCharge = (subtotal: number) => {
    if (subtotal === 0) return 0;
    return subtotal >= DELIVERY_FREE_MIN ? 0 : DELIVERY_CHARGE;
  };

  const orderTotal = (subtotal: number) => {
    return subtotal + deliveryCharge(subtotal);
  };

  // CART MUTATIONS
  const addToCart = (product: Product, quantity = 1) => {
    playHenCluck();
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.product.id === product.id);
      if (existing) {
        triggerToast(`Added another pack of ${product.name}!`, "success");
        return prevCart.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      triggerToast(`Added ${product.name} to nest basket.`, "success");
      return [...prevCart, { product, quantity }];
    });
  };

  const updateCartQty = (productId: string, delta: number) => {
    setCart((prevCart) => {
      return prevCart
        .map((item) => {
          if (item.product.id === productId) {
            const nextQty = item.quantity + delta;
            return { ...item, quantity: nextQty };
          }
          return item;
        })
        .filter((item) => item.quantity > 0);
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.product.id !== productId));
    triggerToast("Removed pack from basket.", "info");
  };

  // LOGIN PROCESS
  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    setLoginError("");

    const phoneClean = loginPhone.replace(/\D/g, "");
    if (phoneClean.length !== 10) {
      setLoginError("Please enter a valid 10-digit Indian phone number.");
      return;
    }

    if (!loginName.trim()) {
      setLoginError("Please enter your name.");
      return;
    }

    if (!loginAddress.trim()) {
      setLoginError("Please provide your delivery address.");
      return;
    }

    playHenCluck();
    const newUser = {
      name: loginName.trim(),
      phone: phoneClean,
      address: loginAddress.trim()
    };

    setUser(newUser);
    localStorage.setItem("egg_eaterz_user", JSON.stringify(newUser));
    setShippingDetails({
      name: newUser.name,
      phone: newUser.phone,
      address: newUser.address,
      notes: ""
    });
    triggerToast(`Welcome to the nest, ${newUser.name}!`, "success");
  };

  const handleDemoLogin = () => {
    playHenCluck();
    const demoUser = {
      name: "Chethan Shetty (Demo)",
      phone: "9876543210",
      address: "Shetty's Poultry Farm, Mudipu, Mangalore, Karnataka 574153"
    };
    setUser(demoUser);
    localStorage.setItem("egg_eaterz_user", JSON.stringify(demoUser));
    setShippingDetails({
      name: demoUser.name,
      phone: demoUser.phone,
      address: demoUser.address,
      notes: "Demo order. Please fast deliver!"
    });
    triggerToast("Entered nest as Demo Customer!", "success");
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("egg_eaterz_user");
    setCart([]);
    triggerToast("Cleared user registry. Logged out.", "info");
  };

  // CHECKOUT ORDER SUBMIT
  const handlePlaceOrder = async (e: FormEvent) => {
    e.preventDefault();
    setCheckoutSubmitting(true);

    const phoneClean = shippingDetails.phone.replace(/\D/g, "");
    if (phoneClean.length !== 10) {
      triggerToast("Please enter a valid 10-digit phone number.", "error");
      setCheckoutSubmitting(false);
      return;
    }

    if (!shippingDetails.name.trim() || !shippingDetails.address.trim()) {
      triggerToast("Please fill all required delivery details.", "error");
      setCheckoutSubmitting(false);
      return;
    }

    const payload = {
      customer: {
        name: shippingDetails.name,
        phone: phoneClean,
        address: shippingDetails.address,
        notes: shippingDetails.notes
      },
      items: cart.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity
      }))
    };

    try {
      // POST order to Express Server
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        const orderData = await response.json();
        playHenCluck();
        setRecentPurchasedOrder(orderData);
        setCart([]); // Clear cart ONLY after successful checkout visualization
        setIsCheckingOut(false);
        setIsCartOpen(false);
        fetchServerOrders();
        triggerToast("Order placed successfully with Shetty's Farm!", "success");
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || "Order validation failed.");
      }
    } catch (err: any) {
      console.warn("Express POST failed, fallback to local-offline mode.", err);
      // Offline fallback: Generate LOCAL-* format ID
      const localId = `LOCAL-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
      const subtotalVal = cartTotal(cart);
      const deliveryChargeVal = deliveryCharge(subtotalVal);
      const mrpTot = cartMrpTotal(cart);
      
      const simulatedOrder: Order = {
        id: localId,
        status: "offline-stored",
        customer: {
          name: shippingDetails.name,
          phone: phoneClean,
          address: shippingDetails.address,
          notes: shippingDetails.notes
        },
        items: cart.map((item) => ({
          productId: item.product.id,
          name: item.product.name,
          eggs: item.product.eggs,
          price: item.product.price,
          mrp: item.product.mrp,
          quantity: item.quantity,
          subtotal: item.product.price * item.quantity
        })),
        subtotal: subtotalVal,
        deliveryCharge: deliveryChargeVal,
        marketTotal: mrpTot,
        savings: mrpTot - subtotalVal,
        total: subtotalVal + deliveryChargeVal,
        createdAt: new Date().toISOString()
      };

      const updatedLocal = [...localOrders, simulatedOrder];
      setLocalOrders(updatedLocal);
      localStorage.setItem("egg_eaterz_local_orders", JSON.stringify(updatedLocal));
      
      playHenCluck();
      setRecentPurchasedOrder(simulatedOrder);
      setCart([]);
      setIsCheckingOut(false);
      setIsCartOpen(false);
      triggerToast("Offline-Only mode: Order saved locally under " + localId, "info");
    } finally {
      setCheckoutSubmitting(false);
    }
  };

  // ADMIN UNLOCK
  const handleAdminAuth = (e: FormEvent) => {
    e.preventDefault();
    if (adminPassword === "farm123") {
      setIsAdminUnlocked(true);
      setAdminError("");
      triggerToast("Admin Dashboard Access Unlocked!", "success");
    } else {
      setAdminError("Invalid security passkey. Try again.");
    }
  };

  const handleAdminLogout = () => {
    setIsAdminUnlocked(false);
    setAdminPassword("");
    triggerToast("Admin Lock Restored.", "info");
  };

  // PRODUCT FILTERING & SORTING ENGINE
  const filteredProducts = PRODUCTS_CATALOG.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.desc.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === "all" ? true : item.type === filterType;
    return matchesSearch && matchesType;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortOption === "price-low") return a.price - b.price;
    if (sortOption === "price-high") return b.price - a.price;
    if (sortOption === "saves") return (b.mrp - b.price) - (a.mrp - a.price);
    return 0; // Default index sorted
  });

  // MERGE LOCAL AND SERVER REGS
  const getMergedMyNestOrders = () => {
    // If user phone is loaded, filter orders matching user phone number
    const userPhone = user ? user.phone : "";
    const combined = [...localOrders, ...apiOrders];
    if (!userPhone) return combined; // fallback
    return combined.filter(
      (ord) => ord.customer.phone === userPhone || ord.id.startsWith("LOCAL-")
    );
  };

  const mergedOrders = getMergedMyNestOrders();

  return (
    <div className="min-h-screen bg-farm-cream flex flex-col antialiased">
      
      {/* HEADER BAR */}
      <header className="sticky top-0 z-40 bg-farm-green border-b-4 border-farm-yolk shadow-lg text-farm-cream font-baloo">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          
          {/* Logo with Cracked-egg SVG */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setCurrentTab("shop")}>
            <div className="relative bg-farm-yolk p-2 rounded-full border-2 border-white shadow-inner flex items-center justify-center">
              <svg className="w-8 h-8 text-farm-green fill-current" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 14.5c0 .28-.22.5-.5.5s-.5-.22-.5-.5v-1c0-.28.22-.5.5-.5h2.5c.28 0 .5.22.5.5s-.22.5-.5.5H13v1zm1.5-6.5c-1.38 0-2.5-1.12-2.5-2.5S11.62 5 13 5s2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5zm1.5 5h-1c-.28 0-.5-.22-.5-.5s.22-.5.5-.5h1c.28 0 .5.22.5.5s-.22.5-.5.5z" />
                <path d="M12 3c-4.97 0-9 4.03-9 9 0 .47.04.93.11 1.39l2.84-.95c.34-.11.7.06.84.38.14.32-.01.7-.33.84L3.6 14.6c.47.88 1.12 1.63 1.9 2.23l2.25-1.12c.31-.16.7-.03.86.28.16.31.03.7-.28.86l-2.22 1.11C7.23 19.38 8.56 20.3 10 20.73V18c0-.55.45-1 1-1h2c.55 0 1 .45 1 1v2.73c2.93-.85 5.17-3.28 5.76-6.33l-2.25-.56c-.34-.09-.54-.44-.46-.78.09-.34.44-.54.78-.46l2.25.56c.1-1.01-.13-2.02-.65-2.91l-1.92 1.28c-.15.1-.33.15-.5.15-.35 0-.66-.23-.74-.58l-.6-2.4c-.1-.34.11-.69.45-.79.34-.1.69.11.79.45l.43 1.74z" />
              </svg>
              <span className="absolute -top-1 -right-1 bg-[#fb8500] outline-none select-none text-white text-[10px] px-1 font-sans rounded-full">LIVE</span>
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight leading-none text-farm-yolk m-0">Egg Eaterzzzz</h1>
              <p className="text-xs text-farm-accent font-sans tracking-wide">Supplied directly by <strong className="text-farm-yolk">Shetty's Farm</strong></p>
            </div>
          </div>
          
          {/* Desktop/Tablet Link Buttons */}
          <nav className="flex items-center space-x-1 sm:space-x-3">
            <button 
              className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${currentTab === "shop" ? "bg-farm-yolk text-farm-green font-bold shadow-xs" : "text-farm-cream hover:bg-farm-green/50"}`}
              onClick={() => { playHenCluck(); setCurrentTab("shop"); }}
            >
              Shop Shelf
            </button>
            <button 
              className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${currentTab === "orders" ? "bg-farm-yolk text-farm-green font-bold shadow-xs" : "text-farm-cream hover:bg-farm-green/50"}`}
              onClick={() => { playHenCluck(); setCurrentTab("orders"); }}
            >
              My Nest ({mergedOrders.length})
            </button>
            <button 
              className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${currentTab === "admin" ? "bg-farm-yolk text-farm-green font-bold shadow-xs" : "text-farm-cream hover:bg-farm-green/50"}`}
              onClick={() => { playHenCluck(); setCurrentTab("admin"); }}
            >
              Farm Office
            </button>

            {user && (
              <button 
                title="Log out from Nest"
                onClick={handleLogout}
                className="ml-2 p-1.5 text-farm-accent hover:text-red-400 rounded bg-farm-green/50 transition-colors"
               >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </nav>
        </div>
      </header>

      {/* QUICK STATS ticker on Shetty's farm */}
      <section className="bg-farm-orange text-white border-b border-farm-orange font-medium text-xs px-4 py-2 shadow-xs">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-1">
          <div className="flex items-center space-x-2">
            <span className="bg-farm-green text-farm-yolk font-bold px-1.5 py-0.5 rounded text-[10px]">COOP INFO</span>
            <span className="font-sans">Free-Range Organic Eggs from Mudipu, Mangalore. Founder: <strong>Chethan Shetty</strong> (9380716361)</span>
          </div>
          <div className="flex items-center space-x-3 font-sans">
            <a 
              href="https://www.instagram.com/shettys_poutry_farm_/" 
              target="_blank" 
              rel="noreferrer" 
              className="flex items-center hover:underline hover:text-farm-yolk"
            >
              Instagram @shettys_poutry_farm_ <ExternalLink className="w-3 h-3 ml-0.5" />
            </a>
            <a 
              href="https://share.google/MKhbAUADOkn3k1AZR" 
              target="_blank" 
              rel="noreferrer" 
              className="flex items-center hover:underline hover:text-farm-yolk"
            >
              Google Maps Location <MapPin className="w-3 h-3 ml-0.5" />
            </a>
          </div>
        </div>
      </section>

      {/* MAIN LAYOUT GATEWAYS */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6">
        
        {/* LOGGED IN USER WELCOME SUBHEADER */}
        {user ? (
          <div className="mb-4 bg-emerald-50 border-l-4 border-emerald-500 p-3 rounded-r-lg flex flex-col sm:flex-row items-start sm:items-center justify-between text-sm text-emerald-950">
            <div className="flex items-center space-x-2">
              <User className="w-4 h-4 text-emerald-600" />
              <span>LoggedIn Country: <strong>{user.name}</strong> ({user.phone})</span>
            </div>
            <span className="text-stone-500 font-sans text-xs mt-1 sm:mt-0">Default Delivery Address: {user.address}</span>
          </div>
        ) : (
          /* LOGIN NEST INLINE FORM FOR GUESTS PREVIEW */
          currentTab === "shop" && (
            <div className="mb-6 bg-farm-accent/40 border border-farm-green/25 p-4 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-farm-yolk rounded-full text-farm-green font-bold text-lg">🥚</div>
                <div>
                  <h3 className="font-bold text-lg text-farm-green leading-tight">Unlock Golden Nest Account!</h3>
                  <p className="text-xs text-emerald-950 font-sans">Register once to track your order batches, save your physical address, and order instantly in 1-Click!</p>
                </div>
              </div>
              <form onSubmit={handleLogin} className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                <input 
                  type="text" 
                  placeholder="Your Name" 
                  value={loginName}
                  onChange={(e) => setLoginName(e.target.value)}
                  className="bg-white px-3 py-1.5 border border-farm-accent rounded text-sm w-full sm:w-28 focus:outline-none focus:ring-1 focus:ring-farm-green font-sans text-farm-green" 
                  required
                />
                <input 
                  type="tel" 
                  placeholder="10 digit Phone" 
                  value={loginPhone}
                  onChange={(e) => setLoginPhone(e.target.value)}
                  className="bg-white px-3 py-1.5 border border-farm-accent rounded text-sm w-full sm:w-32 focus:outline-none focus:ring-1 focus:ring-farm-green font-sans text-farm-green" 
                  required
                />
                <input 
                  type="text" 
                  placeholder="Full Delivery Address" 
                  value={loginAddress}
                  onChange={(e) => setLoginAddress(e.target.value)}
                  className="bg-white px-3 py-1.5 border border-farm-accent rounded text-sm flex-1 min-w-[150px] focus:outline-none focus:ring-1 focus:ring-farm-green font-sans text-farm-green" 
                  required
                />
                <button 
                  type="submit" 
                  className="bg-farm-green text-white font-baloo px-4 py-1.5 rounded font-bold text-sm tracking-wide hover:bg-farm-green/90 transition-colors cursor-pointer w-full sm:w-auto"
                >
                  Enter Nest
                </button>
              </form>
              <div className="flex items-center gap-1.5 text-xs font-sans text-stone-500">
                <span>or</span>
                <button 
                  onClick={handleDemoLogin} 
                  className="bg-farm-yolk/30 hover:bg-farm-yolk/50 text-farm-green px-2 py-1 rounded font-semibold border border-farm-yolk/50 cursor-pointer text-xs"
                >
                  Load Demo Cust
                </button>
              </div>
              {loginError && <p className="text-red-600 text-xs font-sans w-full text-center md:text-left mt-1">{loginError}</p>}
            </div>
          )
        )}

        {/* 1. SHOP NEST STATE */}
        {currentTab === "shop" && (
          <div>
            
            {/* FARM PRICE BOARD & SEARCH BAR */}
            <div className="mb-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Natural Tones Price Board */}
              <div className="lg:col-span-2 bg-farm-accent/30 text-farm-green rounded-2xl border-2 border-farm-green overflow-hidden shadow-inner font-baloo">
                <div className="p-4 bg-farm-green text-farm-cream font-black text-xl flex justify-between items-center px-6">
                  <span>🥚 DAILY FARM REBATE RATING</span>
                  <span className="text-xs bg-farm-orange text-white px-2 py-0.5 rounded font-mono">100% ORGANIC</span>
                </div>
                <div className="p-4 sm:p-6 space-y-4">
                  <p className="text-xs font-sans text-farm-green/90 font-medium leading-normal">
                    Market prices of pure country Desi & rare Kadaknath eggs surge daily outside. At Shetty's Farm, we maintain direct, fair farm pricing. Below is your absolute saving checklist compared to global standard market rates.
                  </p>
                  
                  {/* Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm font-sans">
                      <thead>
                        <tr className="border-b border-farm-green text-farm-green/80 font-baloo tracking-wider">
                          <th className="py-2">EGG PACK NAME</th>
                          <th className="py-2 text-center">MRP (MARKET)</th>
                          <th className="py-2 text-center">SHETTY'S RATE</th>
                          <th className="py-2 text-right">NET SAVINGS</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-farm-green/20 font-medium">
                        {PRODUCTS_CATALOG.map((p) => (
                          <tr key={p.id} className="hover:bg-white/30 transition-colors">
                            <td className="py-2.5 font-bold font-baloo text-farm-green">{p.name} ({p.eggs} Eggs)</td>
                            <td className="py-2.5 text-center text-stone-500 line-through">₹{p.mrp}</td>
                            <td className="py-2.5 text-center text-farm-green font-black text-base">₹{p.price}</td>
                            <td className="py-2.5 text-right text-emerald-800 font-bold">Save ₹{p.mrp - p.price} ({Math.round(((p.mrp - p.price)/p.mrp)*100)}%)</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  
                  {/* Shipping ticker */}
                  <div className="bg-farm-green text-farm-cream p-3 rounded-lg flex items-center justify-between text-xs font-semibold">
                    <span className="flex items-center text-teal-300"><TrendingDown className="w-4 h-4 mr-1 text-teal-300" /> Delivery: ₹40 on orders &lt; ₹500</span>
                    <strong className="text-farm-yolk">FREE OVER ₹500 PACK SUBTOTAL!</strong>
                  </div>
                </div>
              </div>

              {/* Filtering, Search & Quick Actions Panel */}
              <div className="bg-white rounded-2xl p-5 shadow-sm border-2 border-farm-accent text-farm-green flex flex-col justify-between">
                <div>
                  <h3 className="font-baloo text-xl font-bold text-[#1b4332] mb-3 flex items-center uppercase">
                    <Search className="w-5 h-5 mr-1.5 text-[#fb8500]" /> Shelf Filters
                  </h3>
                  
                  {/* Search input */}
                  <div className="relative mb-4">
                    <input 
                      type="text" 
                      placeholder="Search Desi, Kadaknath, Tray..." 
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 border border-[#eae0d5] rounded font-sans text-sm focus:outline-none focus:ring-1 focus:ring-[#1b4332] text-[#1b4332] bg-white font-medium"
                    />
                    <Search className="absolute left-3 top-3 w-4 h-4 text-stone-400" />
                  </div>

                  {/* Egg Type Category selection */}
                  <div className="space-y-1.5 mb-4">
                    <label className="text-xs font-bold text-[#1b4332]/80 font-sans uppercase">Type Selection</label>
                    <div className="grid grid-cols-3 gap-1">
                      {["all", "kadaknath", "desi"].map((type) => (
                        <button
                          key={type}
                          onClick={() => setFilterType(type as any)}
                          className={`py-1.5 rounded text-xs font-bold capitalize transition-colors cursor-pointer ${filterType === type ? "bg-farm-green text-farm-cream" : "bg-farm-accent/40 hover:brightness-95 text-farm-green"}`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Sorting controls */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#1b4332]/80 font-sans uppercase">Sort Selection</label>
                    <select
                      value={sortOption}
                      onChange={(e) => setSortOption(e.target.value as any)}
                      className="w-full px-3 py-2 border border-[#eae0d5] rounded text-sm bg-white focus:outline-none focus:ring-1 focus:ring-[#1b4332] text-[#1b4332] font-semibold"
                    >
                      <option value="default">Default Catalog Order</option>
                      <option value="price-low">Price: Low to High</option>
                      <option value="price-high">Price: High to Low</option>
                      <option value="saves">Best Savings First</option>
                    </select>
                  </div>
                </div>

                {/* Direct quick call contact widget */}
                <div className="mt-5 pt-4 border-t border-[#eae0d5] bg-[#eae0d5]/40 p-3 rounded-lg border border-[#eae0d5]">
                  <h4 className="text-xs font-bold text-[#1b4332] flex items-center font-sans uppercase mb-1">
                    <Phone className="w-3.5 h-3.5 mr-1 text-[#fb8500]" /> Phone Order Line
                  </h4>
                  <p className="text-xs text-emerald-950 font-sans">Have special wholesale catering queries? Contact Chethan Shetty:</p>
                  <a href="tel:9380716361" className="text-sm font-bold text-[#fb8500] font-mono hover:underline inline-block mt-1">+91 9380716361</a>
                </div>
              </div>

            </div>

            {/* PRODUCT SHELF GRID */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {sortedProducts.map((p) => {
                const savingAmount = p.mrp - p.price;
                const cartQty = cart.find((i) => i.product.id === p.id)?.quantity || 0;

                return (
                  <div 
                    key={p.id} 
                    className="group bg-white rounded-2xl overflow-hidden border-2 border-farm-accent shadow-xs hover:border-farm-green transition-all duration-300 flex flex-col justify-between"
                  >
                    
                    {/* Visual Card image slot with specific overlays */}
                    <div className={`relative pt-[75%] overflow-hidden ${p.type === 'kadaknath' ? 'bg-[#FAF5EB]' : 'bg-farm-yolk/20'}`}>
                      {p.type === 'kadaknath' ? (
                        <div className="absolute inset-0">
                          <KadaknathVisual size="small" />
                        </div>
                      ) : (
                        <>
                          {/* Stylized background text */}
                          <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden">
                            <span className="text-4xl font-extrabold tracking-widest opacity-5 uppercase font-baloo text-farm-green">
                              GOLDEN
                            </span>
                          </div>
                          
                          {/* Fallback stylized egg canvas */}
                          <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
                            <span className="text-5xl mb-1 select-none">
                              🥚
                            </span>
                            <h4 className="font-baloo font-bold text-xs px-2 leading-tight uppercase tracking-wider text-[#1B4332]">{p.henType}</h4>
                            <p className="text-[10px] font-medium text-emerald-955/70">Free Range Organics</p>
                          </div>
                        </>
                      )}

                      {/* Pill Badge */}
                      <div className="absolute top-3 left-3 z-20 flex flex-col gap-1">
                        <span className={`px-2 py-0.5 text-[9px] font-extrabold rounded-lg tracking-wide uppercase shadow-xs ${p.type === "kadaknath" ? "bg-black text-[#FFB703] border border-[#FFB703]" : "bg-[#1B4332] text-[#FDF6E3]"}`}>
                          {p.type === "kadaknath" ? "Medicinal" : "Popular"}
                        </span>
                        <span className="bg-[#FFB703] text-[#1B4332] text-[9px] font-black px-1.5 py-0.5 rounded-lg w-min uppercase shadow-xs">
                          ★&nbsp;{p.rating}
                        </span>
                      </div>

                      {/* Savings overlay as badge */}
                      <div className="absolute top-3 right-3 z-10 bg-farm-orange text-white font-extrabold text-xs px-2 py-1 rounded-lg shadow-md font-sans">
                        Save ₹{savingAmount}
                      </div>

                      {/* Eggs pack indicator */}
                      <div className="absolute bottom-3 left-3 z-20 bg-farm-green text-white font-baloo px-2 py-0.5 rounded-lg text-xs">
                        {p.eggs} Eggs Pack
                      </div>
                    </div>

                    {/* Information Content */}
                    <div className="p-4 flex-1 flex flex-col justify-between bg-white text-farm-green">
                      <div>
                        <h3 className="font-baloo text-lg font-black group-hover:text-farm-orange transition-colors mt-0 mb-1 uppercase leading-none">{p.name}</h3>
                        <p className="text-stone-600 text-xs line-clamp-2 leading-tight mb-3 font-sans">{p.desc}</p>
                      </div>

                      {/* Prices Section */}
                      <div className="border-t border-farm-accent pt-3 flex items-baseline justify-between mb-4">
                        <div className="flex items-baseline space-x-1.5">
                          <span className="text-xl font-bold text-farm-green font-sans">₹{p.price}</span>
                          <span className="text-xs text-stone-400 line-through">MRP ₹{p.mrp}</span>
                        </div>
                        <span className="text-[10px] font-bold text-green-600 uppercase italic">
                          Save ₹{savingAmount}
                        </span>
                      </div>

                      {/* Interactions Stepper or Trigger */}
                      <div className="space-y-2">
                        {cartQty > 0 ? (
                          <div className="flex items-center justify-between bg-farm-accent/40 p-1.5 rounded-xl border border-farm-accent">
                            <button 
                              onClick={() => { playHenCluck(); updateCartQty(p.id, -1); }}
                              className="w-8 h-8 rounded-lg bg-white border border-farm-accent flex items-center justify-center font-bold text-farm-green hover:bg-farm-accent transition-colors shadow-xs"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="font-bold text-farm-green font-sans tracking-wide text-xs">{cartQty} Pack(s)</span>
                            <button 
                              onClick={() => { playHenCluck(); updateCartQty(p.id, 1); }}
                              className="w-8 h-8 rounded-lg bg-white border border-farm-accent flex items-center justify-center font-bold text-farm-green hover:bg-farm-accent transition-colors shadow-xs"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button 
                            onClick={() => addToCart(p, 1)}
                            className="w-full bg-farm-green hover:brightness-110 text-white font-baloo px-4 py-2 rounded-xl font-bold text-sm flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                          >
                            <ShoppingCart className="w-4 h-4" /> Nest To Basket
                          </button>
                        )}
                        
                        <div className="flex gap-2 text-xs">
                          <button 
                            onClick={() => { playHenCluck(); addToCart(p, 1); setIsCartOpen(true); }}
                            className="flex-1 bg-[#FFB703] hover:brightness-110 text-farm-green font-semibold py-1 px-2 rounded-lg cursor-pointer"
                          >
                            Instant COD Buy
                          </button>
                          <button 
                            onClick={() => { playHenCluck(); setActiveModalProduct(p); }}
                            className="px-2.5 py-1 text-stone-500 hover:text-farm-green hover:bg-farm-accent rounded-lg flex items-center transition-colors font-semibold cursor-pointer"
                          >
                            <Info className="w-3.5 h-3.5 mr-0.5" /> Specs
                          </button>
                        </div>
                      </div>

                    </div>
                  </div>
                );
              })}
            </div>

            {/* FARM ETHOS PROMOTIONS BANNER */}
            <div className="bg-farm-accent/40 border border-farm-accent rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center gap-6 shadow-xs">
              <span className="text-6xl select-none hidden md:block">🐓🏡</span>
              <div className="space-y-2">
                <h3 className="font-baloo text-2xl font-black text-[#1b4332] uppercase">Pure Free-Range Country Pastures</h3>
                <p className="text-emerald-950/95 font-sans text-sm leading-relaxed max-w-3xl">
                  Unlike industrial coop factories, Shetty's Farm chickens roam freely, feeding on insects, organic grains, and mineral-rich local vegetation. The black Kadaknath bird features native immunological properties. Every pack of eggs has thick protective golden shells and a dark golden yolk packed saturated with biological vitamins and active protein.
                </p>
                <div className="flex flex-wrap gap-4 pt-2 text-xs font-bold text-farm-orange font-sans uppercase tracking-wider">
                  <span>✓ 100% Hormone Free</span>
                  <span>✓ Standardized Weight Quality</span>
                  <span>✓ Sourced Fresh Every Morning</span>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* 2. REGULAR NEST MY-ORDERS STATE */}
        {currentTab === "orders" && (
          <div className="bg-[#fdf6e3] rounded-2xl border-2 border-[#eae0d5] p-5 sm:p-6 shadow-sm text-[#1b4332]">
            <h2 className="text-2xl font-black text-[#1b4332] mb-3 font-baloo flex items-center uppercase">
              🥚 Your Country Nest Orders
            </h2>
            <p className="font-sans text-xs text-stone-600 mb-6">
              Track your COD deliveries, historical egg tallies, and savings. In offline-mode, local orders saved with <strong>LOCAL-*</strong> persist here securely!
            </p>

            {mergedOrders.length === 0 ? (
              <div className="p-12 text-center text-stone-400">
                <span className="text-5xl select-none block mb-3">🧺</span>
                <p className="font-baloo text-lg font-bold text-[#1b4332]">Your nest is empty!</p>
                <p className="text-xs font-sans max-w-sm mx-auto mt-1">Start scanning the Shetty's Farm organic product catalog to fill your basket drawer.</p>
                <button 
                  onClick={() => setCurrentTab("shop")}
                  className="mt-4 bg-[#1b4332] text-white font-baloo font-bold text-sm px-6 py-2 rounded-xl hover:brightness-110 cursor-pointer"
                >
                  Return to Shop Shelf
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {mergedOrders.map((ord) => (
                  <div key={ord.id} className="bg-white border-2 border-[#eae0d5] rounded-xl overflow-hidden shadow-xs">
                    
                    {/* State Header */}
                    <div className="bg-[#eae0d5]/40 px-4 py-3 border-b-2 border-[#eae0d5] flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono font-bold text-xs text-[#1b4332]">{ord.id}</span>
                        {ord.id.startsWith("LOCAL-") ? (
                          <span className="bg-[#FFB703]/20 text-[#1b4332] text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#FFB703]">Offline-Saved</span>
                        ) : (
                          <span className="bg-[#1b4332]/20 text-[#1b4332] text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#1b4332]">Server Confirmed</span>
                        )}
                      </div>
                      
                      <div className="text-xs text-stone-500 flex items-center gap-1.5 font-sans">
                        <Clock className="w-3.5 h-3.5" />
                        {new Date(ord.createdAt).toLocaleString()}
                      </div>
                    </div>

                    {/* Main content body */}
                    <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm font-sans">
                      
                      {/* Customer context */}
                      <div>
                        <h4 className="font-bold text-[#1b4332] font-baloo tracking-wide mb-1 flex items-center uppercase">
                          <User className="w-3.5 h-3.5 mr-1" /> Customer Info
                        </h4>
                        <div className="text-xs space-y-1 text-stone-600">
                          <p><strong>Name:</strong> {ord.customer.name}</p>
                          <p><strong>Phone:</strong> {ord.customer.phone}</p>
                          <p><strong>Address:</strong> {ord.customer.address}</p>
                          {ord.customer.notes && <p><strong>Notes:</strong> "{ord.customer.notes}"</p>}
                        </div>
                      </div>

                      {/* Items */}
                      <div className="md:border-x-2 md:border-[#eae0d5] md:px-4 text-[#1b4332]">
                        <h4 className="font-bold text-[#1b4332] font-baloo tracking-wide mb-2 flex items-center uppercase">
                          📦 Ordered Egg Packs
                        </h4>
                        <ul className="text-xs space-y-2 divide-y divide-[#eae0d5]">
                          {ord.items.map((it, idx) => (
                            <li key={idx} className="pt-2 first:pt-0 flex justify-between items-center text-stone-600 font-medium">
                              <span>{it.quantity} x {it.name} ({it.eggs} Eggs)</span>
                              <strong className="text-[#1b4332]">₹{it.subtotal}</strong>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Summary calculations */}
                      <div className="flex flex-col justify-between items-end">
                        <div className="w-full space-y-1 text-right text-xs text-stone-600">
                          <div className="flex justify-between md:justify-end gap-4">
                            <span>Subtotal:</span>
                            <span className="font-bold">₹{ord.subtotal}</span>
                          </div>
                          <div className="flex justify-between md:justify-end gap-4">
                            <span>Deliv charge:</span>
                            <span>{ord.deliveryCharge === 0 ? "FREE" : `₹${ord.deliveryCharge}`}</span>
                          </div>
                          <div className="flex justify-between md:justify-end gap-4 text-green-700 font-bold">
                            <span>Your total savings:</span>
                            <span>₹{ord.savings}</span>
                          </div>
                          <div className="flex justify-between md:justify-end gap-4 text-[#1b4332] font-black text-sm border-t border-[#eae0d5] pt-1">
                            <span>Cash On Delivery:</span>
                            <span className="text-[#fb8500]">₹{ord.total}</span>
                          </div>
                        </div>
                        <span className="text-[10px] text-[#1b4332]/80 font-sans inline-block mt-3 bg-[#eae0d5]/40 px-2 py-0.5 rounded border border-[#eae0d5]">
                          COD Payment due at Shetty's Farm courier dispatch
                        </span>
                      </div>

                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>
        )}

        {/* 3. ADMIN PANEL COOP REGISTRY */}
        {currentTab === "admin" && (
          <div className="bg-[#fdf6e3] rounded-2xl border-2 border-[#eae0d5] p-5 sm:p-6 shadow-sm text-[#1b4332]">
            
            {/* Password security gate */}
            {!isAdminUnlocked ? (
              <div className="max-w-md mx-auto p-6 border-2 border-[#eae0d5] rounded-2xl text-center bg-white">
                <div className="bg-[#1b4332] text-farm-yolk w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Lock className="w-5 h-5" />
                </div>
                <h3 className="font-baloo text-xl font-bold text-[#1b4332] mb-2 uppercase">Farm Guard Gate</h3>
                <p className="text-xs text-stone-500 font-sans mb-4 leading-normal">
                  Enter Shetty's Poultry Farm credential passkey. Authorized farmers utilize this to view incoming custom customer receipts dynamically.
                </p>
                <form onSubmit={handleAdminAuth} className="space-y-4 font-sans">
                  <div className="space-y-1 text-left">
                    <label className="text-xs font-bold text-stone-600">Enter Admin Passkey</label>
                    <input 
                      type="password" 
                      placeholder="e.g. farm123" 
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      className="w-full px-3 py-2 border border-[#eae0d5] text-[#1b4332] rounded font-sans text-sm focus:outline-none focus:ring-1 focus:ring-[#1b4332] bg-white"
                    />
                  </div>
                  {adminError && <p className="text-red-600 text-xs text-left mt-1">{adminError}</p>}
                  <button 
                    type="submit" 
                    className="w-full bg-[#1b4332] text-white font-baloo text-sm font-bold py-2 rounded-xl hover:brightness-110 transition-colors cursor-pointer"
                  >
                    Authorize Access
                  </button>
                  <p className="text-[10px] text-stone-400 mt-2 font-mono">Demo Password Hint: <strong>farm123</strong></p>
                </form>
              </div>
            ) : (
              <div>
                {/* Admin authorized dashboard */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b-2 border-[#eae0d5] pb-4 mb-6">
                  <div>
                    <h2 className="text-2xl font-black font-baloo text-[#1b4332] flex items-center uppercase">
                      🔐 Shetty's Farm Main Office Ledger
                    </h2>
                    <p className="text-xs font-sans text-[#1b4332]/75">Live Express API synchronized database list. Management of incoming COD egg shipments.</p>
                  </div>
                  <div className="flex items-center space-x-3">
                    <button 
                      onClick={fetchServerOrders}
                      className="bg-[#1b4332] text-white hover:brightness-110 text-xs font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                    >
                      Sync Live Database
                    </button>
                    <button 
                      onClick={handleAdminLogout}
                      className="bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold px-3 py-1.5 rounded-lg border border-red-200 transition-colors cursor-pointer"
                    >
                      Lock Dashboard
                    </button>
                  </div>
                </div>

                {/* Grid stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 text-[#1b4332] font-sans">
                  <div className="bg-[#eae0d5]/40 border-2 border-[#eae0d5] p-3 rounded-xl">
                    <span className="text-[10px] text-[#1b4332]/80 font-bold block">TOTAL ORDER SHEETS</span>
                    <strong className="text-2xl font-baloo text-[#1b4332]">{apiOrders.length} confirmed</strong>
                  </div>
                  <div className="bg-[#eae0d5]/40 border-2 border-[#eae0d5] p-3 rounded-xl">
                    <span className="text-[10px] text-[#1b4332]/80 font-bold block">NET REVENUE YIELD</span>
                    <strong className="text-2xl font-baloo text-[#1b4332]">₹{apiOrders.reduce((sum, o) => sum + o.total, 0)}</strong>
                  </div>
                  <div className="bg-[#eae0d5]/40 border-2 border-[#eae0d5] p-3 rounded-xl">
                    <span className="text-[10px] text-[#1b4332]/80 font-bold block">SAVED CUSTOMER DISCOUNTS</span>
                    <strong className="text-2xl font-baloo text-[#1b4332]">₹{apiOrders.reduce((sum, o) => sum + o.savings, 0)}</strong>
                  </div>
                  <div className="bg-[#eae0d5]/40 border-2 border-[#eae0d5] p-3 rounded-xl">
                    <span className="text-[10px] text-[#1b4332]/80 font-bold block">AVERAGE TALLI WEIGHT</span>
                    <strong className="text-2xl font-baloo text-[#1b4332]">
                      {apiOrders.length ? Math.round(apiOrders.reduce((sum, o) => sum + o.items.reduce((tot, i)=> tot + i.quantity, 0),0) / apiOrders.length) : 0} pack(s)
                    </strong>
                  </div>
                </div>

                {/* Orders table list */}
                {apiOrders.length === 0 ? (
                  <div className="p-8 text-center text-stone-400 border border-dashed border-[#eae0d5] rounded-2xl">
                    No verified server orders found in database yet. Settle customer test inputs to populate values.
                  </div>
                ) : (
                  <div className="overflow-x-auto border-2 border-[#eae0d5] rounded-xl bg-white">
                    <table className="w-full text-left font-sans text-xs border-collapse">
                      <thead>
                        <tr className="bg-[#eae0d5]/40 border-b-2 border-[#eae0d5] font-bold text-[#1b4332] font-baloo tracking-wide">
                          <th className="py-2.5 px-4 text-[13px]">ORDER ID</th>
                          <th className="py-2.5 px-4 text-[13px]">CUSTOMER REGISTRY</th>
                          <th className="py-2.5 px-4 text-[13px] text-center">ITEM PACK(S)</th>
                          <th className="py-2.5 px-4 text-[13px] text-right">CASH TOTAL</th>
                          <th className="py-2.5 px-4 text-[13px] text-center">TIMESTAMP</th>
                          <th className="py-2.5 px-4 text-[13px] text-center">DELIV STATUS</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#eae0d5] font-medium text-stone-600">
                        {apiOrders.map((ord) => (
                           <tr key={ord.id} className="hover:bg-[#eae0d5]/25 transition-colors">
                            <td className="py-3 px-4 font-mono font-bold text-[#1b4332]">{ord.id}</td>
                            <td className="py-3 px-4">
                              <p className="font-bold text-[#1b4332]">{ord.customer.name}</p>
                              <p className="text-[10px] text-stone-500 font-mono mt-0.5">{ord.customer.phone}</p>
                              <p className="text-[10px] text-stone-405 max-w-[180px] line-clamp-1">{ord.customer.address}</p>
                            </td>
                            <td className="py-3 px-4 text-center text-[#1b4332]">
                              {ord.items.map((i, idx) => (
                                <p key={idx}>{i.quantity} x {i.name}</p>
                              ))}
                            </td>
                            <td className="py-3 px-4 text-right">
                              <p className="font-extrabold text-[#1b4332]">₹{ord.total}</p>
                              <p className="text-[10px] text-emerald-700 font-bold">Saved: ₹{ord.savings}</p>
                            </td>
                            <td className="py-3 px-4 text-center text-stone-400 font-mono">
                              {new Date(ord.createdAt).toLocaleString()}
                            </td>
                            <td className="py-3 px-4 text-center">
                              <span className="bg-[#1b4332]/25 text-[#1b4332] text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-[#1b4332]">
                                Fresh Dispatch (COD)
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

              </div>
            )}

          </div>
        )}

      </main>

        {cart.length > 0 && currentTab === "shop" && (
        <button 
          onClick={() => { playHenCluck(); setIsCartOpen(true); }}
          className="fixed bottom-6 right-6 bg-[#fb8500] hover:bg-[#1b4332] text-white font-baloo px-5 py-4 rounded-full shadow-2xl flex items-center space-x-3 transition-colors border-2 border-[#eae0d5] cursor-pointer z-30 font-semibold"
        >
          <ShoppingCart className="w-5 h-5 ml-1 animate-bounce" />
          <span className="font-sans font-bold text-sm bg-[#1b4332] text-[#fdf6e3] px-2 py-0.5 rounded-full">{cart.reduce((s,i)=>s+i.quantity,0)} Packs</span>
          <span className="font-bold font-sans text-sm">₹{cartTotal(cart)} Checkout</span>
        </button>
      )}

      {/* DETAILED SPECS MODAL SCREEN Overlay */}
      <AnimatePresence>
        {activeModalProduct && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-farm-cream rounded-3xl overflow-hidden max-w-2xl w-full max-h-[90vh] flex flex-col justify-between shadow-2xl border-2 border-farm-green font-sans"
            >
              
              {/* Header block with correct contain overlays */}
              <div className="relative pt-[45%] bg-farm-accent/40 overflow-hidden">
                {activeModalProduct.type === "kadaknath" ? (
                  <div className="absolute inset-0">
                    <KadaknathVisual size="large" />
                  </div>
                ) : (
                  <>
                    <div className="absolute inset-0 bg-gradient-to-t from-farm-green/60 via-transparent to-transparent z-10" />
                    <div className="absolute inset-0 flex items-center justify-center select-none text-7xl">
                      🥚🌾
                    </div>
                  </>
                )}
                <div className="absolute top-4 right-4 z-30">
                  <button 
                    onClick={() => setActiveModalProduct(null)}
                    className="bg-farm-green/60 hover:bg-farm-green text-white w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
                {activeModalProduct.type !== "kadaknath" && (
                  <div className="absolute bottom-4 left-4 z-20 text-white">
                    <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full uppercase bg-farm-orange text-white shadow-xs`}>
                      {activeModalProduct.henType}
                    </span>
                    <h3 className="font-baloo text-2xl font-black text-white mt-1 mb-0 leading-tight drop-shadow-md uppercase">{activeModalProduct.name}</h3>
                  </div>
                )}
              </div>

              {/* Scrollable details text */}
              <div className="p-5 sm:p-6 overflow-y-auto space-y-4 max-h-[50vh] text-farm-green">
                
                {/* Description */}
                <div>
                  <h4 className="font-baloo font-bold text-farm-green text-sm tracking-wide uppercase mb-1">Coop History & Long Description</h4>
                  <p className="text-stone-700 text-xs sm:text-sm leading-relaxed font-medium">{activeModalProduct.longDesc}</p>
                </div>

                {/* Health & Nutrition grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-farm-accent/25 border border-farm-accent p-3 rounded-xl">
                    <h5 className="font-baloo font-bold text-farm-green text-xs tracking-wider uppercase mb-1.5 flex items-center">
                      <Activity className="w-3.5 h-3.5 mr-1 text-farm-orange" /> Key Health Benefits
                    </h5>
                    <ul className="text-xs space-y-1 text-farm-green/90 list-disc list-inside font-medium">
                      {activeModalProduct.healthBenefits.map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-white border border-farm-accent p-3 rounded-xl">
                    <h5 className="font-baloo font-bold text-farm-green text-xs tracking-wider uppercase mb-1.5">
                      🔬 Nutritional density
                    </h5>
                    <ul className="text-xs space-y-1 text-stone-750 list-disc list-inside font-medium">
                      {activeModalProduct.nutrition.map((n, i) => (
                        <li key={i}>{n}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Additional parameters shelf */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 border-t border-farm-accent pt-3 text-xs text-stone-550 font-medium">
                  <div>
                    <span className="text-stone-500 block font-normal text-[10px]">SHELF REFRIGERATION</span>
                    <strong className="text-farm-green">{activeModalProduct.shelfLife}</strong>
                  </div>
                  <div>
                    <span className="text-stone-500 block font-normal text-[10px]">FARM RATINGS</span>
                    <strong className="text-farm-green">★ {activeModalProduct.rating} / 5.0</strong>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <span className="text-stone-500 block font-normal text-[10px]">BREED MATURITY</span>
                    <strong className="text-farm-green">Natural Grazing</strong>
                  </div>
                </div>

              </div>

              {/* Action buttons footer */}
              <div className="bg-white px-5 py-4 border-t border-farm-accent flex items-center justify-between text-farm-green">
                <div className="flex items-baseline space-x-1">
                  <span className="text-stone-400 text-xs">Direct Price:</span>
                  <strong className="text-xl font-bold text-farm-green">₹{activeModalProduct.price}</strong>
                  <span className="text-xs text-stone-400 line-through">MRP {activeModalProduct.mrp}</span>
                </div>
                <div className="flex space-x-2">
                  <button 
                    onClick={() => setActiveModalProduct(null)}
                    className="px-4 py-2 text-farm-green hover:bg-farm-accent rounded-xl text-xs font-bold transition-colors cursor-pointer"
                  >
                    Close Specs
                  </button>
                  <button 
                    onClick={() => { addToCart(activeModalProduct, 1); setActiveModalProduct(null); }}
                    className="bg-farm-green text-white hover:brightness-110 font-bold font-baloo px-5 py-2 rounded-xl text-xs transition-colors cursor-pointer"
                  >
                    Add & Close
                  </button>
                </div>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* BASKET DRAWER / FULL CART OVERLAY */}
      <AnimatePresence>
        {isCartOpen && (
          <div className="fixed inset-0 bg-black/60 z-40 flex justify-end">
            
            {/* Clutter click closer */}
            <div className="flex-1" onClick={() => setIsCartOpen(false)} />

            {/* Cabinet body */}
            <motion.div 
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.3 }}
              className="bg-farm-cream max-w-md w-full h-full flex flex-col justify-between shadow-2xl relative border-l-4 border-farm-green font-sans text-farm-green"
            >
              
              {/* Header drawer */}
              <div className="bg-farm-green text-white px-4 py-4 flex items-center justify-between border-b border-farm-green font-baloo">
                <div className="flex items-center space-x-2">
                  <ShoppingCart className="w-5 h-5 text-farm-yolk" />
                  <h3 className="text-lg font-bold uppercase">Your Shetty's Nest Basket</h3>
                </div>
                <button 
                  onClick={() => setIsCartOpen(false)}
                  className="text-stone-300 hover:text-white font-sans text-xl font-black cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Scrollable list items */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 text-farm-green">
                {cart.length === 0 ? (
                  <div className="p-12 text-center text-stone-400">
                    <span className="text-5xl select-none block mb-2">🥚</span>
                    <p className="font-baloo text-lg font-bold text-farm-green">Basket nest is empty</p>
                    <p className="text-xs font-sans mt-1">Populate country Desi egg packs down on the shelf shelf.</p>
                  </div>
                ) : (
                  <div>
                    <h4 className="text-xs font-bold text-farm-green/80 font-sans uppercase mb-2">Cart Carton Checklist</h4>
                    <div className="divide-y divide-farm-accent">
                      {cart.map((item) => {
                        const savAmt = (item.product.mrp - item.product.price) * item.quantity;
                        return (
                          <div key={item.product.id} className="py-3 flex items-start gap-3 text-farm-green">
                            <span className="text-3xl p-1.5 bg-white border border-farm-accent rounded-xl select-none">
                              {item.product.type === "kadaknath" ? "🪺" : "🥚"}
                            </span>
                            <div className="flex-1 space-y-1">
                              <h5 className="font-baloo font-bold text-farm-green text-sm leading-none m-0 uppercase">{item.product.name}</h5>
                              <p className="text-[10px] text-stone-500 font-medium">{item.product.eggs} egg carton pack • ₹{item.product.price} each</p>
                              
                              {/* Quantity modifications */}
                              <div className="flex items-center space-x-3 pt-1">
                                <button 
                                  onClick={() => updateCartQty(item.product.id, -1)}
                                  className="w-5 h-5 bg-farm-accent rounded hover:brightness-95 flex items-center justify-center text-xs text-farm-green font-black cursor-pointer"
                                >
                                  -
                                </button>
                                <span className="text-xs font-bold font-sans text-farm-green">{item.quantity}</span>
                                <button 
                                  onClick={() => updateCartQty(item.product.id, 1)}
                                  className="w-5 h-5 bg-farm-accent rounded hover:brightness-95 flex items-center justify-center text-xs text-farm-green font-black cursor-pointer"
                                >
                                  +
                                </button>
                              </div>
                            </div>

                            {/* Prices details right */}
                            <div className="text-right">
                              <p className="font-bold text-farm-green text-sm">₹{item.product.price * item.quantity}</p>
                              <p className="text-[10px] text-stone-400 line-through">MRP ₹{item.product.mrp * item.quantity}</p>
                              <p className="text-[10px] text-emerald-850 font-black">Saved ₹{savAmt}</p>
                              <button 
                                onClick={() => removeFromCart(item.product.id)}
                                className="text-stone-400 hover:text-red-750 inline-block mt-1 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Basket Price Tally and Shipping Rules */}
              {cart.length > 0 && (
                <div className="bg-farm-accent/25 p-4 border-t border-farm-accent space-y-3 font-sans text-farm-green">
                  
                  {/* Delivery conditions notice */}
                  <div className="bg-white border-2 border-farm-accent p-2.5 rounded-lg text-xs leading-normal">
                    {cartTotal(cart) >= DELIVERY_FREE_MIN ? (
                      <p className="text-farm-green font-bold flex items-center uppercase text-[10px]">
                        <CheckCircle2 className="w-4 h-4 mr-1 text-emerald-600" /> Free Shipping activated! Subtotal has exceeded ₹500.
                      </p>
                    ) : (
                      <p className="text-farm-green font-medium flex justify-between items-center text-[10px]">
                        <span>Spend another <strong className="text-farm-orange">₹{DELIVERY_FREE_MIN - cartTotal(cart)}</strong> for FREE Shipping!</span>
                        <span className="font-bold font-mono text-[10px] bg-farm-orange/20 text-farm-orange px-1 py-0.5 rounded">₹40 Standard</span>
                      </p>
                    )}
                  </div>

                  {/* Pricing Tallies */}
                  <div className="space-y-1 text-xs text-stone-600 font-medium">
                    <div className="flex justify-between">
                      <span>Total Carton Market Rate (MRP):</span>
                      <span>₹{cartMrpTotal(cart)}</span>
                    </div>
                    <div className="flex justify-between text-emerald-800 font-bold">
                      <span>Your Shetty's Rebate Saving:</span>
                      <span>-₹{cartSavings(cart)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Direct Farm Subtotal:</span>
                      <span className="font-bold text-farm-green text-sm">₹{cartTotal(cart)}</span>
                    </div>
                    <div className="flex justify-between border-b border-farm-accent pb-1.5">
                      <span>Standard COD Delivery:</span>
                      <span>{deliveryCharge(cartTotal(cart)) === 0 ? "FREE" : `₹${deliveryCharge(cartTotal(cart))}`}</span>
                    </div>
                    <div className="flex justify-between pt-1 font-black text-farm-green">
                      <span className="text-sm uppercase font-baloo">Net Due (Cash On Delivery):</span>
                      <span className="text-lg font-mono text-farm-orange">₹{orderTotal(cartTotal(cart))}</span>
                    </div>
                  </div>

                  {/* Open Checkout drawer trigger */}
                  {!isCheckingOut ? (
                    <button 
                      onClick={() => { playHenCluck(); setIsCheckingOut(true); }}
                      className="w-full bg-farm-green text-farm-cream font-baloo font-bold text-sm tracking-wide py-2.5 rounded-xl hover:brightness-110 transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      Process COD Delivery Checkout <ArrowRight className="w-4 h-4 text-farm-yolk" />
                    </button>
                  ) : (
                    
                    /* CHECKOUT COD DELIVERY DIRECT INFO FORM */
                    <form onSubmit={handlePlaceOrder} className="pt-3 border-t-2 border-farm-accent space-y-3 font-sans text-left">
                      <h4 className="font-baloo text-base font-black text-farm-green m-0 leading-tight uppercase">Courier Registry (COD only)</h4>
                      
                      <div className="grid grid-cols-2 gap-2 text-farm-green">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-farm-green/85 uppercase">Your Name</label>
                          <input 
                            type="text" 
                            required
                            placeholder="Chethan Shetty"
                            value={shippingDetails.name}
                            onChange={(e) => setShippingDetails({...shippingDetails, name: e.target.value})}
                            className="bg-white w-full px-2 py-1.5 border border-farm-accent rounded text-xs focus:outline-none focus:ring-1 focus:ring-farm-green text-farm-green font-semibold"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-farm-green/85 uppercase">Phone (10-digit)</label>
                          <input 
                            type="tel" 
                            required
                            placeholder="9380716361"
                            value={shippingDetails.phone}
                            onChange={(e) => setShippingDetails({...shippingDetails, phone: e.target.value})}
                            className="bg-white w-full px-2 py-1.5 border border-farm-accent rounded text-xs focus:outline-none focus:ring-1 focus:ring-farm-green text-farm-green font-mono font-semibold"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-farm-green/85 uppercase">Exact Delivery Address</label>
                        <textarea 
                          rows={2}
                          required
                          placeholder="House No, Village/Street, Mudipu, Mangalore, Karnataka 574153"
                          value={shippingDetails.address}
                          onChange={(e) => setShippingDetails({...shippingDetails, address: e.target.value})}
                          className="bg-white w-full p-2 border border-farm-accent rounded text-xs focus:outline-none focus:ring-1 focus:ring-farm-green text-farm-green font-semibold"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-farm-green/85 uppercase">Delivery Instructions (Optional)</label>
                        <input 
                          type="text" 
                          placeholder="e.g., Deliver near cooperative society bank"
                          value={shippingDetails.notes}
                          onChange={(e) => setShippingDetails({...shippingDetails, notes: e.target.value})}
                          className="bg-white w-full px-2 py-1.5 border border-farm-accent rounded text-xs focus:outline-none focus:ring-1 focus:ring-farm-green text-farm-green font-semibold"
                        />
                      </div>

                      <div className="flex gap-2">
                        <button 
                          type="button" 
                          onClick={() => setIsCheckingOut(false)}
                          className="w-1/3 bg-farm-accent/60 hover:brightness-95 text-farm-green font-bold py-2 rounded-lg text-xs cursor-pointer"
                        >
                          Modify Cart
                        </button>
                        <button 
                          type="submit" 
                          disabled={checkoutSubmitting}
                          className="flex-1 bg-farm-orange hover:brightness-110 text-white font-baloo font-bold py-2 rounded-lg text-sm tracking-wide transition-colors cursor-pointer disabled:opacity-50"
                        >
                          {checkoutSubmitting ? "Dispatching Eggs..." : "Confirm COD Order! 🥚"}
                        </button>
                      </div>
                    </form>
                  )}

                </div>
              )}

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* SUCCESS CONFIRMATION MODAL STATE */}
      <AnimatePresence>
        {recentPurchasedOrder && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <motion.div 
              style={{ originY: 0.5 }}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-farm-cream max-w-lg w-full border-4 border-farm-green p-6 rounded-3xl text-center shadow-2xl relative font-sans text-farm-green"
            >
              <div className="bg-farm-green/10 text-farm-green w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border border-farm-accent select-none text-4xl shadow-inner">
                🐓
              </div>
              
              <h2 className="font-baloo text-3xl font-black text-farm-green leading-tight uppercase">Order Nest Confirmed!</h2>
              <div className="font-mono text-xs bg-white px-3 py-1.5 rounded-lg inline-block border border-farm-accent text-farm-green font-bold mt-2">
                ID: {recentPurchasedOrder.id}
              </div>

              {/* Order calculations summarized */}
              <div className="my-5 p-4 bg-farm-accent/30 border border-farm-accent rounded-xl max-w-sm mx-auto text-sm space-y-1.5 text-left font-sans text-farm-green">
                <h4 className="font-baloo font-bold text-farm-green text-xs tracking-wider uppercase mb-1">Savings Summary Receipt</h4>
                <div className="flex justify-between text-stone-700 font-medium">
                  <span>Fresh Egg subtotal:</span>
                  <span className="font-bold text-farm-green">₹{recentPurchasedOrder.subtotal}</span>
                </div>
                {recentPurchasedOrder.deliveryCharge > 0 ? (
                  <div className="flex justify-between text-stone-700 font-medium">
                    <span>Shipping charge (Standard):</span>
                    <span className="text-farm-green">₹{recentPurchasedOrder.deliveryCharge}</span>
                  </div>
                ) : (
                  <div className="flex justify-between text-farm-green font-semibold text-xs">
                    <span>Shipping fee:</span>
                    <span className="font-bold text-farm-green bg-farm-green/20 px-1 py-0.5 rounded text-[10px]">FREE SHIPPING</span>
                  </div>
                )}
                <div className="flex justify-between text-red-700 font-bold border-t border-farm-accent pt-1">
                  <span>Gross Market MRP rate:</span>
                  <span className="line-through">₹{recentPurchasedOrder.marketTotal}</span>
                </div>
                <div className="flex justify-between text-emerald-800 font-black">
                  <span>Your Net Savvy Discount:</span>
                  <span>Save ₹{recentPurchasedOrder.savings}</span>
                </div>
                <div className="flex justify-between text-farm-green font-black text-base border-t border-farm-accent pt-1.5">
                  <span className="font-baloo select-none uppercase">Amount Due (COD):</span>
                  <span className="text-farm-orange font-mono">₹{recentPurchasedOrder.total}</span>
                </div>
              </div>

              {/* Notice text */}
              <p className="text-stone-750 text-xs leading-normal max-w-sm mx-auto font-sans mb-5 font-semibold">
                Our farm rider will contact your phone registry (<strong className="text-farm-green">{recentPurchasedOrder.customer.phone}</strong>) shortly to coordinate dropoff. Keep payment ready in cash upon hand delivery.
              </p>

              {/* Success dismiss container */}
              <div className="flex gap-2 justify-center">
                <button 
                  onClick={() => { playHenCluck(); setRecentPurchasedOrder(null); setCurrentTab("orders"); }}
                  className="bg-farm-accent/[0.45] hover:brightness-95 text-farm-green font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1 cursor-pointer border border-farm-accent"
                >
                  View My Nest Orders
                </button>
                <button 
                  onClick={() => { playHenCluck(); setRecentPurchasedOrder(null); setCurrentTab("shop"); }}
                  className="bg-farm-green text-white hover:brightness-110 font-bold font-baloo px-6 py-2 rounded-xl text-sm transition-colors shadow-xs cursor-pointer"
                >
                  Return To Shop Shelf
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* FLOAT ALERTS TOAST BANNER */}
      <AnimatePresence>
        {toast && (
          <div className="fixed bottom-4 left-4 z-50 max-w-sm w-full">
            <motion.div 
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              className={`p-3 rounded-xl shadow-lg border text-xs sm:text-sm font-sans font-semibold flex items-center space-x-2 ${
                toast.type === "success" ? "bg-farm-green text-white border-farm-green shadow-xl" : 
                toast.type === "error" ? "bg-red-700 text-white border-red-800 shadow-xl" : 
                "bg-farm-green text-white border-farm-accent/30 shadow-xl"
              }`}
            >
              <span>{toast.type === "success" ? "✓" : "ℹ"}</span>
              <span className="flex-1 font-medium">{toast.message}</span>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* FOOTER */}
      <footer className="bg-farm-green border-t-2 border-farm-green text-stone-200 py-8 mt-12 font-sans text-xs">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-6 text-farm-cream">
          
          <div className="text-center sm:text-left space-y-1">
            <p className="font-extrabold font-baloo text-base text-white mb-0 uppercase tracking-wider">Egg Eaterzzzz &copy; 2026 Shetty's Poultry Farm, Mudipu</p>
            <p className="m-0 leading-relaxed max-w-sm">Direct physical COD delivery coverage for Mudipu, Mangalore, and native South Karnataka zones.</p>
          </div>

          <div className="text-center sm:text-right text-stone-200">
            <p className="font-bold text-farm-orange uppercase text-[9px] tracking-wide">Founder & Managing Proprietor</p>
            <strong className="text-white text-sm font-baloo">Chethan Shetty</strong>
            <p className="m-0 mt-1">Email: <a href="mailto:chethanshetty3054@gmail.com" className="hover:underline text-white font-semibold">chethanshetty3054@gmail.com</a></p>
            <p className="m-0 text-farm-cream">Tel: +91 9380716361</p>
          </div>

        </div>
      </footer>

    </div>
  );
}

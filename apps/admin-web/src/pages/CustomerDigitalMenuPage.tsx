import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import {
  Plus,
  Minus,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Search,
  X,
  FileText,
  ChevronUp,
  User,
  Bell,
  Award,
  QrCode,
  Copy,
  Check,
  Wifi,
  Gamepad2,
  CreditCard,
  Star,
} from 'lucide-react';
import { getActiveRestaurant, getManagedRestaurants, type RestaurantProfile } from '../config/restaurants';
import {
  fireKitchenKOT,
  getInventoryStock,
  createWaiterCall,
  getMenuItems,
  getDiningTables,
  getKitchenTickets,
  vacateAndClearTable,
  type MenuItemRecord,
  type TableState,
  type TicketStatus,
  type CartItem,
  type ItemVariant,
  type ItemModifierOption,
} from '../services/restaurantOperations';
import { ItemCustomizationModal } from '../components/ItemCustomizationModal';
import { renderQRCodeSVG } from '../utils/qrCode';

interface CustomerGuest {
  name: string;
  phone: string;
  loyaltyPoints: number;
}

const TRIVIA_QUESTIONS = [
  {
    question: 'What gives classic Dal Makhani & Butter Chicken their signature velvety texture?',
    options: ['Slow-churned White Butter & Fresh Cream', 'Sunflower Oil & Starch', 'Coconut Milk', 'Melted Cheddar'],
    correct: 0,
    fact: 'Slow simmering over clay charcoal embers with butter and kasuri methi creates the iconic velvety aroma!',
  },
  {
    question: 'Which royal city is traditionally celebrated as the birthplace of sealed Handi Dum Biryani?',
    options: ['Hyderabad', 'Goa', 'Shimla', 'Jaipur'],
    correct: 0,
    fact: 'Hyderabadi Dum Biryani seals marinated spiced meat and basmati rice with dough to lock in aromatic vapor.',
  },
  {
    question: 'What traditional high-heat cylindrical clay oven bakes bubbly Garlic Naan at 480°C?',
    options: ['Tandoor', 'Microwave', 'Air Fryer', 'Dutch Oven'],
    correct: 0,
    fact: 'Tandoors cook flatbreads in under 90 seconds by slapping rolled dough directly against scorching clay walls!',
  },
];

function getDishMetadata(item: MenuItemRecord) {
  const name = item.name.toLowerCase();
  let spiceLevel: 'Mild' | 'Medium' | 'Hot' | 'Fiery' = 'Medium';
  let allergens: string[] = [];
  let dealBadge: string | null = null;
  let sizeLabel = 'Regular';

  if (item.category === 'Beverages' || item.category === 'Desserts') {
    spiceLevel = 'Mild';
    if (name.includes('jamun') || name.includes('kheer') || name.includes('kulfi') || name.includes('shake') || name.includes('lassi')) {
      allergens.push('Dairy');
    }
    if (name.includes('jamun')) allergens.push('Gluten');
    if (name.includes('lassi') || name.includes('shake')) dealBadge = 'Buy 2 Get 10% Off';
  } else if (name.includes('paneer') || name.includes('butter') || name.includes('dal makhani') || name.includes('malai')) {
    spiceLevel = 'Medium';
    allergens.push('Dairy');
    if (name.includes('butter') || name.includes('paneer')) dealBadge = "Chef's Special";
  } else if (name.includes('tikka') || name.includes('chilli') || name.includes('kadai') || name.includes('kolhapuri') || name.includes('schezwan')) {
    spiceLevel = 'Hot';
    allergens.push('Dairy');
    dealBadge = 'Bestseller Combo';
  } else if (name.includes('naan') || name.includes('roti') || name.includes('kulcha') || name.includes('paratha')) {
    spiceLevel = 'Mild';
    allergens.push('Gluten');
    if (name.includes('butter') || name.includes('cheese') || name.includes('garlic')) allergens.push('Dairy');
  } else if (name.includes('biryani') || name.includes('pulao') || name.includes('rice')) {
    spiceLevel = 'Medium';
    allergens.push('Dairy');
    dealBadge = 'Free Raita Included';
  }

  if (item.variants && item.variants.length > 0) {
    sizeLabel = item.variants.map((v) => v.name).join(' / ');
  }

  return { spiceLevel, allergens, dealBadge, sizeLabel };
}

export const CustomerDigitalMenuPage: React.FC = () => {
  const { tableId = 'T-01' } = useParams<{ tableId: string }>();
  const [searchParams] = useSearchParams();
  const queryRestName = searchParams.get('restaurant');

  const [activeRestaurant] = useState<RestaurantProfile>(() => {
    if (queryRestName) {
      const all = getManagedRestaurants();
      const found = all.find((r) => r.name.toLowerCase() === queryRestName.toLowerCase());
      if (found) return found;
      return {
        id: 'brand-' + queryRestName.toLowerCase().replace(/[^a-z0-9]/g, ''),
        name: queryRestName,
        city: 'Pune',
        branches: 1,
        plan: 'Pro',
        status: 'Active',
        revenue: 0,
        contact: '+91 98220 00000',
        email: `guest@${queryRestName.toLowerCase().replace(/[^a-z0-9]/g, '')}.test`,
      };
    }
    return getActiveRestaurant();
  });

  const [currentTableId, setCurrentTableId] = useState<string>(tableId);
  const [showTablePicker, setShowTablePicker] = useState<boolean>(false);
  const [availableTables, setAvailableTables] = useState<TableState[]>(() =>
    getDiningTables(activeRestaurant.name)
  );
  const [menuItems, setMenuItems] = useState<MenuItemRecord[]>(() =>
    getMenuItems(activeRestaurant.name)
  );

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [dietaryFilter, setDietaryFilter] = useState<'all' | 'veg' | 'non-veg'>('all');
  const [showCartReview, setShowCartReview] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customizingItem, setCustomizingItem] = useState<MenuItemRecord | null>(null);
  const [showCustomizationModal, setShowCustomizationModal] = useState(false);
  const [notes, setNotes] = useState('');
  const [stock, setStock] = useState<Record<string, number>>(() => getInventoryStock(activeRestaurant.name));
  const [orderConfirmedTicket, setOrderConfirmedTicket] = useState<string | null>(null);
  const [liveTicketStatus, setLiveTicketStatus] = useState<TicketStatus | null>(null);

  // Customer guest session state
  const [customerGuest, setCustomerGuest] = useState<CustomerGuest | null>(() => {
    try {
      const saved = localStorage.getItem('ebiz_customer_guest');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [showCustomerLoginModal, setShowCustomerLoginModal] = useState(false);
  const [showTableQRModal, setShowTableQRModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [guestNameInput, setGuestNameInput] = useState('');
  const [guestPhoneInput, setGuestPhoneInput] = useState('');
  const [waiterCalledNotice, setWaiterCalledNotice] = useState<string | null>(null);

  // Video script interactive features state
  const [showWifiModal, setShowWifiModal] = useState(false);
  const [wifiCopied, setWifiCopied] = useState(false);

  const [showGameModal, setShowGameModal] = useState(false);
  const [triviaCurrentQ, setTriviaCurrentQ] = useState(0);
  const [triviaScore, setTriviaScore] = useState(0);
  const [triviaSelectedOption, setTriviaSelectedOption] = useState<number | null>(null);
  const [triviaFeedback, setTriviaFeedback] = useState<string | null>(null);
  const [triviaFinished, setTriviaFinished] = useState(false);

  const [showSplitPayModal, setShowSplitPayModal] = useState(false);
  const [splitGuestCount, setSplitGuestCount] = useState<number>(2);
  const [selectedTipPercent, setSelectedTipPercent] = useState<number>(10);
  const [selectedPayMethod, setSelectedPayMethod] = useState<'GOOGLE_PAY' | 'APPLE_PAY' | 'UPI' | 'CARD' | 'CASH' | 'BANK_TRANSFER'>('GOOGLE_PAY');
  const [receiptEmail, setReceiptEmail] = useState<string>('guest@example.com');
  const [emailReceiptSent, setEmailReceiptSent] = useState<boolean>(false);

  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewTags, setReviewTags] = useState<string[]>(['Delicious Food', 'Fast Service']);
  const [reviewFeedback, setReviewFeedback] = useState<string>('');
  const [reviewSubmitted, setReviewSubmitted] = useState<boolean>(false);

  const categories = ['All', 'Starters', 'Main Course', 'Breads', 'Rice', 'Beverages', 'Desserts'];

  const handleCustomerLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestNameInput.trim() || !guestPhoneInput.trim()) return;

    const guest: CustomerGuest = {
      name: guestNameInput.trim(),
      phone: guestPhoneInput.trim(),
      loyaltyPoints: 120, // 120 welcome loyalty points
    };
    setCustomerGuest(guest);
    localStorage.setItem('ebiz_customer_guest', JSON.stringify(guest));
    setShowCustomerLoginModal(false);
  };

  const handleCallWaiter = () => {
    createWaiterCall(activeRestaurant.name, {
      tableId: currentTableId,
      customerName: customerGuest?.name || 'Table Guest',
      phone: customerGuest?.phone,
      type: 'ASSISTANCE',
    });
    setWaiterCalledNotice(`Floor Captain alerted for Table ${currentTableId}! Assistance arriving shortly.`);
    setTimeout(() => setWaiterCalledNotice(null), 6000);
  };

  const handleSelectTriviaOption = (idx: number) => {
    if (triviaSelectedOption !== null) return;
    setTriviaSelectedOption(idx);
    const q = TRIVIA_QUESTIONS[triviaCurrentQ];
    const isCorrect = idx === q.correct;
    if (isCorrect) {
      setTriviaScore((s) => s + 1);
      setTriviaFeedback(`Correct! 🎯 ${q.fact}`);
    } else {
      setTriviaFeedback(`Almost! The right answer is "${q.options[q.correct]}". ${q.fact}`);
    }
  };

  const handleNextTriviaQuestion = () => {
    if (triviaCurrentQ + 1 < TRIVIA_QUESTIONS.length) {
      setTriviaCurrentQ((prev) => prev + 1);
      setTriviaSelectedOption(null);
      setTriviaFeedback(null);
    } else {
      setTriviaFinished(true);
      if (customerGuest) {
        const updated = {
          ...customerGuest,
          loyaltyPoints: customerGuest.loyaltyPoints + 25,
        };
        setCustomerGuest(updated);
        localStorage.setItem('ebiz_customer_guest', JSON.stringify(updated));
      }
    }
  };

  const handleResetTrivia = () => {
    setTriviaCurrentQ(0);
    setTriviaScore(0);
    setTriviaSelectedOption(null);
    setTriviaFeedback(null);
    setTriviaFinished(false);
  };

  const handleToggleReviewTag = (tag: string) => {
    setReviewTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    setReviewSubmitted(true);
    try {
      const existing = JSON.parse(localStorage.getItem('ebiz_customer_reviews') || '[]');
      existing.unshift({
        tableId: currentTableId,
        rating: reviewRating,
        tags: reviewTags,
        feedback: reviewFeedback,
        restaurantName: activeRestaurant.name,
        date: new Date().toISOString(),
      });
      localStorage.setItem('ebiz_customer_reviews', JSON.stringify(existing));
    } catch {}
    setTimeout(() => {
      setShowReviewModal(false);
      setReviewSubmitted(false);
    }, 2200);
  };

  const activeTableState = availableTables.find((t) => t.id === currentTableId);
  const activeOrderAmount = useMemo(() => {
    if (cart.length > 0) {
      const s = cart.reduce((acc, i) => acc + i.price * i.qty, 0);
      return s + Math.round(s * 0.05);
    }
    if (activeTableState?.activeCart && activeTableState.activeCart.length > 0) {
      const s = activeTableState.activeCart.reduce((acc, i) => acc + i.price * i.qty, 0);
      return s + Math.round(s * 0.05);
    }
    return 680; // Standard table amount for Table T-05
  }, [cart, activeTableState]);

  const tipAmount = Math.round((activeOrderAmount * selectedTipPercent) / 100);
  const totalWithTip = activeOrderAmount + tipAmount;
  const perPersonSplit = Math.ceil(totalWithTip / splitGuestCount);

  const handleProcessTablePayment = (e: React.FormEvent) => {
    e.preventDefault();
    setEmailReceiptSent(true);

    // Vacate table and clear order in real-time
    vacateAndClearTable(currentTableId, activeRestaurant.name);

    setTimeout(() => {
      setShowSplitPayModal(false);
      setEmailReceiptSent(false);
      setWaiterCalledNotice(`Payment received via ${selectedPayMethod.replace('_', ' ')}! Receipt emailed to ${receiptEmail}.`);
      setTimeout(() => setWaiterCalledNotice(null), 6000);
    }, 2500);
  };

  useEffect(() => {
    const handleStockUpdate = () => {
      setStock(getInventoryStock(activeRestaurant.name));
    };
    const handleMenuSync = () => {
      setMenuItems(getMenuItems(activeRestaurant.name));
    };
    const handleTablesSync = () => {
      setAvailableTables(getDiningTables(activeRestaurant.name));
    };
    const handleTicketStatusCheck = () => {
      if (orderConfirmedTicket) {
        const allTickets = getKitchenTickets(activeRestaurant.name);
        const match = allTickets.find(
          (t) => t.ticketNumber === orderConfirmedTicket || t.id === orderConfirmedTicket
        );
        if (match) {
          setLiveTicketStatus(match.status);
        }
      }
    };

    window.addEventListener('ebiz_inventory_updated', handleStockUpdate);
    window.addEventListener('ebiz_menu_updated', handleMenuSync);
    window.addEventListener('ebiz_tables_updated', handleTablesSync);
    window.addEventListener('ebiz_kitchen_tickets_updated', handleTicketStatusCheck);
    window.addEventListener('storage', handleMenuSync);

    return () => {
      window.removeEventListener('ebiz_inventory_updated', handleStockUpdate);
      window.removeEventListener('ebiz_menu_updated', handleMenuSync);
      window.removeEventListener('ebiz_tables_updated', handleTablesSync);
      window.removeEventListener('ebiz_kitchen_tickets_updated', handleTicketStatusCheck);
      window.removeEventListener('storage', handleMenuSync);
    };
  }, [activeRestaurant.name, orderConfirmedTicket]);

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      // Category filter
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      // Dietary filter
      if (dietaryFilter === 'veg' && !item.veg) return false;
      if (dietaryFilter === 'non-veg' && item.veg) return false;
      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        return item.name.toLowerCase().includes(query) || item.category.toLowerCase().includes(query);
      }
      return true;
    });
  }, [selectedCategory, dietaryFilter, searchQuery, menuItems]);

  const addToCart = (item: MenuItemRecord) => {
    const currentStock = stock[item.id] ?? 20;
    if (item.isAvailable === false || currentStock <= 0) return;

    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) => (i.id === item.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [
        ...prev,
        {
          id: item.id,
          name: item.name,
          price: item.price,
          qty: 1,
          category: item.category,
          station: item.station || 'KITCHEN',
        },
      ];
    });
  };

  const handleDishClick = (item: MenuItemRecord) => {
    const currentStock = stock[item.id] ?? 20;
    if (item.isAvailable === false || currentStock <= 0) return;

    if (
      (item.variants && item.variants.length > 0) ||
      (item.modifierGroups && item.modifierGroups.length > 0)
    ) {
      setCustomizingItem(item);
      setShowCustomizationModal(true);
    } else {
      addToCart(item);
    }
  };

  const handleCustomizedAddToCart = (configured: {
    item: MenuItemRecord;
    selectedVariant?: ItemVariant;
    selectedModifiers?: ItemModifierOption[];
    notes?: string;
    qty: number;
    unitPrice: number;
    totalPrice: number;
  }) => {
    const { item, selectedVariant, selectedModifiers, notes: itemNotes, qty, unitPrice } = configured;
    const modKey = (selectedModifiers || [])
      .map((m) => m.id)
      .sort()
      .join('_');
    const variantKey = selectedVariant ? selectedVariant.id : 'base';
    const cartItemId = `${item.id}:${variantKey}:${modKey}`;
    const displayName = selectedVariant ? `${item.name} (${selectedVariant.name})` : item.name;

    setCart((prev) => {
      const existing = prev.find((i) => i.id === cartItemId);
      if (existing) {
        return prev.map((i) => (i.id === cartItemId ? { ...i, qty: i.qty + qty } : i));
      }
      return [
        ...prev,
        {
          id: cartItemId,
          name: displayName,
          price: unitPrice,
          qty,
          category: item.category,
          notes: itemNotes,
          station: item.station || 'KITCHEN',
          selectedVariant,
          selectedModifiers,
        },
      ];
    });
  };

  const updateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => {
          if (i.id === id) {
            const newQty = i.qty + delta;
            return newQty > 0 ? { ...i, qty: newQty } : null;
          }
          return i;
        })
        .filter(Boolean) as typeof prev
    );
  };

  const subtotal = cart.reduce((acc, i) => acc + i.price * i.qty, 0);
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + tax;

  const handlePlaceOrder = () => {
    if (cart.length === 0) return;

    const guestLabel = customerGuest ? `${customerGuest.name} (${customerGuest.phone})` : 'Self QR Customer';

    const { ticket } = fireKitchenKOT({
      tableId: currentTableId,
      tableName: `Table ${currentTableId}`,
      items: cart,
      notes,
      covers: 2,
      waiterName: guestLabel,
      restaurantName: activeRestaurant.name,
    });
    setLiveTicketStatus('NEW');

    if (customerGuest) {
      // Award 25 loyalty points per order
      const updatedGuest: CustomerGuest = {
        ...customerGuest,
        loyaltyPoints: customerGuest.loyaltyPoints + 25,
      };
      setCustomerGuest(updatedGuest);
      localStorage.setItem('ebiz_customer_guest', JSON.stringify(updatedGuest));
    }

    setOrderConfirmedTicket(ticket.ticketNumber);
    setCart([]);
    setNotes('');
    setShowCartReview(false);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', paddingBottom: '90px' }}>
      {orderConfirmedTicket ? (
        <div style={{ padding: '24px 16px 40px', maxWidth: '480px', margin: '0 auto' }}>
          {/* Main Confirmation Card */}
          <div
            data-testid="customer-order-confirmed-card"
            style={{
              background: '#ffffff',
              borderRadius: '20px',
              padding: '28px 24px',
              textAlign: 'center',
              boxShadow: '0 10px 25px -5px rgba(0,0,0,0.06)',
              border: '1px solid #e2e8f0',
              marginBottom: '20px',
            }}
          >
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                background: '#dcfce7',
                color: '#16a34a',
                display: 'grid',
                placeItems: 'center',
                margin: '0 auto 16px',
              }}
            >
              <CheckCircle2 size={36} />
            </div>
            <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#0f172a', margin: '0 0 6px' }}>
              {liveTicketStatus === 'READY'
                ? '🍲 Food is Ready for Pickup!'
                : liveTicketStatus === 'PREPARING'
                  ? '👨‍🍳 Chef is Preparing Your Food'
                  : liveTicketStatus === 'SERVED'
                    ? '✨ Served & Dining'
                    : 'Order Dispatched to Kitchen!'}
            </h2>
            <p style={{ color: '#64748b', fontSize: '14px', margin: '0 0 16px' }}>
              Table <strong>{currentTableId}</strong> at <strong>{activeRestaurant.name}</strong>
            </p>

            {/* Live Order Stage Tracker */}
            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '14px', marginBottom: '16px', textAlign: 'left' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#0f172a' }}>Live Kitchen Status</span>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 800,
                    padding: '2px 8px',
                    borderRadius: '6px',
                    background: liveTicketStatus === 'READY' ? '#dcfce7' : '#fee2e2',
                    color: liveTicketStatus === 'READY' ? '#166534' : '#dc2626',
                  }}
                >
                  {liveTicketStatus || 'SENT TO KITCHEN'}
                </span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '4px' }}>
                <div style={{ height: '6px', borderRadius: '3px', background: '#16a34a' }} />
                <div
                  style={{
                    height: '6px',
                    borderRadius: '3px',
                    background:
                      liveTicketStatus === 'PREPARING' || liveTicketStatus === 'READY' || liveTicketStatus === 'SERVED'
                        ? '#16a34a'
                        : '#cbd5e1',
                  }}
                />
                <div
                  style={{
                    height: '6px',
                    borderRadius: '3px',
                    background: liveTicketStatus === 'READY' || liveTicketStatus === 'SERVED' ? '#16a34a' : '#cbd5e1',
                  }}
                />
                <div
                  style={{
                    height: '6px',
                    borderRadius: '3px',
                    background: liveTicketStatus === 'SERVED' ? '#16a34a' : '#cbd5e1',
                  }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: '#64748b', marginTop: '6px' }}>
                <span>Placed</span>
                <span>Cooking</span>
                <span>Ready</span>
                <span>Served</span>
              </div>
            </div>

            <div style={{ background: '#f1f5f9', borderRadius: '12px', padding: '12px', marginBottom: '16px' }}>
              <span style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', fontWeight: 800 }}>Kitchen Ticket</span>
              <div style={{ fontSize: '20px', fontWeight: 800, color: '#e52432', marginTop: '2px' }}>{orderConfirmedTicket}</div>
            </div>

            <button
              type="button"
              onClick={() => setOrderConfirmedTicket(null)}
              style={{
                width: '100%',
                background: '#0f172a',
                color: '#fff',
                border: 'none',
                padding: '12px',
                borderRadius: '12px',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              + Order More Items
            </button>
          </div>

          {/* While Your Food is Being Prepared (Video Script Features) */}
          <div
            data-testid="customer-while-waiting-section"
            style={{
              background: '#ffffff',
              borderRadius: '20px',
              padding: '20px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
            }}
          >
            <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a', margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Sparkles size={16} color="#e52432" /> While Food is Being Prepared
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px', marginBottom: '12px' }}>
              {/* Wi-Fi Card */}
              <button
                type="button"
                data-testid="btn-open-wifi"
                onClick={() => setShowWifiModal(true)}
                style={{
                  background: '#eff6ff',
                  border: '1px solid #bfdbfe',
                  borderRadius: '12px',
                  padding: '14px 12px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                }}
              >
                <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#dbeafe', color: '#2563eb', display: 'grid', placeItems: 'center' }}>
                  <Wifi size={18} />
                </div>
                <strong style={{ fontSize: '13px', color: '#1e3a8a' }}>Guest Wi-Fi</strong>
                <span style={{ fontSize: '11px', color: '#3b82f6' }}>Free 5G Access</span>
              </button>

              {/* Table Games Card */}
              <button
                type="button"
                data-testid="btn-open-trivia"
                onClick={() => setShowGameModal(true)}
                style={{
                  background: '#fdf2f8',
                  border: '1px solid #fbcfe8',
                  borderRadius: '12px',
                  padding: '14px 12px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                }}
              >
                <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#fce7f3', color: '#db2777', display: 'grid', placeItems: 'center' }}>
                  <Gamepad2 size={18} />
                </div>
                <strong style={{ fontSize: '13px', color: '#831843' }}>Play Trivia</strong>
                <span style={{ fontSize: '11px', color: '#ec4899' }}>Earn +25 Points</span>
              </button>

              {/* 1-Tap Waiter Call */}
              <button
                type="button"
                data-testid="btn-call-waiter"
                onClick={handleCallWaiter}
                style={{
                  background: '#fffbeb',
                  border: '1px solid #fef3c7',
                  borderRadius: '12px',
                  padding: '14px 12px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                }}
              >
                <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#fef3c7', color: '#d97706', display: 'grid', placeItems: 'center' }}>
                  <Bell size={18} />
                </div>
                <strong style={{ fontSize: '13px', color: '#78350f' }}>Call Waiter</strong>
                <span style={{ fontSize: '11px', color: '#d97706' }}>1-Tap Assistance</span>
              </button>

              {/* Split & Pay */}
              <button
                type="button"
                data-testid="btn-open-split-pay"
                onClick={() => setShowSplitPayModal(true)}
                style={{
                  background: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  borderRadius: '12px',
                  padding: '14px 12px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                }}
              >
                <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#dcfce7', color: '#16a34a', display: 'grid', placeItems: 'center' }}>
                  <CreditCard size={18} />
                </div>
                <strong style={{ fontSize: '13px', color: '#14532d' }}>Split &amp; Pay</strong>
                <span style={{ fontSize: '11px', color: '#16a34a' }}>Apple/Google Pay</span>
              </button>
            </div>

            {/* 1-Tap Review Banner */}
            <button
              type="button"
              data-testid="btn-open-review"
              onClick={() => setShowReviewModal(true)}
              style={{
                width: '100%',
                background: '#faf5ff',
                border: '1px solid #e9d5ff',
                borderRadius: '12px',
                padding: '12px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Star size={18} color="#9333ea" />
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '13px', fontWeight: 800, color: '#581c87' }}>Rate Your Dining Experience</div>
                  <div style={{ fontSize: '11px', color: '#7e22ce' }}>1-tap review for Sai Hotel</div>
                </div>
              </div>
              <span style={{ fontSize: '12px', fontWeight: 800, color: '#9333ea' }}>Review ▾</span>
            </button>

            {waiterCalledNotice && (
              <div
                style={{
                  marginTop: '12px',
                  padding: '10px 14px',
                  background: '#ecfdf5',
                  color: '#065f46',
                  borderRadius: '10px',
                  fontSize: '12px',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <CheckCircle2 size={16} color="#059669" />
                <span>{waiterCalledNotice}</span>
              </div>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Top Banner */}
          <div style={{ background: '#0f172a', color: '#ffffff', padding: '24px 20px 20px' }}>
            <div style={{ maxWidth: '640px', margin: '0 auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#f87171', fontSize: '12px', fontWeight: 800 }}>
                  <Sparkles size={14} /> CONTACTLESS DIGITAL MENU
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <button
                    type="button"
                    onClick={() => setShowTableQRModal(true)}
                    style={{
                      background: 'rgba(255, 255, 255, 0.15)',
                      color: '#ffffff',
                      border: '1px solid rgba(255, 255, 255, 0.25)',
                      padding: '4px 10px',
                      borderRadius: '12px',
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <QrCode size={13} /> Table QR
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowTablePicker(true)}
                    style={{
                      background: '#e52432',
                      color: '#ffffff',
                      padding: '4px 12px',
                      borderRadius: '20px',
                      fontSize: '12px',
                      fontWeight: 800,
                      border: 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                    title="Switch Table"
                  >
                    Table {currentTableId} ▾
                  </button>
                </div>
              </div>
              <h1 style={{ fontSize: '24px', fontWeight: 800, margin: '0 0 4px' }}>{activeRestaurant.name}</h1>
              <p style={{ margin: 0, fontSize: '13px', color: '#94a3b8' }}>
                {activeRestaurant.city} &bull; Order dishes directly from your table
              </p>

              {/* Quick Actions Row */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '12px', overflowX: 'auto', paddingBottom: '4px' }}>
                <button
                  type="button"
                  data-testid="banner-wifi-btn"
                  onClick={() => setShowWifiModal(true)}
                  style={{
                    background: 'rgba(255, 255, 255, 0.12)',
                    color: '#ffffff',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    padding: '5px 10px',
                    borderRadius: '8px',
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <Wifi size={12} /> Wi-Fi
                </button>
                <button
                  type="button"
                  data-testid="banner-trivia-btn"
                  onClick={() => setShowGameModal(true)}
                  style={{
                    background: 'rgba(255, 255, 255, 0.12)',
                    color: '#ffffff',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    padding: '5px 10px',
                    borderRadius: '8px',
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <Gamepad2 size={12} /> Trivia (+25 Pts)
                </button>
                <button
                  type="button"
                  data-testid="banner-waiter-btn"
                  onClick={handleCallWaiter}
                  style={{
                    background: '#f59e0b',
                    color: '#0f172a',
                    border: 'none',
                    padding: '5px 10px',
                    borderRadius: '8px',
                    fontSize: '11px',
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <Bell size={12} /> Call Waiter
                </button>
                <button
                  type="button"
                  data-testid="banner-split-pay-btn"
                  onClick={() => setShowSplitPayModal(true)}
                  style={{
                    background: 'rgba(255, 255, 255, 0.12)',
                    color: '#ffffff',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    padding: '5px 10px',
                    borderRadius: '8px',
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <CreditCard size={12} /> Split &amp; Pay
                </button>
                <button
                  type="button"
                  data-testid="banner-review-btn"
                  onClick={() => setShowReviewModal(true)}
                  style={{
                    background: 'rgba(255, 255, 255, 0.12)',
                    color: '#ffffff',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    padding: '5px 10px',
                    borderRadius: '8px',
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <Star size={12} /> Review
                </button>
              </div>

              {/* Customer Guest Loyalty & Service Row */}
              {customerGuest ? (
                <div
                  style={{
                    marginTop: '12px',
                    background: 'rgba(255, 255, 255, 0.08)',
                    padding: '8px 14px',
                    borderRadius: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '8px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '12px', color: '#f8fafc' }}>
                      👋 Welcome, <strong>{customerGuest.name}</strong>
                    </span>
                    <span
                      style={{
                        fontSize: '11px',
                        padding: '2px 8px',
                        borderRadius: '12px',
                        background: '#fef3c7',
                        color: '#92400e',
                        fontWeight: 800,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <Award size={12} /> {customerGuest.loyaltyPoints} Pts
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      localStorage.removeItem('ebiz_customer_guest');
                      setCustomerGuest(null);
                    }}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#94a3b8',
                      fontSize: '11px',
                      cursor: 'pointer',
                      textDecoration: 'underline',
                    }}
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    onClick={() => setShowCustomerLoginModal(true)}
                    style={{
                      background: 'rgba(255, 255, 255, 0.12)',
                      color: '#ffffff',
                      border: '1px solid rgba(255, 255, 255, 0.25)',
                      padding: '5px 12px',
                      borderRadius: '8px',
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                    }}
                  >
                    <User size={12} /> Sign In &bull; Claim 120 Loyalty Pts
                  </button>
                </div>
              )}

              {waiterCalledNotice && (
                <div
                  style={{
                    marginTop: '10px',
                    padding: '8px 12px',
                    background: '#ecfdf5',
                    color: '#065f46',
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <CheckCircle2 size={14} color="#059669" />
                  <span>{waiterCalledNotice}</span>
                </div>
              )}
            </div>
          </div>

      <div style={{ maxWidth: '640px', margin: '0 auto', padding: '16px' }}>
        {/* Search Bar */}
        <div style={{ position: 'relative', marginBottom: '14px' }}>
          <Search size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
          <input
            type="text"
            placeholder="Search dishes (e.g. Paneer, Biryani, Naan)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '12px 40px 12px 42px',
              borderRadius: '12px',
              border: '1px solid #cbd5e1',
              background: '#ffffff',
              fontSize: '14px',
              fontWeight: 500,
              color: '#0f172a',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              style={{
                position: 'absolute',
                right: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: '#f1f5f9',
                border: 'none',
                borderRadius: '50%',
                width: '24px',
                height: '24px',
                display: 'grid',
                placeItems: 'center',
                cursor: 'pointer',
                color: '#64748b',
              }}
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Dietary Filter & Category Controls */}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '12px', overflowX: 'auto', paddingBottom: '4px' }}>
          <div style={{ display: 'flex', background: '#e2e8f0', borderRadius: '10px', padding: '3px' }}>
            <button
              type="button"
              onClick={() => setDietaryFilter('all')}
              style={{
                border: 'none',
                padding: '6px 12px',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: 700,
                background: dietaryFilter === 'all' ? '#0f172a' : 'transparent',
                color: dietaryFilter === 'all' ? '#ffffff' : '#475569',
                cursor: 'pointer',
              }}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setDietaryFilter('veg')}
              style={{
                border: 'none',
                padding: '6px 12px',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: 700,
                background: dietaryFilter === 'veg' ? '#16a34a' : 'transparent',
                color: dietaryFilter === 'veg' ? '#ffffff' : '#475569',
                cursor: 'pointer',
              }}
            >
              🌱 Veg
            </button>
            <button
              type="button"
              onClick={() => setDietaryFilter('non-veg')}
              style={{
                border: 'none',
                padding: '6px 12px',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: 700,
                background: dietaryFilter === 'non-veg' ? '#dc2626' : 'transparent',
                color: dietaryFilter === 'non-veg' ? '#ffffff' : '#475569',
                cursor: 'pointer',
              }}
            >
              🍗 Non-Veg
            </button>
          </div>
        </div>

        {/* Category Filter Horizontal Scroll */}
        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '12px', marginBottom: '16px' }}>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              style={{
                flex: '0 0 auto',
                padding: '8px 16px',
                borderRadius: '20px',
                border: selectedCategory === cat ? '1px solid #e52432' : '1px solid #cbd5e1',
                background: selectedCategory === cat ? '#e52432' : '#ffffff',
                color: selectedCategory === cat ? '#ffffff' : '#334155',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Menu Dishes */}
        {filteredItems.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
            <p style={{ fontSize: '15px', color: '#64748b', margin: '0 0 12px' }}>No dishes found matching your selection.</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setDietaryFilter('all');
                setSelectedCategory('All');
              }}
              style={{
                background: '#f1f5f9',
                color: '#0f172a',
                border: 'none',
                padding: '8px 16px',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {filteredItems.map((item) => {
              const inStock = item.isAvailable !== false && (stock[item.id] ?? 20) > 0;
              const inCart = cart.find((i) => i.id === item.id);

              return (
                <div
                  key={item.id}
                  style={{
                    background: '#ffffff',
                    borderRadius: '14px',
                    padding: '14px 16px',
                    border: '1px solid #e2e8f0',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    opacity: inStock ? 1 : 0.6,
                    boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
                  }}
                >
                  <div style={{ flex: 1, paddingRight: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                      <span
                        style={{
                          width: '10px',
                          height: '10px',
                          borderRadius: '2px',
                          border: `2px solid ${item.veg ? '#16a34a' : '#dc2626'}`,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: item.veg ? '#16a34a' : '#dc2626' }} />
                      </span>
                      <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>{item.category}</span>
                      {!inStock && (
                        <span style={{ fontSize: '9px', fontWeight: 800, color: '#dc2626', background: '#fee2e2', padding: '1px 5px', borderRadius: '4px' }}>
                          SOLD OUT
                        </span>
                      )}
                    </div>
                    <strong style={{ fontSize: '15px', color: '#0f172a', display: 'block', marginBottom: '2px' }}>{item.name}</strong>
                    {(() => {
                      const meta = getDishMetadata(item);
                      return (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap', margin: '4px 0 6px' }}>
                          <span
                            style={{
                              fontSize: '10px',
                              fontWeight: 700,
                              padding: '2px 6px',
                              borderRadius: '4px',
                              background:
                                meta.spiceLevel === 'Hot'
                                  ? '#fee2e2'
                                  : meta.spiceLevel === 'Medium'
                                    ? '#fef3c7'
                                    : '#ecfdf5',
                              color:
                                meta.spiceLevel === 'Hot'
                                  ? '#dc2626'
                                  : meta.spiceLevel === 'Medium'
                                    ? '#b45309'
                                    : '#047857',
                            }}
                          >
                            🌶️ {meta.spiceLevel}
                          </span>
                          {meta.allergens.map((alg) => (
                            <span
                              key={alg}
                              style={{
                                fontSize: '10px',
                                fontWeight: 600,
                                padding: '2px 6px',
                                borderRadius: '4px',
                                background: '#f1f5f9',
                                color: '#475569',
                              }}
                            >
                              {alg === 'Dairy' ? '🥛 Dairy' : alg === 'Gluten' ? '🌾 Gluten' : alg}
                            </span>
                          ))}
                          {meta.dealBadge && (
                            <span
                              style={{
                                fontSize: '10px',
                                fontWeight: 800,
                                padding: '2px 6px',
                                borderRadius: '4px',
                                background: '#fdf4ff',
                                color: '#9333ea',
                              }}
                            >
                              🏷️ {meta.dealBadge}
                            </span>
                          )}
                          {meta.sizeLabel !== 'Regular' && (
                            <span
                              style={{
                                fontSize: '10px',
                                fontWeight: 600,
                                padding: '2px 6px',
                                borderRadius: '4px',
                                background: '#eff6ff',
                                color: '#2563eb',
                              }}
                            >
                              📏 {meta.sizeLabel}
                            </span>
                          )}
                        </div>
                      );
                    })()}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a' }}>₹{item.price}</span>
                      <span style={{ fontSize: '11px', color: '#94a3b8' }}>~{item.prepTimeMinutes}m</span>
                    </div>
                  </div>

                  <div>
                    {!inStock ? (
                      <span style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 600 }}>Unavailable</span>
                    ) : inCart ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#fee2e2', borderRadius: '10px', padding: '4px 8px' }}>
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, -1)}
                          style={{ border: 'none', background: '#ffffff', borderRadius: '8px', width: '32px', height: '32px', display: 'grid', placeItems: 'center', cursor: 'pointer', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}
                          aria-label={`Decrease ${item.name}`}
                        >
                          <Minus size={15} color="#e52432" strokeWidth={2.5} />
                        </button>
                        <strong style={{ minWidth: '20px', textAlign: 'center', fontSize: '14px', color: '#991b1b' }}>{inCart.qty}</strong>
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, 1)}
                          style={{ border: 'none', background: '#ffffff', borderRadius: '8px', width: '32px', height: '32px', display: 'grid', placeItems: 'center', cursor: 'pointer', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}
                          aria-label={`Increase ${item.name}`}
                        >
                          <Plus size={15} color="#e52432" strokeWidth={2.5} />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleDishClick(item)}
                        style={{
                          background:
                            (item.variants && item.variants.length > 0) ||
                            (item.modifierGroups && item.modifierGroups.length > 0)
                              ? '#d97706'
                              : '#e52432',
                          color: '#ffffff',
                          border: 'none',
                          padding: '10px 18px',
                          borderRadius: '10px',
                          fontSize: '13px',
                          fontWeight: 800,
                          cursor: 'pointer',
                          minHeight: '44px',
                          minWidth: '72px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '4px',
                          transition: 'all 0.15s ease',
                        }}
                      >
                        {(item.variants && item.variants.length > 0) ||
                        (item.modifierGroups && item.modifierGroups.length > 0) ? (
                          <>
                            <Sparkles size={13} /> Customise
                          </>
                        ) : (
                          '+ Add'
                        )}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating Bottom Cart Bar */}
      {cart.length > 0 && (
        <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: '#ffffff', borderTop: '1px solid #e2e8f0', padding: '12px 20px', boxShadow: '0 -4px 16px rgba(0,0,0,0.08)', zIndex: 40 }}>
          <div style={{ maxWidth: '640px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button
              type="button"
              onClick={() => setShowCartReview(true)}
              style={{
                background: 'transparent',
                border: 'none',
                padding: '4px 0',
                textAlign: 'left',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <div>
                <div style={{ fontSize: '12px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span>{cart.reduce((s, i) => s + i.qty, 0)} Items &bull; Table {tableId}</span>
                  <ChevronUp size={14} />
                </div>
                <strong style={{ fontSize: '18px', color: '#0f172a' }}>₹{total.toLocaleString('en-IN')}</strong>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setShowCartReview(true)}
              style={{
                background: '#e52432',
                color: '#ffffff',
                border: 'none',
                borderRadius: '12px',
                padding: '12px 22px',
                fontSize: '14px',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(229, 36, 50, 0.3)',
                minHeight: '44px',
              }}
            >
              View Order ({cart.reduce((s, i) => s + i.qty, 0)}) <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Bottom Sheet Cart Review Drawer */}
      {showCartReview && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.6)',
            zIndex: 50,
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowCartReview(false);
          }}
        >
          <div
            style={{
              background: '#ffffff',
              width: '100%',
              maxWidth: '640px',
              borderTopLeftRadius: '24px',
              borderTopRightRadius: '24px',
              padding: '24px 20px 28px',
              maxHeight: '85vh',
              overflowY: 'auto',
              boxShadow: '0 -10px 25px -5px rgba(0,0,0,0.1)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#0f172a' }}>Review Your Order</h3>
                <span style={{ fontSize: '12px', color: '#64748b' }}>Table {tableId} &bull; {activeRestaurant.name}</span>
              </div>
              <button
                type="button"
                onClick={() => setShowCartReview(false)}
                style={{
                  background: '#f1f5f9',
                  border: 'none',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  display: 'grid',
                  placeItems: 'center',
                  cursor: 'pointer',
                }}
              >
                <X size={16} color="#475569" />
              </button>
            </div>

            {/* Cart Items List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
              {cart.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 12px',
                    background: '#f8fafc',
                    borderRadius: '10px',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <strong style={{ fontSize: '14px', color: '#0f172a' }}>{item.name}</strong>
                      {item.selectedVariant && (
                        <span style={{ background: '#fef3c7', color: '#92400e', fontSize: '9px', fontWeight: 800, padding: '1px 5px', borderRadius: '4px' }}>
                          {item.selectedVariant.name}
                        </span>
                      )}
                    </div>
                    {item.selectedModifiers && item.selectedModifiers.length > 0 && (
                      <div style={{ fontSize: '11px', color: '#2563eb', fontWeight: 600, marginTop: '1px' }}>
                        + {item.selectedModifiers.map((m) => m.name).join(', ')}
                      </div>
                    )}
                    {item.notes && (
                      <div style={{ fontSize: '11px', color: '#d97706', fontStyle: 'italic', marginTop: '1px' }}>
                        Note: {item.notes}
                      </div>
                    )}
                    <span style={{ fontSize: '12px', color: '#64748b' }}>₹{item.price} &times; {item.qty} = ₹{item.price * item.qty}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={() => updateQty(item.id, -1)}
                      style={{ border: '1px solid #cbd5e1', background: '#ffffff', borderRadius: '6px', width: '28px', height: '28px', display: 'grid', placeItems: 'center', cursor: 'pointer' }}
                    >
                      <Minus size={13} color="#e52432" />
                    </button>
                    <span style={{ minWidth: '16px', textAlign: 'center', fontWeight: 700, fontSize: '13px' }}>{item.qty}</span>
                    <button
                      type="button"
                      onClick={() => updateQty(item.id, 1)}
                      style={{ border: '1px solid #cbd5e1', background: '#ffffff', borderRadius: '6px', width: '28px', height: '28px', display: 'grid', placeItems: 'center', cursor: 'pointer' }}
                    >
                      <Plus size={13} color="#e52432" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Special Instructions */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                <FileText size={14} /> Cooking Instructions / Notes (Optional)
              </label>
              <textarea
                placeholder="E.g., less spicy, extra green chutney, no onion..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  fontSize: '13px',
                  outline: 'none',
                  boxSizing: 'border-box',
                  fontFamily: 'inherit',
                }}
              />
            </div>

            {/* Price Breakdown */}
            <div style={{ background: '#f8fafc', padding: '12px 14px', borderRadius: '12px', marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#64748b', marginBottom: '4px' }}>
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#64748b', marginBottom: '8px' }}>
                <span>Taxes & GST (5%)</span>
                <span>₹{tax.toLocaleString('en-IN')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', fontWeight: 800, color: '#0f172a', borderTop: '1px dashed #cbd5e1', paddingTop: '8px' }}>
                <span>Grand Total</span>
                <span>₹{total.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setShowCartReview(false)}
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '12px',
                  border: '1px solid #cbd5e1',
                  background: '#ffffff',
                  color: '#475569',
                  fontWeight: 700,
                  fontSize: '14px',
                  cursor: 'pointer',
                  minHeight: '44px',
                }}
              >
                + Add More
              </button>
              <button
                type="button"
                onClick={handlePlaceOrder}
                style={{
                  flex: 2,
                  padding: '12px',
                  borderRadius: '12px',
                  border: 'none',
                  background: '#e52432',
                  color: '#ffffff',
                  fontWeight: 800,
                  fontSize: '14px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 12px rgba(229, 36, 50, 0.3)',
                  minHeight: '44px',
                }}
              >
                Confirm & Fire to Kitchen <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
      </>
      )}

      {/* Customer Quick Sign In Modal */}
      {showCustomerLoginModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.6)',
            zIndex: 60,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowCustomerLoginModal(false);
          }}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: '20px',
              padding: '28px 24px',
              maxWidth: '400px',
              width: '100%',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#fee2e2', color: '#e52432', display: 'grid', placeItems: 'center' }}>
                  <User size={20} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#0f172a' }}>Customer Sign In</h3>
                  <span style={{ fontSize: '12px', color: '#64748b' }}>Table {tableId} &bull; {activeRestaurant.name}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCustomerLoginModal(false)}
                style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '30px', height: '30px', display: 'grid', placeItems: 'center', cursor: 'pointer' }}
              >
                <X size={15} color="#475569" />
              </button>
            </div>

            <div style={{ background: '#fef3c7', padding: '10px 14px', borderRadius: '10px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', color: '#92400e', fontSize: '12px', fontWeight: 600 }}>
              <Award size={16} color="#d97706" />
              <span>Get <strong>120 Welcome Loyalty Points</strong> + live food cooking status tracker!</span>
            </div>

            <form onSubmit={handleCustomerLogin} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  Your Full Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Rohit Sharma"
                  value={guestNameInput}
                  onChange={(e) => setGuestNameInput(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '11px 14px',
                    borderRadius: '10px',
                    border: '1px solid #cbd5e1',
                    fontSize: '14px',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  Mobile Phone Number
                </label>
                <input
                  type="tel"
                  placeholder="e.g. 98220 12345"
                  value={guestPhoneInput}
                  onChange={(e) => setGuestPhoneInput(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '11px 14px',
                    borderRadius: '10px',
                    border: '1px solid #cbd5e1',
                    fontSize: '14px',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowCustomerLoginModal(false)}
                  style={{
                    flex: 1,
                    padding: '11px',
                    borderRadius: '10px',
                    border: '1px solid #cbd5e1',
                    background: '#ffffff',
                    color: '#475569',
                    fontWeight: 700,
                    fontSize: '13px',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    flex: 2,
                    padding: '11px',
                    borderRadius: '10px',
                    border: 'none',
                    background: '#e52432',
                    color: '#ffffff',
                    fontWeight: 800,
                    fontSize: '13px',
                    cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(229, 36, 50, 0.3)',
                  }}
                >
                  Sign In &amp; Claim 120 Pts
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Share / Scan Table QR Code Modal */}
      {showTableQRModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.75)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 60,
            padding: '20px',
          }}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: '20px',
              padding: '24px',
              maxWidth: '360px',
              width: '100%',
              textAlign: 'center',
              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.2)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div style={{ textAlign: 'left' }}>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#0f172a' }}>Table {tableId} QR Code</h3>
                <span style={{ fontSize: '12px', color: '#64748b' }}>{activeRestaurant.name} • {activeRestaurant.city}</span>
              </div>
              <button
                type="button"
                onClick={() => setShowTableQRModal(false)}
                style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'grid', placeItems: 'center', cursor: 'pointer' }}
              >
                <X size={16} color="#475569" />
              </button>
            </div>

            <div
              style={{
                background: '#ffffff',
                padding: '16px',
                borderRadius: '16px',
                border: '1px solid #e2e8f0',
                display: 'inline-block',
                margin: '10px 0 16px',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
              }}
              dangerouslySetInnerHTML={{
                __html: renderQRCodeSVG(typeof window !== 'undefined' ? window.location.href : `http://localhost:5173/menu/${tableId}`, { size: 210 }),
              }}
            />

            <p style={{ fontSize: '13px', color: '#475569', margin: '0 0 16px', lineHeight: 1.4 }}>
              Friends at your table can scan this QR code with their camera to join the table order!
            </p>

            <button
              type="button"
              onClick={() => {
                if (typeof navigator !== 'undefined' && navigator.clipboard) {
                  navigator.clipboard.writeText(window.location.href);
                  setCopiedLink(true);
                  setTimeout(() => setCopiedLink(false), 2500);
                }
              }}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                background: copiedLink ? '#ecfdf5' : '#f8fafc',
                color: copiedLink ? '#065f46' : '#0f172a',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                transition: 'all 0.15s ease',
              }}
            >
              {copiedLink ? <Check size={16} color="#10b981" /> : <Copy size={16} />}
              {copiedLink ? 'Table Menu Link Copied!' : 'Copy Table Menu Link'}
            </button>

            <button
              type="button"
              onClick={() => setShowTableQRModal(false)}
              style={{
                width: '100%',
                marginTop: '10px',
                padding: '10px',
                borderRadius: '10px',
                border: 'none',
                background: '#f1f5f9',
                color: '#475569',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Table Switcher Modal */}
      {showTablePicker && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 120,
            background: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: '20px',
              padding: '24px',
              maxWidth: '440px',
              width: '100%',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#0f172a' }}>
                  Select Dining Table
                </h3>
                <span style={{ fontSize: '12px', color: '#64748b' }}>
                  {activeRestaurant.name} • Choose your current table
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowTablePicker(false)}
                style={{ background: '#f1f5f9', border: 'none', borderRadius: '8px', padding: '6px', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', maxHeight: '280px', overflowY: 'auto', padding: '4px' }}>
              {availableTables.map((t) => {
                const isCurrent = currentTableId === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setCurrentTableId(t.id);
                      setShowTablePicker(false);
                    }}
                    style={{
                      padding: '12px 8px',
                      borderRadius: '10px',
                      border: isCurrent ? '2px solid #e52432' : '1px solid #cbd5e1',
                      background: isCurrent ? '#fee2e2' : '#ffffff',
                      color: isCurrent ? '#991b1b' : '#0f172a',
                      fontWeight: 800,
                      fontSize: '13px',
                      cursor: 'pointer',
                      textAlign: 'center',
                    }}
                  >
                    <div>{t.id}</div>
                    <div style={{ fontSize: '10px', color: '#64748b', fontWeight: 600 }}>{t.seats} seats</div>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setShowTablePicker(false)}
              style={{
                width: '100%',
                marginTop: '16px',
                padding: '10px',
                borderRadius: '10px',
                border: 'none',
                background: '#0f172a',
                color: '#ffffff',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Confirm Table
            </button>
          </div>
        </div>
      )}
      {/* Item Customization & Modifiers Modal */}
      <ItemCustomizationModal
        isOpen={showCustomizationModal}
        onClose={() => {
          setShowCustomizationModal(false);
          setCustomizingItem(null);
        }}
        item={customizingItem}
        onAddToCart={handleCustomizedAddToCart}
      />

      {/* Guest Wi-Fi Modal */}
      {showWifiModal && (
        <div
          data-testid="customer-wifi-modal"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 150,
            padding: '20px',
          }}
          onClick={() => setShowWifiModal(false)}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: '20px',
              padding: '24px',
              maxWidth: '380px',
              width: '100%',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#eff6ff', color: '#2563eb', display: 'grid', placeItems: 'center' }}>
                  <Wifi size={20} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 800, color: '#0f172a' }}>Guest Wi-Fi</h3>
                  <span style={{ fontSize: '12px', color: '#64748b' }}>{activeRestaurant.name} • 5G Speed</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowWifiModal(false)}
                style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '30px', height: '30px', display: 'grid', placeItems: 'center', cursor: 'pointer' }}
              >
                <X size={15} color="#475569" />
              </button>
            </div>

            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '16px', marginBottom: '16px' }}>
              <div style={{ marginBottom: '12px' }}>
                <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Network Name (SSID)</span>
                <div style={{ fontSize: '16px', fontWeight: 800, color: '#0f172a', marginTop: '2px' }}>SaiHotel_Guest5G</div>
              </div>
              <div>
                <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Password</span>
                <div style={{ fontSize: '16px', fontWeight: 800, color: '#2563eb', marginTop: '2px', fontFamily: 'monospace' }}>SaiGuest@2026</div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (typeof navigator !== 'undefined' && navigator.clipboard) {
                  navigator.clipboard.writeText('SaiGuest@2026');
                  setWifiCopied(true);
                  setTimeout(() => setWifiCopied(false), 2500);
                }
              }}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '10px',
                border: 'none',
                background: wifiCopied ? '#16a34a' : '#2563eb',
                color: '#ffffff',
                fontWeight: 800,
                fontSize: '13px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                marginBottom: '10px',
              }}
            >
              {wifiCopied ? <Check size={16} /> : <Copy size={16} />}
              {wifiCopied ? 'Password Copied to Clipboard!' : 'Copy Wi-Fi Password'}
            </button>

            <p style={{ margin: 0, fontSize: '11px', color: '#94a3b8', textAlign: 'center' }}>
              Ultra-fast fiber internet &bull; No login portal required
            </p>
          </div>
        </div>
      )}

      {/* Foodie Trivia Challenge Modal */}
      {showGameModal && (
        <div
          data-testid="customer-game-modal"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 150,
            padding: '20px',
          }}
          onClick={() => setShowGameModal(false)}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: '20px',
              padding: '24px',
              maxWidth: '440px',
              width: '100%',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#fce7f3', color: '#db2777', display: 'grid', placeItems: 'center' }}>
                  <Gamepad2 size={20} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 800, color: '#0f172a' }}>Foodie Table Trivia</h3>
                  <span style={{ fontSize: '12px', color: '#64748b' }}>Table {currentTableId} • Challenge &amp; Earn +25 Pts</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGameModal(false)}
                style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '30px', height: '30px', display: 'grid', placeItems: 'center', cursor: 'pointer' }}
              >
                <X size={15} color="#475569" />
              </button>
            </div>

            {!triviaFinished ? (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#64748b', fontWeight: 700, marginBottom: '6px' }}>
                  <span>Question {triviaCurrentQ + 1} of {TRIVIA_QUESTIONS.length}</span>
                  <span>Score: {triviaScore} Pts</span>
                </div>

                <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '14px' }}>
                  <p style={{ margin: 0, fontSize: '14px', fontWeight: 800, color: '#0f172a' }}>
                    {TRIVIA_QUESTIONS[triviaCurrentQ].question}
                  </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                  {TRIVIA_QUESTIONS[triviaCurrentQ].options.map((opt, idx) => {
                    const isSelected = triviaSelectedOption === idx;
                    const isCorrect = idx === TRIVIA_QUESTIONS[triviaCurrentQ].correct;
                    let bg = '#ffffff';
                    let border = '1px solid #cbd5e1';
                    let color = '#0f172a';

                    if (triviaSelectedOption !== null) {
                      if (isCorrect) {
                        bg = '#dcfce7';
                        border = '1px solid #16a34a';
                        color = '#14532d';
                      } else if (isSelected) {
                        bg = '#fee2e2';
                        border = '1px solid #ef4444';
                        color = '#991b1b';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectTriviaOption(idx)}
                        disabled={triviaSelectedOption !== null}
                        style={{
                          padding: '12px 14px',
                          borderRadius: '10px',
                          border,
                          background: bg,
                          color,
                          fontSize: '13px',
                          fontWeight: 700,
                          textAlign: 'left',
                          cursor: triviaSelectedOption === null ? 'pointer' : 'default',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                        }}
                      >
                        <span>{opt}</span>
                        {triviaSelectedOption !== null && isCorrect && <Check size={16} color="#16a34a" />}
                      </button>
                    );
                  })}
                </div>

                {triviaFeedback && (
                  <div style={{ background: '#ecfdf5', padding: '10px 12px', borderRadius: '10px', fontSize: '12px', color: '#065f46', fontWeight: 600, marginBottom: '14px' }}>
                    {triviaFeedback}
                  </div>
                )}

                {triviaSelectedOption !== null && (
                  <button
                    type="button"
                    onClick={handleNextTriviaQuestion}
                    style={{
                      width: '100%',
                      padding: '12px',
                      borderRadius: '10px',
                      border: 'none',
                      background: '#e52432',
                      color: '#ffffff',
                      fontWeight: 800,
                      fontSize: '13px',
                      cursor: 'pointer',
                    }}
                  >
                    {triviaCurrentQ + 1 < TRIVIA_QUESTIONS.length ? 'Next Question →' : 'Complete Challenge & Claim +25 Pts'}
                  </button>
                )}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '12px 0' }}>
                <div style={{ fontSize: '40px', marginBottom: '8px' }}>🎉</div>
                <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a', margin: '0 0 6px' }}>Trivia Master!</h3>
                <p style={{ fontSize: '13px', color: '#64748b', margin: '0 0 16px' }}>
                  You scored <strong>{triviaScore} / {TRIVIA_QUESTIONS.length}</strong>! We've credited <strong>+25 Loyalty Points</strong> to Table {currentTableId}.
                </p>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={handleResetTrivia}
                    style={{ flex: 1, padding: '11px', borderRadius: '10px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#475569', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}
                  >
                    Play Again
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowGameModal(false)}
                    style={{ flex: 1, padding: '11px', borderRadius: '10px', border: 'none', background: '#0f172a', color: '#ffffff', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Table-Side Split Bill, Tip & Pay Modal */}
      {showSplitPayModal && (
        <div
          data-testid="customer-split-pay-modal"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 150,
            padding: '20px',
          }}
          onClick={() => setShowSplitPayModal(false)}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: '20px',
              padding: '24px',
              maxWidth: '460px',
              width: '100%',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#dcfce7', color: '#16a34a', display: 'grid', placeItems: 'center' }}>
                  <CreditCard size={20} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 800, color: '#0f172a' }}>Table Split &amp; Pay</h3>
                  <span style={{ fontSize: '12px', color: '#64748b' }}>Table {currentTableId} • {activeRestaurant.name}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSplitPayModal(false)}
                style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '30px', height: '30px', display: 'grid', placeItems: 'center', cursor: 'pointer' }}
              >
                <X size={15} color="#475569" />
              </button>
            </div>

            {emailReceiptSent ? (
              <div style={{ textAlign: 'center', padding: '24px 12px' }}>
                <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: '#dcfce7', color: '#16a34a', display: 'grid', placeItems: 'center', margin: '0 auto 12px' }}>
                  <CheckCircle2 size={32} />
                </div>
                <h4 style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a', margin: '0 0 6px' }}>Payment &amp; Receipt Complete!</h4>
                <p style={{ fontSize: '13px', color: '#64748b', margin: '0 0 16px' }}>
                  Paid ₹{totalWithTip} via <strong>{selectedPayMethod.replace('_', ' ')}</strong>.<br />
                  Digital GST tax invoice emailed to <strong>{receiptEmail}</strong>.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setShowSplitPayModal(false);
                    setEmailReceiptSent(false);
                  }}
                  style={{ padding: '10px 20px', borderRadius: '10px', border: 'none', background: '#0f172a', color: '#ffffff', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleProcessTablePayment} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {/* Bill Summary */}
                <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#64748b', marginBottom: '4px' }}>
                    <span>Table Food Total (incl. 5% GST)</span>
                    <strong>₹{activeOrderAmount}</strong>
                  </div>
                  {tipAmount > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#16a34a', marginBottom: '4px' }}>
                      <span>Staff Tip ({selectedTipPercent}%)</span>
                      <strong>+₹{tipAmount}</strong>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', fontWeight: 800, color: '#0f172a', borderTop: '1px dashed #cbd5e1', paddingTop: '8px', marginTop: '4px' }}>
                    <span>Total Amount</span>
                    <span style={{ color: '#e52432' }}>₹{totalWithTip}</span>
                  </div>
                </div>

                {/* Split Bill Counter */}
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                    Split Between Guests
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '6px' }}>
                    {[1, 2, 3, 4, 5].map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => setSplitGuestCount(cnt)}
                        style={{
                          padding: '8px',
                          borderRadius: '8px',
                          border: splitGuestCount === cnt ? '2px solid #e52432' : '1px solid #cbd5e1',
                          background: splitGuestCount === cnt ? '#fee2e2' : '#ffffff',
                          color: splitGuestCount === cnt ? '#991b1b' : '#334155',
                          fontWeight: 800,
                          fontSize: '12px',
                          cursor: 'pointer',
                        }}
                      >
                        {cnt} {cnt === 1 ? 'Guest' : 'Guests'}
                      </button>
                    ))}
                  </div>
                  <div style={{ marginTop: '6px', fontSize: '12px', color: '#2563eb', fontWeight: 700, background: '#eff6ff', padding: '6px 10px', borderRadius: '6px' }}>
                    Each Guest Pays: ₹{perPersonSplit}
                  </div>
                </div>

                {/* Tip Selector */}
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                    Add Tip for Staff
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '6px' }}>
                    {[0, 5, 10, 15, 20].map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => setSelectedTipPercent(pct)}
                        style={{
                          padding: '6px',
                          borderRadius: '8px',
                          border: selectedTipPercent === pct ? '2px solid #16a34a' : '1px solid #cbd5e1',
                          background: selectedTipPercent === pct ? '#dcfce7' : '#ffffff',
                          color: selectedTipPercent === pct ? '#166534' : '#334155',
                          fontWeight: 700,
                          fontSize: '12px',
                          cursor: 'pointer',
                        }}
                      >
                        {pct === 0 ? 'No Tip' : `${pct}%`}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Payment Mode */}
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                    Payment Mode
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
                    {[
                      { id: 'GOOGLE_PAY', label: 'Google Pay' },
                      { id: 'APPLE_PAY', label: 'Apple Pay' },
                      { id: 'UPI', label: 'UPI / QR' },
                      { id: 'CARD', label: 'Card' },
                      { id: 'CASH', label: 'Cash' },
                      { id: 'BANK_TRANSFER', label: 'IMPS' },
                    ].map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSelectedPayMethod(m.id as any)}
                        style={{
                          padding: '8px 4px',
                          borderRadius: '8px',
                          border: selectedPayMethod === m.id ? '2px solid #0f172a' : '1px solid #cbd5e1',
                          background: selectedPayMethod === m.id ? '#0f172a' : '#ffffff',
                          color: selectedPayMethod === m.id ? '#ffffff' : '#334155',
                          fontWeight: 700,
                          fontSize: '11px',
                          cursor: 'pointer',
                          textAlign: 'center',
                        }}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Email Receipt */}
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Instant Email Receipt
                  </label>
                  <input
                    type="email"
                    value={receiptEmail}
                    onChange={(e) => setReceiptEmail(e.target.value)}
                    required
                    placeholder="e.g. guest@example.com"
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      fontSize: '13px',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                <button
                  type="submit"
                  data-testid="btn-submit-split-pay"
                  style={{
                    padding: '12px',
                    borderRadius: '10px',
                    border: 'none',
                    background: '#e52432',
                    color: '#ffffff',
                    fontWeight: 800,
                    fontSize: '14px',
                    cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(229, 36, 50, 0.3)',
                  }}
                >
                  Pay ₹{totalWithTip} &amp; Email Receipt
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* 1-Tap Review Modal */}
      {showReviewModal && (
        <div
          data-testid="customer-review-modal"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 150,
            padding: '20px',
          }}
          onClick={() => setShowReviewModal(false)}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: '20px',
              padding: '24px',
              maxWidth: '400px',
              width: '100%',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#faf5ff', color: '#9333ea', display: 'grid', placeItems: 'center' }}>
                  <Star size={20} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 800, color: '#0f172a' }}>1-Tap Review</h3>
                  <span style={{ fontSize: '12px', color: '#64748b' }}>Rate Sai Hotel Table {currentTableId}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowReviewModal(false)}
                style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '30px', height: '30px', display: 'grid', placeItems: 'center', cursor: 'pointer' }}
              >
                <X size={15} color="#475569" />
              </button>
            </div>

            {reviewSubmitted ? (
              <div style={{ textAlign: 'center', padding: '20px 10px' }}>
                <div style={{ fontSize: '36px', marginBottom: '8px' }}>⭐</div>
                <h4 style={{ fontSize: '17px', fontWeight: 800, color: '#0f172a', margin: '0 0 6px' }}>Thank You for Your Review!</h4>
                <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>Your feedback helps Sai Hotel deliver the finest dining hospitality.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmitReview} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {/* Star Rating */}
                <div style={{ textAlign: 'center', padding: '8px 0' }}>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '6px' }}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '4px' }}
                      >
                        <Star size={30} color={star <= reviewRating ? '#f59e0b' : '#cbd5e1'} fill={star <= reviewRating ? '#f59e0b' : 'none'} />
                      </button>
                    ))}
                  </div>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: '#f59e0b' }}>
                    {reviewRating === 5 ? 'Exceptional! 🌟' : reviewRating === 4 ? 'Great Service 👍' : 'Good 👌'}
                  </span>
                </div>

                {/* Sentiment Tags */}
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                    What did you like most?
                  </label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {['Delicious Food', 'Fast Service', 'Spotless Ambience', 'Polite Staff', 'Value for Money'].map((tag) => {
                      const isSelected = reviewTags.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => handleToggleReviewTag(tag)}
                          style={{
                            padding: '6px 10px',
                            borderRadius: '16px',
                            border: isSelected ? '1px solid #9333ea' : '1px solid #cbd5e1',
                            background: isSelected ? '#faf5ff' : '#ffffff',
                            color: isSelected ? '#7e22ce' : '#475569',
                            fontSize: '11px',
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          {isSelected ? '✓ ' : ''}{tag}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Feedback Textarea */}
                <textarea
                  placeholder="Share a comment with the Chef &amp; Manager (optional)..."
                  value={reviewFeedback}
                  onChange={(e) => setReviewFeedback(e.target.value)}
                  rows={2}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '10px',
                    border: '1px solid #cbd5e1',
                    fontSize: '13px',
                    outline: 'none',
                    boxSizing: 'border-box',
                    fontFamily: 'inherit',
                  }}
                />

                <button
                  type="submit"
                  data-testid="btn-submit-review"
                  style={{
                    padding: '12px',
                    borderRadius: '10px',
                    border: 'none',
                    background: '#9333ea',
                    color: '#ffffff',
                    fontWeight: 800,
                    fontSize: '13px',
                    cursor: 'pointer',
                  }}
                >
                  Submit 1-Tap Review
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerDigitalMenuPage;
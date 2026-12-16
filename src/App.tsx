/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { ShoppingCart, User, Search, MapPin, Heart, Menu, Phone, ChevronRight, ChevronLeft, X, Minus, Plus, CreditCard, Truck, CheckCircle, ChevronDown } from 'lucide-react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { supabase } from './lib/supabase';
import HomePage from './pages/HomePage';
import CatalogPage from './pages/CatalogPage';
import ProductPage from './pages/ProductPage';
import LegalPage, { SELLER } from './pages/LegalPage';
import { MyOrdersPage, AdminOrdersPage, PaymentInfo } from './pages/OrdersPages';
import { postnina, tezaKosarice, BREZPLACNA_NAD, CENIK_POSTNINE } from './lib/postnina';

const CONSENT_TEXT = "Želim prejemati e-novice Nakimera's o novostih, akcijah in ponudbah. Odjava je mogoča kadar koli.";
async function subscribe(email: string, ime?: string) {
  const { data, error } = await supabase.rpc('prijava_novice', { p_email: email, p_ime: ime || '', p_vir: 'nakimeras', p_soglasje: CONSENT_TEXT + ' (' + location.pathname + ')' });
  return !error && data === true;
}

const BRANDS = [
  { name: 'Royal Canin', logo: 'https://images.unsplash.com/photo-1516589178581-6cd72166946e?auto=format&fit=crop&q=80&w=150&h=80' },
  { name: 'Acana', logo: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&q=80&w=150&h=80' },
  { name: 'Orijen', logo: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&q=80&w=150&h=80' },
  { name: 'N&D', logo: 'https://images.unsplash.com/photo-1585845012574-e85df6def852?auto=format&fit=crop&q=80&w=150&h=80' },
  { name: 'Monge', logo: 'https://images.unsplash.com/photo-1576201836106-db1758fd1c97?auto=format&fit=crop&q=80&w=150&h=80' },
];

export default function App() {
  const [activeMenu, setActiveMenu] = useState<boolean>(false);
  const [openCat, setOpenCat] = useState<string | null>(null);
  const [openNd, setOpenNd] = useState(false);
  const [showCallForm, setShowCallForm] = useState<boolean>(false);
  const [showDeliveryModal, setShowDeliveryModal] = useState<boolean>(false);
  const [showContactModal, setShowContactModal] = useState<boolean>(false);
  const [showClubModal, setShowClubModal] = useState<boolean>(false);
  const [newsOptIn, setNewsOptIn] = useState(false);
  const [termsOk, setTermsOk] = useState(false);
  const [clubDone, setClubDone] = useState(false);
  const [footEmail, setFootEmail] = useState('');
  const [footOk, setFootOk] = useState(false);
  const [footState, setFootState] = useState<'' | 'ok' | 'err' | 'busy'>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const catalogRef = useRef<HTMLDivElement>(null);

  // Filter State removed
  
  // Auth State
  const [user, setUser] = useState<any>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Wishlist State
  const [wishlistIds, setWishlistIds] = useState<number[]>([]);
  
  // Cart State
  const [cart, setCart] = useState<{product: any, quantity: number}[]>([]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);

  // Checkout State
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState(1);
  const [orderResult, setOrderResult] = useState<any>(null);
  const [orderError, setOrderError] = useState('');
  const [checkoutData, setCheckoutData] = useState({
    imePriimek: '',
    email: '',
    telefon: '',
    ulica: '',
    postnaSt: '',
    mesto: '',
    nacinPlacila: 'nakazilo',
    kartica: {
      stevilka: '',
      ime: '',
      datum: '',
      cvv: ''
    }
  });
  const [isOrderSubmitting, setIsOrderSubmitting] = useState(false);
  
  // Products State
  const [products, setProducts] = useState<any[]>([]);

  const fetchProducts = async () => {
    const all: any[] = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await supabase.from('products').select('*, product_variants(*)').order('name', { ascending: true }).range(from, from + 999);
      if (error || !data) break;
      all.push(...data);
      if (data.length < 1000) break;
    }
    for (const p of all) { p.variants = (p.product_variants || []).sort((a: any, b: any) => (Number(a.teza_kg) || 0) - (Number(b.teza_kg) || 0) || a.price - b.price); delete p.product_variants; }
    if (all.length > 0) setProducts(all);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const loadWishlist = async (userId: string) => {
    const { data, error } = await supabase.from('wishlist').select('product_id').eq('user_id', userId);
    if (data && !error) {
      setWishlistIds(data.map(item => item.product_id));
    }
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (currentUser) loadWishlist(currentUser.id);
      else setWishlistIds([]);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (currentUser) loadWishlist(currentUser.id);
      else setWishlistIds([]);
    });

    return () => subscription.unsubscribe();
  }, []);

  const toggleWishlist = async (productId: number) => {
    if (!user) {
      alert('Prosimo prijavite se za shranjevanje priljubljenih izdelkov');
      setShowAuthModal(true);
      return;
    }

    if (wishlistIds.includes(productId)) {
      // Remove from wishlist
      setWishlistIds(prev => prev.filter(id => id !== productId));
      await supabase.from('wishlist').delete().eq('user_id', user.id).eq('product_id', productId);
    } else {
      // Add to wishlist
      setWishlistIds(prev => [...prev, productId]);
      await supabase.from('wishlist').insert([{ user_id: user.id, product_id: productId }]);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');
    
    try {
      if (authMode === 'register') {
        const { error } = await supabase.auth.signUp({ email: authEmail, password: authPassword });
        if (error) throw error;
        alert('Preverite svoj e-poštni predal za potrditveno povezavo!');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: authEmail, password: authPassword });
        if (error) throw error;
        setShowAuthModal(false);
      }
    } catch (err: any) {
      setAuthError(err.message || 'Prišlo je do napake.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({ provider: 'google' });
      if (error) throw error;
    } catch (err: any) {
      setAuthError(err.message || 'Prišlo je do napake.');
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setShowAuthModal(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredProducts = products.filter(product => 
    product.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    product.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.sifra?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const navigate = useNavigate();
  const addToCart = (product: any) => {
    if (product.ima_variante && !product.variant_id) { navigate(`/izdelek/${product.id}`); return; }
    const k = product.ckey ?? product.id;
    setCart(prev => {
      const existing = prev.find(item => (item.product.ckey ?? item.product.id) === k);
      if (existing) {
        return prev.map(item => (item.product.ckey ?? item.product.id) === k ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const updateCartQuantity = (productId: any, delta: number) => {
    setCart(prev => prev.map(item => {
      if ((item.product.ckey ?? item.product.id) === productId) {
        const newQ = item.quantity + delta;
        return { ...item, quantity: newQ > 0 ? newQ : 0 };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const cartTotalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotalPrice = cart.reduce((acc, item) => acc + (parseFloat(item.product.price) * item.quantity), 0);
  const cartWeight = tezaKosarice(cart);
  const cartShippingCost = postnina(cartWeight, cartTotalPrice);
  const cartCodFee = 0;
  const cartFinalPrice = cartTotalPrice + cartShippingCost + cartCodFee;

  const isAdmin = user?.email === 'roki.furman@gmail.com';
  const closeCheckout = () => { setIsCheckoutOpen(false); setCheckoutStep(1); setOrderResult(null); setOrderError(''); };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsOrderSubmitting(true);
    setOrderError('');
    try {
      const { data: res, error } = await supabase.rpc('oddaj_narocilo', { p: {
        ime: checkoutData.imePriimek, email: checkoutData.email, telefon: checkoutData.telefon,
        ulica: checkoutData.ulica, posta: checkoutData.postnaSt, mesto: checkoutData.mesto,
        nacin_placila: checkoutData.nacinPlacila,
        postavke: cart.map(item => ({ id: item.product.id, variant_id: item.product.variant_id ?? null, kolicina: item.quantity })),
      } });
      if (error || !res) throw new Error(error?.message || 'Napaka');
      const itemsHtml = (res.postavke as any[]).map(p => `${p.kolicina}x ${p.ime} (${p.sifra}) - ${Number(p.znesek).toFixed(2)} €`).join('\n');
      fetch("https://api.web3forms.com/submit", {
        method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: "83434ec2-c44f-4b24-aa48-db94887c1932",
          subject: `Novo naročilo ${res.stevilka} - Nakimera's (nakazilo, ${Number(res.skupaj).toFixed(2)} €)`,
          stevilka: res.stevilka, imePriimek: checkoutData.imePriimek, email: checkoutData.email, telefon: checkoutData.telefon,
          dostava: `${checkoutData.ulica}, ${checkoutData.postnaSt} ${checkoutData.mesto}`,
          nacinPlacila: `Nakazilo (referenca ${res.referenca})`, dostava_opis: `${res.dostava_opis} – ${Number(res.dostava).toFixed(2)} €`,
          eNovice: newsOptIn ? 'DA' : 'ne', izdelki: itemsHtml,
          skupniZnesek: Number(res.skupaj).toFixed(2) + " €",
          pregled: "https://nakimeras.com/admin",
        }),
      }).catch(() => {});
      if (newsOptIn) subscribe(checkoutData.email, checkoutData.imePriimek);
      setOrderResult({ ...res, nacin: checkoutData.nacinPlacila, ime: checkoutData.imePriimek, ulica: checkoutData.ulica, posta: checkoutData.postnaSt, mesto: checkoutData.mesto, email: checkoutData.email });
      setCart([]);
      setCheckoutStep(4);
    } catch (err: any) {
      setOrderError(/ponudbi/.test(err?.message || '') ? 'Eden od izdelkov ni več v ponudbi. Odstranite ga iz košarice in poskusite znova.' : 'Naročila ni bilo mogoče oddati. Poskusite znova ali nas pokličite na ' + SELLER.phone + '.');
    } finally {
      setIsOrderSubmitting(false);
    }
  }

  const handleCallRequestSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const formData = new FormData(e.currentTarget);
    const object = Object.fromEntries(formData);
    const json = JSON.stringify({
      access_key: "83434ec2-c44f-4b24-aa48-db94887c1932",
      subject: "Nova zahteva za klic - Nakimera's",
      ...object
    });

    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: json
      });
      const data = await res.json();
      if (data.success) {
        alert("Vaša zahteva je bila poslana! Pokličemo vas kmalu.");
        setShowCallForm(false);
      } else {
        alert("Prišlo je do napake. Poskusite znova.");
      }
    } catch (error) {
      alert("Prišlo je do napake. Poskusite znova.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-sans bg-brand-light">
      
      {/* Top Bar (White) */}
      <div className="bg-white py-2 px-4 text-[13px] text-gray-600 border-b border-gray-100 hidden md:block">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex gap-6">
            <a href="#" onClick={(e) => { e.preventDefault(); setShowDeliveryModal(true); }} className="hover:text-brand-olive transition-colors">Dostava in plačilo</a>
            <a href="#" onClick={(e) => { e.preventDefault(); setShowContactModal(true); }} className="hover:text-brand-olive transition-colors">Kontakt</a>
            <a href="#" onClick={(e) => { e.preventDefault(); setShowClubModal(true); }} className="text-brand-orange font-medium flex items-center gap-1 hover:opacity-80 transition-opacity">Nakimera's Club <Heart size={12} fill="currentColor" /></a>
          </div>
          <div className="flex items-center gap-6 font-medium text-brand-brown">
            <span className="text-lg tracking-wide">+386 (0)31 282 891</span>
            <button onClick={() => setShowCallForm(true)} className="flex items-center gap-1 hover:text-brand-orange text-sm font-normal cursor-pointer">
              <Phone size={14}/> Zahtevaj klic
            </button>
          </div>
        </div>
      </div>

      {/* Header (Beige) */}
      <header className="bg-brand-beige py-3 md:py-6 relative z-30">
        <div className="max-w-7xl mx-auto px-4 flex flex-wrap md:flex-nowrap items-center justify-between gap-x-4 gap-y-3 md:gap-8">
          
          {/* Custom Logo Replacement matching the user's uploaded logo */}
          <Link to="/" className="flex-shrink-0 flex flex-col items-center cursor-pointer group">
            <img src="/nakimeras-logo.png" alt="Nakimera's Logo" className="max-h-[56px] md:max-h-[80px] w-auto object-contain group-hover:scale-105 transition-transform duration-300" />
          </Link>

          {/* Location & Free Shipping Info above search */}
          <div className="order-last md:order-none w-full md:w-auto md:flex-1 flex flex-col gap-2 max-w-3xl md:ml-4">
            <div className="text-xs text-brand-brown/80 hidden md:flex gap-4 ml-4 font-medium">
              <span>Brezplačna dostava nad {BREZPLACNA_NAD} €</span>
            </div>
            
            {/* Search Bar */}
            <div className="relative w-full group" ref={searchRef}>
              <input 
                type="text" 
                placeholder="Iskanje izdelkov za vašega ljubljenčka..." 
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsSearchOpen(true);
                }}
                onFocus={() => setIsSearchOpen(true)}
                className="w-full pl-5 pr-12 py-3.5 rounded-full bg-white border border-transparent focus:border-brand-olive/30 focus:outline-none shadow-sm text-sm transition-all text-brand-brown"
              />
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 group-hover:text-brand-olive transition-colors cursor-pointer" size={20} />
              
              {/* Search Results Dropdown */}
              {isSearchOpen && searchQuery.length > 0 && (
                <div className="absolute top-full mt-2 left-0 w-full bg-white rounded-2xl shadow-xl border border-gray-100 py-3 z-50 max-h-[400px] overflow-y-auto">
                  {filteredProducts.length > 0 ? (
                    filteredProducts.map(product => (
                      <Link key={product.id} to={`/izdelek/${product.id}`} className="flex items-center gap-4 px-4 py-3 hover:bg-brand-beige transition-colors border-b border-gray-50 last:border-0" onClick={() => setIsSearchOpen(false)}>
                         <img src={product.image_url || "/nakimeras-logo.png"} alt={product.name} className="w-12 h-12 object-cover rounded-md" />
                         <div className="flex-1">
                           <h4 className="text-sm font-medium text-brand-brown">{product.name}</h4>
                           <p className="text-xs text-gray-500 line-clamp-1">{product.description}</p>
                         </div>
                         <div className="flex items-center gap-4">
                           <span className="text-brand-orange font-bold text-sm whitespace-nowrap">{typeof product.price === 'number' ? product.price.toFixed(2) : Number(product.price).toFixed(2)} €</span>
                           <button 
                              onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleWishlist(product.id); }} 
                              className="text-gray-300 hover:text-brand-orange transition-colors cursor-pointer"
                           >
                              <Heart size={18} fill={wishlistIds.includes(product.id) ? 'currentColor' : 'none'} className={wishlistIds.includes(product.id) ? 'text-brand-orange' : ''} />
                           </button>
                         </div>
                      </Link>
                    ))
                  ) : (
                    <div className="px-5 py-4 text-sm text-gray-500 text-center">Ni rezultatov za vaše iskanje</div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* User Actions */}
          <div className="flex items-center gap-4 md:gap-6 text-brand-brown shrink-0">
            <button onClick={() => setShowAuthModal(true)} className="hover:text-brand-orange transition-colors" aria-label="Profil"><User size={24} strokeWidth={1.5} /></button>
            <button className="hover:text-brand-orange transition-colors relative" aria-label="Priljubljene">
               <Heart size={24} strokeWidth={1.5} />
               {wishlistIds.length > 0 && (
                 <span className="absolute -top-2 -right-2 bg-brand-orange text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                   {wishlistIds.length}
                 </span>
               )}
            </button>
            
            <button 
              onClick={() => setIsCartOpen(true)}
              className="flex items-center gap-3 bg-white px-3 md:px-5 py-2.5 md:py-3 rounded-full shadow-sm hover:shadow-md hover:text-brand-olive transition-all border border-brand-beige group relative"
            >
              <span className="hidden sm:inline text-sm font-medium">Košarica {cartTotalItems > 0 ? `(${cartTotalItems})` : 'je prazna'}</span>
              <ShoppingCart size={22} strokeWidth={1.5} className="group-hover:scale-110 transition-transform" />
              {cartTotalItems > 0 && (
                 <span className="absolute -top-2 -right-2 bg-brand-orange text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                   {cartTotalItems}
                 </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Navigation (White) */}
      <nav className="bg-white border-b border-gray-100 shadow-sm relative z-20">
        <div className="max-w-7xl mx-auto px-4 flex items-center gap-4 md:gap-8">
          
          {/* Catalog Button */}
          <Link 
            to="/katalog"
            className="shrink-0 flex items-center gap-3 bg-brand-olive text-white px-5 md:px-8 py-3 md:py-4 rounded-b-xl hover:bg-brand-olive-hover transition-colors font-medium relative -top-1 shadow-md"
            onMouseEnter={() => setActiveMenu(true)}
            onMouseLeave={() => setActiveMenu(false)}
          >
            <span className="text-lg">Katalog</span>
            <Menu size={20} />
          </Link>

          {/* Mega Menu Dropdown */}
          {activeMenu && (
            <div 
              className="absolute top-[100%] left-4 w-72 max-w-[calc(100vw-2rem)] bg-white shadow-xl rounded-b-xl border border-gray-100 py-4 z-50 text-brand-brown"
              onMouseEnter={() => setActiveMenu(true)}
              onMouseLeave={() => setActiveMenu(false)}
            >
              {[['psi','Psi','dog'],['macke','Mačke','cat'],['male_zivali','Male živali','small_animal'],['ptice','Ptice','bird'],['teraristika','Teraristika','reptile'],['akvaristika','Akvaristika','fish']].filter(c => products.some(p => p.category === c[2])).map(c => {
                const open = openCat === c[2];
                const brands = open ? Object.entries(products.filter(p => p.category === c[2] && p.brand).reduce((m: any, p) => { m[p.brand] = (m[p.brand] || 0) + 1; return m; }, {})).sort((a: any, b: any) => a[0].localeCompare(b[0], 'sl')) : [];
                return (
                  <div key={c[0]}>
                    <div className="flex items-center hover:bg-brand-beige">
                      <Link to={`/katalog/${c[0]}`} onClick={() => { setActiveMenu(false); setOpenCat(null); }} className="flex-1 px-6 py-2 hover:text-brand-olive font-medium transition-colors">{c[1]}</Link>
                      <button type="button" aria-label={`Znamke – ${c[1]}`} aria-expanded={open} onClick={(e) => { e.preventDefault(); setOpenCat(open ? null : c[2]); setOpenNd(false); }} className="px-4 py-2 text-brand-olive hover:text-brand-brown">
                        <ChevronDown size={18} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
                      </button>
                    </div>
                    {open && (
                      <div className="max-h-72 overflow-y-auto bg-brand-light border-y border-brand-beige py-1">
                        {(() => {
                          const nd = brands.filter(([b]: any) => b.startsWith('N&D '));
                          const rows: any[] = [];
                          let ndDone = false;
                          const close = () => { setActiveMenu(false); setOpenCat(null); setOpenNd(false); };
                          brands.forEach(([b, n]: any) => {
                            if (b.startsWith('N&D ')) {
                              if (ndDone) return; ndDone = true;
                              const tot = nd.reduce((a: number, x: any) => a + x[1], 0);
                              rows.push(
                                <div key="nd">
                                  <div className="flex items-center hover:bg-white">
                                    <Link to={`/katalog/${c[0]}?znamka=${encodeURIComponent('N&D')}`} onClick={close} className="flex-1 flex justify-between gap-3 pl-9 pr-1 py-1.5 text-sm font-semibold hover:text-brand-olive"><span>N&amp;D</span><span className="text-gray-400 font-normal">{tot}</span></Link>
                                    <button type="button" aria-label="Linije N&D" aria-expanded={openNd} onClick={(e) => { e.preventDefault(); setOpenNd(!openNd); }} className="px-3 py-1.5 text-brand-olive"><ChevronDown size={15} className={`transition-transform ${openNd ? 'rotate-180' : ''}`} /></button>
                                  </div>
                                  {openNd && nd.map(([sb, sn]: any) => (
                                    <Link key={sb} to={`/katalog/${c[0]}?znamka=${encodeURIComponent(sb)}`} onClick={close} className="flex justify-between gap-3 pl-14 pr-5 py-1 text-sm text-gray-600 hover:text-brand-olive hover:bg-white">
                                      <span>{sb.slice(4)}</span><span className="text-gray-400">{sn}</span>
                                    </Link>
                                  ))}
                                </div>
                              );
                              return;
                            }
                            rows.push(
                              <Link key={b} to={`/katalog/${c[0]}?znamka=${encodeURIComponent(b)}`} onClick={close} className="flex justify-between gap-3 pl-9 pr-5 py-1.5 text-sm hover:text-brand-olive hover:bg-white">
                                <span>{b}</span><span className="text-gray-400">{n}</span>
                              </Link>
                            );
                          });
                          return rows;
                        })()}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Links */}
          <div className="flex md:hidden items-center gap-2 overflow-x-auto hide-scrollbar py-2 flex-1 min-w-0 text-sm font-medium text-brand-brown">
            {[['psi','Psi','dog'],['macke','Mačke','cat'],['male_zivali','Male živali','small_animal'],['ptice','Ptice','bird'],['teraristika','Teraristika','reptile'],['akvaristika','Akvaristika','fish']].filter(c => products.some(p => p.category === c[2])).map(c => (
              <Link key={c[0]} to={`/katalog/${c[0]}`} className="whitespace-nowrap px-3 py-1.5 rounded-full bg-brand-beige">{c[1]}</Link>
            ))}
          </div>
          <div className="hidden md:flex items-center gap-8 text-brand-brown font-medium flex-1">
            <a href="#" className="hover:text-brand-olive transition-colors">Nove pošiljke</a>
            <a href="#" className="hover:text-brand-olive transition-colors">Znamke</a>
            <a href="#" className="hover:text-brand-olive transition-colors">Blog Nakimera's</a>
            <a href="#" className="text-brand-orange hover:opacity-80 transition-opacity">Akcije %</a>
          </div>

          <a href="#" className="hidden lg:flex text-gray-400 text-sm items-center gap-1 hover:text-brand-olive transition-colors">
            Sledite naročilu <MapPin size={16} />
          </a>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 w-full bg-brand-light relative">
        <Routes>
          <Route path="/" element={<HomePage products={products} wishlistIds={wishlistIds} toggleWishlist={toggleWishlist} addToCart={addToCart} />} />
          <Route path="/katalog" element={<CatalogPage products={products} wishlistIds={wishlistIds} toggleWishlist={toggleWishlist} addToCart={addToCart} />} />
          <Route path="/katalog/:category" element={<CatalogPage products={products} wishlistIds={wishlistIds} toggleWishlist={toggleWishlist} addToCart={addToCart} />} />
          <Route path="/izdelek/:id" element={<ProductPage products={products} wishlistIds={wishlistIds} toggleWishlist={toggleWishlist} addToCart={addToCart} />} />
          <Route path="/moja-narocila" element={<MyOrdersPage user={user} onLogin={() => setShowAuthModal(true)} />} />
          <Route path="/admin" element={<AdminOrdersPage user={user} isAdmin={isAdmin} onLogin={() => setShowAuthModal(true)} />} />
          <Route path="/pogoji" element={<LegalPage kind="pogoji" />} />
          <Route path="/zasebnost" element={<LegalPage kind="zasebnost" />} />
          <Route path="/piskotki" element={<LegalPage kind="piskotki" />} />
        </Routes>
      </main>

      <footer className="bg-brand-brown text-white/80 mt-16">
        <div className="max-w-7xl mx-auto px-4 py-12 grid gap-10 md:grid-cols-3 text-sm">
          <div>
            <img src="/nakimeras-logo.png" alt="Nakimera's" className="w-24 h-24 object-contain bg-white rounded-2xl p-1 mb-4" />
            <p className="leading-relaxed">{SELLER.name}<br />{SELLER.address}<br />{SELLER.phone} · <a href={`mailto:${SELLER.email}`} className="underline">{SELLER.email}</a></p>
          </div>
          <div>
            <h4 className="text-white font-bold mb-3">Informacije</h4>
            <ul className="space-y-2">
              <li><Link to="/moja-narocila" className="hover:text-white">Moja naročila</Link></li>
              <li><Link to="/pogoji" className="hover:text-white">Splošni pogoji in odstop od pogodbe</Link></li>
              <li><Link to="/zasebnost" className="hover:text-white">Politika zasebnosti</Link></li>
              <li><Link to="/piskotki" className="hover:text-white">Piškotki</Link></li>
              <li><button data-cc-open className="hover:text-white underline-offset-2">Nastavitve piškotkov</button></li>
              <li><a href="#" onClick={(e) => { e.preventDefault(); setShowDeliveryModal(true); }} className="hover:text-white">Dostava in plačilo</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-3">E-novice 🐾</h4>
            <p className="mb-3">Novosti in akcije za vaše ljubljenčke na e-pošto.</p>
            {footState === 'ok' ? (
              <p className="bg-white/10 rounded-xl p-3 text-white">Hvala, prijava je uspela!</p>
            ) : (
              <form onSubmit={async (e) => { e.preventDefault(); setFootState('busy'); setFootState((await subscribe(footEmail)) ? 'ok' : 'err'); }}>
                <div className="flex gap-2">
                  <input type="email" required value={footEmail} onChange={e => setFootEmail(e.target.value)} placeholder="vaš e-naslov" className="flex-1 min-w-0 px-4 py-2.5 rounded-full bg-white text-brand-brown focus:outline-none" />
                  <button disabled={footState === 'busy'} className="bg-brand-orange text-white px-5 rounded-full font-bold hover:opacity-90 disabled:opacity-60">Prijava</button>
                </div>
                <label className="flex items-start gap-2 mt-3 text-xs cursor-pointer">
                  <input type="checkbox" required checked={footOk} onChange={e => setFootOk(e.target.checked)} className="mt-0.5 accent-[#E8AA42]" />
                  <span>{CONSENT_TEXT}</span>
                </label>
                {footState === 'err' && <p className="text-red-300 text-xs mt-2">Prijava ni uspela, poskusite znova.</p>}
              </form>
            )}
          </div>
        </div>
        <div className="border-t border-white/10 text-center text-xs py-4 text-white/50">© {new Date().getFullYear()} Nakimera's · {SELLER.vat}</div>
      </footer>

      {/* Shopping Cart Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-brand-brown/40 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between shrink-0">
              <h2 className="text-2xl font-bold text-brand-brown flex items-center gap-2">
                <ShoppingCart size={24} className="text-brand-olive" />
                Košarica
              </h2>
              <button onClick={() => setIsCartOpen(false)} className="text-gray-400 hover:text-brand-orange transition-colors">
                <X size={24} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-500 gap-4">
                  <ShoppingCart size={48} className="text-gray-300" />
                  <p>Vaša košarica je prazna.</p>
                  <button onClick={() => setIsCartOpen(false)} className="mt-4 bg-brand-olive px-6 py-2 rounded-full text-white hover:bg-brand-brown transition-colors">
                    Nadaljuj z nakupovanjem
                  </button>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.product.ckey ?? item.product.id} className="flex gap-4 border-b border-gray-50 pb-4 last:border-0 last:pb-0">
                    <img src={item.product.image_url || "/nakimeras-logo.png"} alt={item.product.name} className="w-20 h-20 object-contain rounded-xl bg-gray-50 p-2" />
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <h4 className="text-sm font-medium text-brand-brown line-clamp-2">{item.product.name}</h4>
                        <div className="text-brand-orange font-bold mt-1">{(parseFloat(item.product.price) * item.quantity).toFixed(2)} €</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <button onClick={() => updateCartQuantity(item.product.ckey ?? item.product.id, -1)} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 hover:bg-brand-olive hover:text-white transition-colors">
                          <Minus size={14} />
                        </button>
                        <span className="font-medium text-brand-brown w-4 text-center">{item.quantity}</span>
                        <button onClick={() => updateCartQuantity(item.product.ckey ?? item.product.id, 1)} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 hover:bg-brand-olive hover:text-white transition-colors">
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-6 bg-gray-50 border-t border-gray-100 shrink-0">
                <div className="flex justify-between items-center mb-2 text-sm text-gray-600">
                  <span>Izdelki:</span>
                  <span>{cartTotalPrice.toFixed(2)} €</span>
                </div>
                <div className="flex justify-between items-center mb-4 text-sm text-gray-600">
                  <span>Pričakovana dostava:</span>
                  <span>{cartShippingCost > 0 ? `${cartShippingCost.toFixed(2)} € (${cartWeight.toFixed(1).replace('.', ',')} kg)` : 'Brezplačno'}</span>
                </div>
                <div className="flex justify-between items-center mb-6 text-xl font-bold text-brand-brown">
                  <span>Skupaj:</span>
                  <span className="text-brand-orange">{(cartTotalPrice + cartShippingCost).toFixed(2)} €</span>
                </div>
                
                <button 
                  onClick={() => {
                    setIsCartOpen(false);
                    setIsCheckoutOpen(true);
                  }}
                  className="w-full bg-brand-orange text-white py-4 rounded-xl font-bold text-lg shadow-md hover:bg-opacity-90 hover:shadow-xl transition-all"
                >
                  Zaključi nakup
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Checkout Multi-Step Modal */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-brown/50 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl p-6 md:p-8 w-full max-w-2xl shadow-2xl relative max-h-[95vh] overflow-y-auto">
            <button 
              onClick={closeCheckout}
              className="absolute top-6 right-6 text-gray-400 hover:text-brand-orange transition-colors"
            >
              <X size={24} />
            </button>
            
            {/* Progress Bar */}
            {checkoutStep < 4 && <div className="mb-8">
              <div className="flex items-center justify-center gap-4 md:gap-8">
                {[1, 2, 3].map(step => (
                  <div key={step} className="flex flex-col items-center gap-2">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-base transition-colors ${
                      checkoutStep === step 
                        ? 'bg-brand-orange text-white ring-4 ring-brand-orange/20' 
                        : checkoutStep > step 
                          ? 'bg-brand-olive text-white' 
                          : 'bg-gray-100 text-gray-400'
                    }`}>
                      {checkoutStep > step ? <CheckCircle size={20} /> : step}
                    </div>
                    <span className={`text-[10px] md:text-xs font-medium uppercase tracking-wider ${
                      checkoutStep >= step ? 'text-brand-brown' : 'text-gray-400'
                    }`}>
                      {step === 1 ? 'Dostava' : step === 2 ? 'Plačilo' : 'Potrditev'}
                    </span>
                  </div>
                ))}
              </div>
            </div>}

            {checkoutStep === 4 && orderResult && (
              <div className="space-y-5">
                <div className="text-center">
                  <div className="w-16 h-16 bg-brand-olive/10 rounded-full flex items-center justify-center mx-auto mb-3"><CheckCircle size={34} className="text-brand-olive" /></div>
                  <h3 className="text-2xl font-bold text-brand-brown">Hvala za naročilo!</h3>
                  <p className="text-gray-600 mt-1">Številka naročila: <b className="text-brand-brown">{orderResult.stevilka}</b> · Skupaj: <b className="text-brand-orange">{Number(orderResult.skupaj).toFixed(2)} €</b></p>
                </div>
                {orderResult.nacin === 'nakazilo' ? (
                  <PaymentInfo o={orderResult} />
                ) : (
                  <p className="bg-brand-beige/60 rounded-2xl p-4 text-sm text-brand-brown">Paket vam pošljemo po pošti, plačate ob prevzemu ({Number(orderResult.skupaj).toFixed(2)} €). Pred odpremo vas po potrebi pokličemo.</p>
                )}
                <p className="text-sm text-gray-500 text-center">{user ? <>Naročilo vidite v <Link to="/moja-narocila" onClick={closeCheckout} className="text-brand-olive underline">Moja naročila</Link>.</> : <>Shranite si številko naročila. Če se registrirate z {orderResult.email}, boste lahko naslednja naročila spremljali v »Moja naročila«.</>}</p>
                <div className="text-center"><button onClick={closeCheckout} className="bg-brand-olive text-white px-8 py-3 rounded-xl font-bold">Zapri</button></div>
              </div>
            )}

            {checkoutStep < 4 && <form onSubmit={checkoutStep === 3 ? handleCheckoutSubmit : (e) => { e.preventDefault(); setCheckoutStep(prev => prev + 1); }} className="space-y-6">
              
              {/* STEP 1: DOSTAVA */}
              {checkoutStep === 1 && (
                <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                  <h3 className="text-xl font-bold text-brand-brown mb-6 flex items-center gap-2">
                    <MapPin className="text-brand-olive" size={24}/> Podatki za dostavo
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-gray-700">Ime in priimek *</label>
                      <input required type="text" value={checkoutData.imePriimek} onChange={e => setCheckoutData({...checkoutData, imePriimek: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-brand-olive focus:ring-1 focus:ring-brand-olive bg-gray-50 focus:bg-white transition-all" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-gray-700">E-pošta *</label>
                      <input required type="email" value={checkoutData.email} onChange={e => setCheckoutData({...checkoutData, email: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-brand-olive focus:ring-1 focus:ring-brand-olive bg-gray-50 focus:bg-white transition-all" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-gray-700">Telefon *</label>
                      <input required type="tel" value={checkoutData.telefon} onChange={e => setCheckoutData({...checkoutData, telefon: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-brand-olive focus:ring-1 focus:ring-brand-olive bg-gray-50 focus:bg-white transition-all" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-gray-700">Ulica in hišna št. *</label>
                      <input required type="text" value={checkoutData.ulica} onChange={e => setCheckoutData({...checkoutData, ulica: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-brand-olive focus:ring-1 focus:ring-brand-olive bg-gray-50 focus:bg-white transition-all" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-gray-700">Poštna številka *</label>
                      <input required type="text" value={checkoutData.postnaSt} onChange={e => setCheckoutData({...checkoutData, postnaSt: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-brand-olive focus:ring-1 focus:ring-brand-olive bg-gray-50 focus:bg-white transition-all" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-gray-700">Mesto *</label>
                      <input required type="text" value={checkoutData.mesto} onChange={e => setCheckoutData({...checkoutData, mesto: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-brand-olive focus:ring-1 focus:ring-brand-olive bg-gray-50 focus:bg-white transition-all" />
                    </div>
                  </div>
                  <div className="mt-8 flex justify-end">
                    <button type="submit" className="bg-brand-olive text-white px-8 py-3 rounded-xl font-bold hover:bg-brand-brown transition-colors flex items-center gap-2">
                       Naprej <ChevronRight size={20} />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: PLAČILO */}
              {checkoutStep === 2 && (
                <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                  <h3 className="text-xl font-bold text-brand-brown mb-6 flex items-center gap-2">
                    <CreditCard className="text-brand-olive" size={24}/> Način plačila
                  </h3>
                  
                  <div className="space-y-4 mb-8">
                    <label className={`flex items-start gap-4 p-4 border rounded-2xl cursor-pointer transition-all ${checkoutData.nacinPlacila === 'nakazilo' ? 'border-brand-olive bg-brand-olive/5 ring-1 ring-brand-olive' : 'border-gray-200 hover:border-gray-300'}`}>
                      <input type="radio" className="mt-1 flex-shrink-0" name="nacinPlacila" checked={checkoutData.nacinPlacila === 'nakazilo'} onChange={() => setCheckoutData({...checkoutData, nacinPlacila: 'nakazilo'})} />
                      <div className="w-full">
                        <div className="font-bold text-brand-brown">Nakazilo na račun (UPN QR) – brez provizije</div>
                        <p className="text-sm text-gray-500 mt-1">Po oddaji naročila dobite QR kodo za plačilo v bančni aplikaciji. Paket pošljemo po prejemu plačila.</p>
                      </div>
                    </label>
                  </div>

                  <div className="flex justify-between mt-8">
                    <button type="button" onClick={() => setCheckoutStep(1)} className="px-6 py-3 rounded-xl font-bold text-brand-brown hover:bg-gray-100 transition-colors flex items-center gap-2">
                       <ChevronLeft size={20} /> Nazaj
                    </button>
                    <button type="submit" className="bg-brand-olive text-white px-8 py-3 rounded-xl font-bold hover:bg-brand-brown transition-colors flex items-center gap-2" >
                       Naprej <ChevronRight size={20} />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: POTRDITEV */}
              {checkoutStep === 3 && (
                <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                  <h3 className="text-xl font-bold text-brand-brown mb-6 flex items-center gap-2">
                    <CheckCircle className="text-brand-orange" size={24}/> Potrditev naročila
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                    <div>
                      <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 border-b pb-2">Prejemnik & Dostava</h4>
                      <p className="font-medium text-brand-brown">{checkoutData.imePriimek}</p>
                      <p className="text-gray-600">{checkoutData.ulica}</p>
                      <p className="text-gray-600">{checkoutData.postnaSt} {checkoutData.mesto}</p>
                      <p className="text-gray-600 mt-2">{checkoutData.telefon}</p>
                      <p className="text-gray-600">{checkoutData.email}</p>
                      
                      <div className="mt-4 p-3 bg-brand-olive/5 rounded-xl border border-brand-olive/20">
                         <span className="text-sm font-bold text-brand-olive flex items-center gap-2"><Truck size={16}/> Način plačila:</span>
                         <span className="text-sm text-brand-brown">Nakazilo (UPN QR)</span>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 border-b pb-2">Izdelki</h4>
                      <div className="max-h-[150px] overflow-y-auto space-y-3 pr-2 border-b border-dashed border-gray-200 pb-4 mb-4">
                        {cart.map(item => (
                          <div key={item.product.ckey ?? item.product.id} className="flex justify-between items-center text-sm">
                            <span className="text-gray-600 line-clamp-1 flex-1 pr-4">{item.quantity}x {item.product.name}</span>
                            <span className="font-medium text-brand-brown shrink-0">{(parseFloat(item.product.price) * item.quantity).toFixed(2)} €</span>
                          </div>
                        ))}
                      </div>
                      
                      <div className="space-y-2 text-sm text-gray-600">
                        <div className="flex justify-between">
                          <span>Vmesna vsota:</span>
                          <span>{cartTotalPrice.toFixed(2)} €</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Dostava:</span>
                          <span>{cartShippingCost > 0 ? `${cartShippingCost.toFixed(2)} € (${cartWeight.toFixed(1).replace('.', ',')} kg)` : 'Brezplačno'}</span>
                        </div>
                        {cartCodFee > 0 && (
                          <div className="flex justify-between">
                            <span>Provizija prevzema:</span>
                            <span>{cartCodFee.toFixed(2)} €</span>
                          </div>
                        )}
                        <div className="flex justify-between text-lg font-bold text-brand-brown pt-2 border-t mt-2">
                          <span>Skupaj za plačilo:</span>
                          <span className="text-brand-orange">{cartFinalPrice.toFixed(2)} €</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 border-t pt-6">
                    <label className="flex items-start gap-3 text-sm text-gray-600 cursor-pointer">
                      <input type="checkbox" required checked={termsOk} onChange={e => setTermsOk(e.target.checked)} className="mt-0.5 w-4 h-4 accent-[#8154A8]" />
                      <span>Prebral/-a sem in se strinjam s <Link to="/pogoji" target="_blank" className="text-brand-olive underline">splošnimi pogoji</Link> in <Link to="/zasebnost" target="_blank" className="text-brand-olive underline">politiko zasebnosti</Link>. *</span>
                    </label>
                    <label className="flex items-start gap-3 text-sm text-gray-600 cursor-pointer">
                      <input type="checkbox" checked={newsOptIn} onChange={e => setNewsOptIn(e.target.checked)} className="mt-0.5 w-4 h-4 accent-[#8154A8]" />
                      <span>{CONSENT_TEXT} (neobvezno)</span>
                    </label>
                  </div>

                  <div className="flex justify-between mt-8">
                    <button type="button" onClick={() => setCheckoutStep(2)} className="px-6 py-3 rounded-xl font-bold text-brand-brown hover:bg-gray-100 transition-colors flex items-center gap-2">
                       <ChevronLeft size={20} /> Nazaj
                    </button>
                    <button type="submit" disabled={isOrderSubmitting} className="bg-brand-orange text-white px-8 py-3 rounded-xl font-bold text-lg hover:bg-opacity-90 transition-colors shadow-lg hover:shadow-xl flex items-center gap-2 disabled:opacity-50">
                       {isOrderSubmitting ? 'Pošiljanje...' : 'Zaključi nakup'} <CheckCircle size={20} />
                    </button>
                  </div>
                  {orderError && <p className="mt-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl p-3">{orderError}</p>}
                </div>
              )}
            </form>}
          </div>
        </div>
      )}

      {/* Auth Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-brown/50 backdrop-blur-sm p-4 text-left">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl relative">
            <button 
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-brand-olive transition-colors cursor-pointer"
              aria-label="Zapri"
            >
              <X size={24} />
            </button>
            
            {user ? (
               <div>
                  <h2 className="text-2xl font-bold text-brand-brown mb-2">Vaš profil</h2>
                  <p className="text-sm text-gray-600 mb-6">Prijavljeni ste kot: <strong className="text-brand-olive">{user.email}</strong></p>
                  <Link to="/moja-narocila" onClick={() => setShowAuthModal(false)} className="block w-full text-center bg-brand-olive text-white py-3 rounded-xl font-medium mb-3">Moja naročila</Link>
                  {isAdmin && <Link to="/admin" onClick={() => setShowAuthModal(false)} className="block w-full text-center bg-brand-brown text-white py-3 rounded-xl font-medium mb-3">Upravljanje naročil (admin)</Link>}
                  
                  <button onClick={handleLogout} className="w-full bg-red-50 text-red-600 py-3 rounded-xl font-medium hover:bg-red-100 transition-colors shadow-sm cursor-pointer">
                    Odjava
                  </button>
               </div>
            ) : (
               <div>
                 <h2 className="text-2xl font-bold text-brand-brown mb-2">{authMode === 'login' ? 'Prijava' : 'Registracija'}</h2>
                 <p className="text-sm text-gray-600 mb-6">
                   {authMode === 'login' ? 'Vnesite svoje podatke za prijavo.' : 'Ustvarite nov račun za hitrejše nakupe.'}
                 </p>
                 
                 {authError && <div className="mb-4 text-sm text-red-600 bg-red-50 p-3 rounded-xl border border-red-200">{authError}</div>}

                 <form className="flex flex-col gap-4" onSubmit={handleAuth}>
                    <div>
                      <label className="block text-sm font-medium text-brand-brown mb-1">E-pošta</label>
                      <input type="email" required value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:border-brand-olive focus:outline-none focus:ring-1 focus:ring-brand-olive transition-all" placeholder="vasa@eposta.si" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-brand-brown mb-1">Geslo</label>
                      <input type="password" required value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:border-brand-olive focus:outline-none focus:ring-1 focus:ring-brand-olive transition-all" placeholder="••••••••" />
                    </div>
                    <button type="submit" disabled={authLoading} className="mt-2 w-full bg-brand-olive text-white py-3 rounded-xl font-medium hover:bg-brand-olive-hover transition-colors shadow-md cursor-pointer disabled:opacity-70">
                      {authMode === 'login' ? (authLoading ? 'Prijavljanje...' : 'Prijavi se') : (authLoading ? 'Registracija...' : 'Registriraj se')}
                    </button>
                 </form>
                 
                 <div className="mt-6 flex items-center gap-4">
                   <div className="h-px bg-gray-200 flex-1"></div>
                   <span className="text-xs text-gray-400 uppercase font-medium">ali</span>
                   <div className="h-px bg-gray-200 flex-1"></div>
                 </div>

                 <button onClick={handleGoogleLogin} type="button" className="mt-6 w-full flex justify-center items-center gap-3 bg-white border border-gray-200 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-50 transition-colors shadow-sm cursor-pointer">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M22.56 12.25C22.56 11.47 22.49 10.71 22.36 9.97H12V14.28H17.92C17.67 15.68 16.89 16.88 15.7 17.67V20.44H19.26C21.34 18.52 22.56 15.65 22.56 12.25Z" fill="#4285F4"/>
                      <path d="M12 23C14.97 23 17.46 22.02 19.26 20.44L15.7 17.67C14.73 18.32 13.48 18.72 12 18.72C9.13 18.72 6.7 16.78 5.83 14.18H2.17V17.02C4.01 20.67 7.74 23 12 23Z" fill="#34A853"/>
                      <path d="M5.83 14.18C5.61 13.53 5.48 12.78 5.48 12C5.48 11.22 5.61 10.47 5.83 9.82V6.98H2.17C1.4 8.52 0.96 10.22 0.96 12C0.96 13.78 1.4 15.48 2.17 17.02L5.83 14.18Z" fill="#FBBC05"/>
                      <path d="M12 5.28C13.62 5.28 15.06 5.84 16.21 6.93L19.34 3.8C17.45 2.05 14.97 1 12 1C7.74 1 4.01 3.33 2.17 6.98L5.83 9.82C6.7 7.22 9.13 5.28 12 5.28Z" fill="#EA4335"/>
                    </svg>
                    Nadaljuj z Google
                 </button>

                 <div className="mt-8 text-center text-sm text-gray-500">
                    {authMode === 'login' ? 'Še nimate računa?' : 'Že imate račun?'}
                    <button type="button" onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')} className="ml-1 text-brand-olive font-medium hover:underline cursor-pointer">
                      {authMode === 'login' ? 'Registrirajte se' : 'Prijavite se'}
                    </button>
                 </div>
               </div>
            )}
            
          </div>
        </div>
      )}

      {/* Call Request Modal */}
      {showCallForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-brown/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl relative">
            <button 
              onClick={() => setShowCallForm(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-brand-olive transition-colors cursor-pointer"
              aria-label="Zapri"
            >
              <X size={24} />
            </button>
            
            <h2 className="text-2xl font-bold text-brand-brown mb-2">Zahtevaj klic</h2>
            <p className="text-sm text-gray-600 mb-6">Pustite svoje podatke in poklicali vas bomo v najkrajšem možnem času.</p>
            
            <form 
              className="flex flex-col gap-4" 
              onSubmit={handleCallRequestSubmit}
            >
              <div>
                <label className="block text-sm font-medium text-brand-brown mb-1">Ime in priimek</label>
                <input type="text" name="name" required className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:border-brand-olive focus:outline-none focus:ring-1 focus:ring-brand-olive transition-all" placeholder="Vaše ime" />
              </div>
              <div>
                <label className="block text-sm font-medium text-brand-brown mb-1">Telefonska številka</label>
                <input type="tel" name="phone" required className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:border-brand-olive focus:outline-none focus:ring-1 focus:ring-brand-olive transition-all" placeholder="+386 31 282 891" />
              </div>
              <div>
                <label className="block text-sm font-medium text-brand-brown mb-1">Želen čas klica</label>
                <select name="time" className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:border-brand-olive focus:outline-none focus:ring-1 focus:ring-brand-olive transition-all text-gray-700 bg-white cursor-pointer">
                  <option value="Dopoldne (8:00 - 12:00)">Dopoldne (8:00 - 12:00)</option>
                  <option value="Popoldne (12:00 - 16:00)">Popoldne (12:00 - 16:00)</option>
                  <option value="Katerikoli čas">Katerikoli čas</option>
                </select>
              </div>
              <button type="submit" disabled={isSubmitting} className="mt-4 w-full bg-brand-olive text-white py-3 rounded-xl font-medium hover:bg-brand-olive-hover transition-colors shadow-md cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed">
                {isSubmitting ? 'Pošiljam...' : 'Pošlji zahtevo'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Delivery & Payment Modal */}
      {showDeliveryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-brown/50 backdrop-blur-sm p-4 text-left">
          <div className="bg-white rounded-3xl p-6 md:p-8 w-full max-w-md shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <button 
              onClick={() => setShowDeliveryModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-brand-orange transition-colors"
            >
              <X size={24} />
            </button>
            <h3 className="text-2xl font-bold text-brand-brown mb-6">Dostava in plačilo</h3>
            
            <div className="space-y-6">
              <div>
                <h4 className="font-bold text-brand-olive mb-2 text-lg">Dostava</h4>
                <p className="text-gray-600 mb-1">Dostava v 1-3 delovnih dneh</p>
                <div className="font-medium text-brand-brown bg-brand-light p-3 rounded-xl border border-brand-beige">Brezplačna dostava za naročila nad {BREZPLACNA_NAD} €
                  <p className="text-sm font-normal text-gray-500 mt-1">Sicer po ceniku Pošte Slovenije glede na težo paketa:</p>
                  <ul className="text-sm font-normal text-gray-600 mt-1 grid grid-cols-2 gap-x-4">{CENIK_POSTNINE.map(([m, c], i) => <li key={m}>{i ? `${CENIK_POSTNINE[i - 1][0]}–${m}` : `do ${m}`} kg: {c.toFixed(2).replace('.', ',')} €</li>)}</ul>
                </div>
                <p className="text-sm text-gray-500 mt-2 flex items-center gap-2"><Truck size={16}/> Dostavo izvaja Pošta Slovenije</p>
              </div>

              <div>
                <h4 className="font-bold text-brand-olive mb-2 text-lg">Načini plačila</h4>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <div className="bg-brand-olive/10 p-2 rounded-full mt-1 shrink-0"><CheckCircle size={16} className="text-brand-olive"/></div>
                    <div>
                      <span className="font-medium text-brand-brown">Nakazilo na račun (UPN QR)</span>
                      <p className="text-sm text-gray-500">Brez provizije, paket pošljemo po prejemu plačila</p>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
            
            <button onClick={() => setShowDeliveryModal(false)} className="mt-8 w-full bg-gray-100 text-brand-brown py-3 rounded-xl font-medium hover:bg-gray-200 transition-colors">
              Zapri
            </button>
          </div>
        </div>
      )}

      {/* Contact Modal */}
      {showContactModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-brown/50 backdrop-blur-sm p-4 text-left">
          <div className="bg-white rounded-3xl p-6 md:p-8 w-full max-w-md shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <button 
              onClick={() => setShowContactModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-brand-orange transition-colors"
            >
              <X size={24} />
            </button>
            <h3 className="text-2xl font-bold text-brand-brown mb-6">Kontakt</h3>
            
            <div className="space-y-6">
              <div className="flex flex-col gap-1 items-center bg-brand-light p-6 rounded-2xl border border-brand-beige text-center">
                <Phone size={32} className="text-brand-olive mb-2" />
                <span className="text-2xl font-bold tracking-wide text-brand-brown">+386 (0)31 282 891</span>
                <span className="text-sm text-gray-500">Pon–Pet: 8:00–16:00</span>
                <button 
                  onClick={() => { setShowContactModal(false); setShowCallForm(true); }}
                  className="mt-4 bg-brand-olive text-white px-6 py-2 rounded-full font-medium hover:bg-brand-brown transition-colors shadow-sm"
                >
                  Zahtevaj klic
                </button>
              </div>
            </div>
            
            <button onClick={() => setShowContactModal(false)} className="mt-8 w-full bg-gray-100 text-brand-brown py-3 rounded-xl font-medium hover:bg-gray-200 transition-colors">
              Zapri
            </button>
          </div>
        </div>
      )}

      {/* Club Modal */}
      {showClubModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-brown/50 backdrop-blur-sm p-4 text-left">
          <div className="bg-white rounded-3xl p-6 md:p-8 w-full max-w-md shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <button 
              onClick={() => setShowClubModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-brand-orange transition-colors"
            >
              <X size={24} />
            </button>
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-brand-orange/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart size={32} className="text-brand-orange" fill="currentColor" />
              </div>
              <h3 className="text-2xl font-bold text-brand-brown">Nakimera's Club 🐾</h3>
              <p className="text-gray-600 mt-2">Pridružite se našemu klubu zvestobe in uživajte v ekskluzivnih ugodnostih!</p>
            </div>
            
            <div className="bg-brand-light p-6 rounded-2xl mb-6 border border-brand-beige">
              <ul className="space-y-3 font-medium text-brand-brown">
                <li className="flex items-center gap-3"><CheckCircle size={18} className="text-brand-olive shrink-0"/> Posebne članske cene</li>
                <li className="flex items-center gap-3"><CheckCircle size={18} className="text-brand-olive shrink-0"/> Zgodnji dostop do novih izdelkov</li>
                <li className="flex items-center gap-3"><CheckCircle size={18} className="text-brand-olive shrink-0"/> Ekskluzivne akcije samo za člane</li>
                <li className="flex items-center gap-3"><CheckCircle size={18} className="text-brand-olive shrink-0"/> Brezplačna dostava pri nižjem znesku</li>
              </ul>
            </div>
            
            {clubDone ? (
              <div className="text-center bg-brand-olive/10 text-brand-brown rounded-2xl p-6 font-medium">Hvala, prijava je uspela! 🐾<br/><span className="text-sm font-normal text-gray-600">Novice vam bomo pošiljali na vaš e-naslov.</span></div>
            ) : (
            <form onSubmit={async (e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              const ok = await subscribe(String(f.get('email')), String(f.get('ime') || ''));
              if (ok) setClubDone(true); else alert('Prijava ni uspela. Preverite e-naslov in poskusite znova.');
            }}>
              <div className="mb-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">Ime (neobvezno)</label>
                <input name="ime" type="text" placeholder="Vaše ime" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange bg-white transition-all" />
              </div>
              <div className="mb-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">Vaš e-naslov</label>
                <input name="email" required type="email" placeholder="vnesite@email.com" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange bg-white transition-all" />
              </div>
              <label className="flex items-start gap-3 text-xs text-gray-600 mb-4 cursor-pointer">
                <input type="checkbox" required className="mt-0.5 w-4 h-4 accent-[#E8AA42]" />
                <span>{CONSENT_TEXT} Več v <Link to="/zasebnost" onClick={() => setShowClubModal(false)} className="underline">politiki zasebnosti</Link>.</span>
              </label>
              <button type="submit" className="w-full bg-brand-orange text-white py-3 rounded-xl font-bold text-lg hover:bg-opacity-90 shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2">
                Postani član <Heart size={18} />
              </button>
            </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
}

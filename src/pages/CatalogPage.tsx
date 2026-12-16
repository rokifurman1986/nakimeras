import React, { useState, useEffect } from 'react';

const ANIMALS: Record<string, string> = { dog: 'Psi', cat: 'Mačke', small_animal: 'Male živali', bird: 'Ptice', reptile: 'Teraristika', fish: 'Akvaristika' };
const ROUTES: Record<string, string> = { psi: 'dog', macke: 'cat', male_zivali: 'small_animal', ptice: 'bird', teraristika: 'reptile', akvaristika: 'fish' };
const PAGE = 48;
import { Heart, ShoppingCart } from 'lucide-react';
import { Link, useParams, useSearchParams } from 'react-router-dom';

interface CatalogPageProps {
  products: any[];
  wishlistIds: number[];
  toggleWishlist: (id: number) => void;
  addToCart: (product: any) => void;
}

const ND = 'N&D';
const brandOk = (pb: any, fb: string) => fb === 'all' || pb === fb || (fb === ND && typeof pb === 'string' && pb.startsWith(ND + ' '));

export default function CatalogPage({ products, wishlistIds, toggleWishlist, addToCart }: CatalogPageProps) {
  const { category } = useParams<{ category: string }>();
  const [sp] = useSearchParams();
  const znamka = sp.get('znamka');
  
  const [filterAnimal, setFilterAnimal] = useState<string>('all');
  const [filterBrand, setFilterBrand] = useState<string>('all');
  const [filterSubcategory, setFilterSubcategory] = useState<string>('all');

  useEffect(() => {
    setFilterAnimal(ROUTES[category || ''] || 'all');
    setFilterBrand(znamka || 'all');
    setFilterSubcategory('all');
  }, [category, znamka]);

  const [query, setQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [visible, setVisible] = useState(PAGE);
  useEffect(() => { setVisible(PAGE); window.scrollTo(0, 0); }, [filterAnimal, filterBrand, filterSubcategory, query]);

  const gridProducts = products.filter(p => {
    if (filterAnimal !== 'all' && p.category !== filterAnimal) return false;
    if (!brandOk(p.brand, filterBrand)) return false;
    if (filterSubcategory !== 'all' && p.subcategory !== filterSubcategory) return false;
    if (query && !String(p.name).toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  const animals = Object.keys(ANIMALS).filter(a => products.some(p => p.category === a));
  const brands0 = Array.from(new Set(products.filter(p => filterAnimal === 'all' || p.category === filterAnimal).map(p => p.brand).filter(Boolean))).sort((a: any, b: any) => a.localeCompare(b, 'sl'));
  const brands: any[] = [];
  brands0.forEach((b: any) => {
    if (b.startsWith(ND + ' ')) { if (!brands.includes(ND)) brands.push(ND); brands.push(b); }
    else brands.push(b);
  });

  const availableSubcategories = Array.from(new Set(products.filter(p => {
     if (filterAnimal !== 'all' && p.category !== filterAnimal) return false;
     if (!brandOk(p.brand, filterBrand)) return false;
     return !!p.subcategory;
  }).map(p => p.subcategory))).sort();

  const resetFilters = () => {
    setFilterAnimal('all');
    setFilterBrand('all');
    setFilterSubcategory('all');
  };

  return (
    <div className="flex-1 max-w-7xl mx-auto w-full px-4 py-4 md:py-8 relative">
      <div className="flex flex-col lg:flex-row gap-4 lg:gap-8 mb-16">
        {/* Filter Sidebar */}
        <button onClick={() => setShowFilters(v => !v)} className="lg:hidden w-full flex items-center justify-between bg-white border border-brand-beige rounded-2xl px-5 py-3 font-bold text-brand-brown">
          <span>Filtri{(filterAnimal !== 'all' || filterBrand !== 'all') ? ' (vklopljeni)' : ''}</span><span>{showFilters ? '▲' : '▼'}</span>
        </button>
        <div className={`${showFilters ? 'block' : 'hidden'} lg:block w-full lg:w-64 flex-shrink-0 space-y-8`}>
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-brand-brown">Filtri</h3>
              {(filterAnimal !== 'all' || filterBrand !== 'all' || filterSubcategory !== 'all') && (
                <button onClick={resetFilters} className="text-sm text-brand-orange hover:underline font-medium">
                  Počisti filtre
                </button>
              )}
            </div>
            
            {/* Animal Filter */}
            <div className="mb-6">
              <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">Žival</h4>
              <div className="flex flex-col gap-2">
                {['all', ...animals].map(animal => (
                  <button 
                    key={animal}
                    onClick={() => { setFilterAnimal(animal); setFilterSubcategory('all'); setFilterBrand('all'); }}
                    className={`text-left px-4 py-2 rounded-xl text-sm font-medium transition-colors ${filterAnimal === animal ? 'bg-brand-olive text-white shadow-sm' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}
                  >
                    {animal === 'all' ? 'Vse živali' : ANIMALS[animal]}
                  </button>
                ))}
              </div>
            </div>

            {/* Brand Filter */}
            <div className="mb-6">
              <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">Znamka</h4>
              <div className="flex flex-col gap-2 max-h-80 overflow-y-auto pr-1">
                {['all', ...brands].map((brand: any) => (
                  <button 
                    key={brand}
                    onClick={() => setFilterBrand(brand)}
                    className={`text-left px-4 py-2 rounded-xl text-sm font-medium transition-colors ${String(brand).startsWith(ND + ' ') ? 'ml-5' : ''} ${filterBrand === brand ? 'bg-brand-olive text-white shadow-sm' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}
                  >
                    {brand === 'all' ? 'Vse znamke' : brand === ND ? 'N&D (vse linije)' : String(brand).startsWith(ND + ' ') ? '↳ ' + brand.slice(4) : brand}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Product Grid */}
        <div className="flex-1">
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Išči po imenu izdelka …" className="w-full mb-6 px-5 py-3 rounded-full bg-white border border-brand-beige focus:border-brand-olive/40 focus:outline-none text-sm text-brand-brown" />
          {availableSubcategories.length > 0 && (
            <div className="mb-8 overflow-x-auto hide-scrollbar">
              <div className="flex gap-2">
                <button 
                  onClick={() => setFilterSubcategory('all')}
                  className={`whitespace-nowrap px-6 py-2.5 rounded-full text-sm font-medium transition-colors ${filterSubcategory === 'all' ? 'bg-brand-brown text-white shadow-sm' : 'bg-brand-light text-brand-brown hover:bg-brand-beige border border-brand-beige'}`}
                >
                  Vse ({gridProducts.length})
                </button>
                {availableSubcategories.map(sub => {
                  const count = products.filter(p => p.subcategory === sub && (filterAnimal === 'all' || p.category === filterAnimal) && brandOk(p.brand, filterBrand)).length;
                  return (
                    <button 
                      key={sub}
                      onClick={() => setFilterSubcategory(sub as string)}
                      className={`whitespace-nowrap px-6 py-2.5 rounded-full text-sm font-medium transition-colors ${filterSubcategory === sub ? 'bg-brand-brown text-white shadow-sm' : 'bg-brand-light text-brand-brown hover:bg-brand-beige border border-brand-beige'}`}
                    >
                      {sub} ({count})
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
            {gridProducts.length === 0 ? (
              <div className="col-span-full py-12 text-center text-gray-500">Za izbrane filtre ni izdelkov.</div>
            ) : (
              gridProducts.slice(0, visible).map(product => (
                <div key={product.id} className="bg-white rounded-3xl p-5 border border-brand-beige shadow-sm hover:shadow-md hover:border-brand-olive/30 transition-all group flex flex-col relative h-[360px]">
                  {/* Category Badge */}
                  <div className="absolute top-4 left-4 z-20 bg-brand-light text-brand-brown text-[10px] uppercase font-bold px-2 py-1 rounded border border-brand-beige shadow-sm">
                    {ANIMALS[product.category] || product.category}
                  </div>

                  {/* Wishlist Button */}
                  <button 
                    onClick={(e) => { e.preventDefault(); toggleWishlist(product.id); }}
                    className="absolute top-4 right-4 z-20 text-gray-300 hover:text-brand-orange transition-colors cursor-pointer"
                  >
                    <Heart size={20} fill={wishlistIds.includes(product.id) ? 'currentColor' : 'none'} className={wishlistIds.includes(product.id) ? 'text-brand-orange' : ''} />
                  </button>
                  
                  {/* Image */}
                  <Link to={`/izdelek/${product.id}`} className="block h-36 mb-4 mt-2 relative overflow-hidden group-hover:scale-105 transition-transform duration-300">
                    <img loading="lazy" src={product.image_url || "/nakimeras-logo.png"} alt={product.name} className="w-full h-full object-contain mix-blend-multiply" />
                  </Link>

                  {/* Content */}
                  <div className="flex flex-col flex-1">
                    <div className="text-[10px] uppercase font-bold text-gray-400 tracking-wider mb-2">{product.brand || product.category}</div>
                    <Link to={`/izdelek/${product.id}`} className="text-sm font-medium text-brand-brown mb-1 line-clamp-2 min-h-[40px] hover:text-brand-olive transition-colors">{product.name}</Link>
                    <p className="text-[10px] text-gray-400 mb-4 line-clamp-2">{product.description}</p>
                    
                    <div className="mt-auto w-full flex flex-col gap-3">
                      <span className="text-lg font-bold text-brand-orange text-center">{product.variants?.length > 1 ? 'od ' : ''}{Number(product.price).toFixed(2)} €</span>
                      <button 
                        onClick={(e) => { e.preventDefault(); addToCart(product); }}
                        className="bg-brand-olive text-white w-full rounded-full py-2.5 flex items-center justify-center shadow-sm hover:bg-brand-brown transition-colors gap-2 text-sm font-medium">
                        <ShoppingCart size={16} /> {product.ima_variante ? <><span className="hidden sm:inline">Izberi velikost</span><span className="sm:hidden">Velikost</span></> : <><span className="hidden sm:inline">Dodaj v košarico</span><span className="sm:hidden">V košarico</span></>}
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
          {gridProducts.length > visible && (
            <div className="text-center mt-10">
              <button onClick={() => setVisible(v => v + PAGE)} className="bg-brand-olive text-white px-8 py-3 rounded-full font-medium hover:bg-brand-brown transition-colors">
                Prikaži več ({gridProducts.length - visible} še)
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

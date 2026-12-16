import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Heart, ShoppingCart, ArrowLeft } from 'lucide-react';

interface ProductPageProps {
  products: any[];
  wishlistIds: number[];
  toggleWishlist: (id: number) => void;
  addToCart: (product: any) => void;
}

export default function ProductPage({ products, wishlistIds, toggleWishlist, addToCart }: ProductPageProps) {
  const { id } = useParams<{ id: string }>();
  const product = products.find(p => p.id === Number(id));
  const variants: any[] = product?.variants || [];
  const [vid, setVid] = useState<number | null>(null);
  useEffect(() => { if (product) document.title = `${product.name} – Nakimera's`; return () => { document.title = "Nakimera's – hrana za pse, mačke in male živali | spletna trgovina"; }; }, [product?.id]);
  useEffect(() => { const first = variants.find(v => !v.razprodano) || variants[0]; setVid(first ? first.id : null); }, [product?.id, variants.length]);
  const v = variants.find(x => x.id === vid);
  const shown = v ? { ...product, ckey: `${product.id}-${v.id}`, variant_id: v.id, velikost: v.velikost, price: v.price, teza_kg: v.teza_kg, sifra: v.sifra, image_url: v.image_url || product.image_url, name: `${product.name} – ${v.velikost}` } : product;

  if (!product) {
    return (
      <div className="flex-1 max-w-7xl mx-auto w-full px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-brand-brown mb-4">Izdelek ni bil najden</h2>
        <Link to="/katalog" className="text-brand-olive hover:underline">Nazaj v katalog</Link>
      </div>
    );
  }

  return (
    <div className="flex-1 max-w-7xl mx-auto w-full px-4 py-8 relative">
      <Link to="/katalog" className="inline-flex items-center gap-2 text-brand-olive hover:text-brand-brown font-medium mb-8 transition-colors">
        <ArrowLeft size={20} /> Nazaj na katalog
      </Link>

      <div className="bg-white rounded-3xl p-8 md:p-12 border border-brand-beige shadow-sm min-h-[60vh] flex flex-col md:flex-row gap-12">
        
        {/* Product Image */}
        <div className="w-full md:w-1/2 flex justify-center items-center relative group">
          <button 
            onClick={(e) => { e.preventDefault(); toggleWishlist(product.id); }}
            className="absolute top-4 right-4 z-20 text-gray-300 hover:text-brand-orange transition-colors cursor-pointer"
          >
            <Heart size={32} fill={wishlistIds.includes(product.id) ? 'currentColor' : 'none'} className={wishlistIds.includes(product.id) ? 'text-brand-orange' : ''} />
          </button>
          
          <img 
            src={shown?.image_url || "/nakimeras-logo.png"} 
            alt={product.name} 
            className="w-full max-w-[500px] h-auto object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-500" 
          />
        </div>

        {/* Product Details */}
        <div className="w-full md:w-1/2 flex flex-col justify-center">
          <div className="mb-6">
            <span className="inline-block bg-brand-light text-brand-brown text-sm font-bold uppercase tracking-wider px-3 py-1 rounded-full border border-brand-beige mb-4">
              {product.brand || product.category}
            </span>
            <h1 className="text-3xl md:text-5xl font-bold text-brand-brown leading-tight mb-4">{product.name}</h1>
            <p className="text-base text-gray-500 mb-8 leading-relaxed whitespace-pre-line max-h-[50vh] overflow-y-auto">{product.description}</p>
            
            {variants.length > 0 && (
              <div className="mb-6">
                <div className="text-sm font-bold text-brand-brown mb-2">Izberite pakiranje:</div>
                <div className="flex flex-wrap gap-2">
                  {variants.map(x => (
                    <button key={x.id} type="button" disabled={x.razprodano} onClick={() => setVid(x.id)}
                      className={`px-4 py-2.5 rounded-xl border text-sm font-medium transition-colors ${vid === x.id ? 'bg-brand-olive text-white border-brand-olive' : 'bg-white text-brand-brown border-brand-beige hover:border-brand-olive'} disabled:opacity-40 disabled:line-through`}>
                      {x.velikost} <span className={vid === x.id ? 'text-white/80' : 'text-gray-500'}>· {Number(x.price).toFixed(2)} €</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="flex items-end gap-4 mb-10">
              <span className="text-5xl font-black text-brand-orange">{Number(shown.price).toFixed(2)} €</span>
              {v && <span className="text-gray-500 mb-2">{v.velikost}</span>}
            </div>

            <button 
              disabled={!!v && v.razprodano}
              onClick={() => addToCart(shown)}
              className="w-full md:w-auto bg-brand-olive text-white px-10 py-4 rounded-full text-lg font-bold shadow-lg hover:shadow-xl hover:bg-brand-brown transition-all flex items-center justify-center gap-3 transform hover:-translate-y-1"
            >
              <ShoppingCart size={24} />
              Dodaj v košarico
            </button>
          </div>

          <div className="mt-8 border-t border-gray-100 pt-8 space-y-4">
            <div className="flex gap-4 text-sm text-gray-600">
              <span className="font-bold w-32">Kategorija:</span>
              <span>{({dog:'Psi',cat:'Mačke',small_animal:'Male živali',bird:'Ptice',reptile:'Teraristika',fish:'Akvaristika'} as any)[product.category] || product.category}</span>
            </div>
            {product.subcategory && (
              <div className="flex gap-4 text-sm text-gray-600">
                <span className="font-bold w-32">Vrsta:</span>
                <span>{product.subcategory}</span>
              </div>
            )}
            {shown.sifra && (
              <div className="flex gap-4 text-sm text-gray-600">
                <span className="font-bold w-32">Šifra:</span>
                <span>{shown.sifra}</span>
              </div>
            )}
            <div className="flex gap-4 text-sm text-gray-600">
              <span className="font-bold w-32">Stanje ambalaže:</span>
              <span>{product.stanje_ambalaze || 'Novo'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

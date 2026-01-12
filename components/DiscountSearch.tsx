
import React, { useState, useMemo } from 'react';
import { Company, Brand, Category, Product, Discount, HierarchyLevel, DiscountStatus } from '../types';
import { Search, ChevronRight, Trash2, Edit2, Filter, Layers, ShieldCheck, ShieldAlert, CreditCard, MessageSquare, Package, FolderTree, Tag, Info } from 'lucide-react';

interface SearchResult {
  discount: Discount;
  company: Company;
  brand: Brand;
  category?: Category;
  product?: Product;
  level: HierarchyLevel;
}

interface DiscountSearchProps {
  companies: Company[];
  initialQuery?: string;
  onDeleteDiscount: (id: string) => void;
  onEditDiscount: (discount: Discount, companyName: string, brandName: string, level: HierarchyLevel, categoryName?: string, productName?: string) => void;
}

const DiscountSearch: React.FC<DiscountSearchProps> = ({ companies, initialQuery = '', onDeleteDiscount, onEditDiscount }) => {
  const [query, setQuery] = useState(initialQuery);
  const [filterCompany, setFilterCompany] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<string>('newest');

  const uniqueCompanies = useMemo(() => Array.from(new Set(companies.map(c => c.name))), [companies]);

  const results = useMemo(() => {
    const flatResults: SearchResult[] = [];
    const lowerQuery = query.toLowerCase().trim();

    companies.forEach(company => {
      if (filterCompany !== 'all' && company.name !== filterCompany) return;
      company.brands.forEach(brand => {
        const processDiscount = (d: Discount, lvl: HierarchyLevel, cat?: Category, prod?: Product) => {
          if (filterType !== 'all') {
            if (filterType === 'cumulative' && !d.isCumulative) return;
            if (filterType === 'simple' && d.isCumulative) return;
          }
          if (filterStatus !== 'all' && d.status !== filterStatus) return;

          const searchString = `${company.name} ${brand.name} ${cat?.name || ''} ${prod?.name || ''} ${d.description}`.toLowerCase();
          if (lowerQuery && !searchString.includes(lowerQuery)) return;

          flatResults.push({ discount: d, company, brand, category: cat, product: prod, level: lvl });
        };
        brand.discounts.forEach(d => processDiscount(d, 'brand'));
        brand.categories.forEach(category => {
          category.discounts.forEach(d => processDiscount(d, 'category', category));
          category.products.forEach(product => { product.discounts.forEach(d => processDiscount(d, 'product', category, product)); });
        });
        brand.products.forEach(product => { product.discounts.forEach(d => processDiscount(d, 'product', undefined, product)); });
      });
    });

    return flatResults.sort((a, b) => {
      const dateA = new Date(a.discount.updatedAt).getTime();
      const dateB = new Date(b.discount.updatedAt).getTime();
      if (sortOrder === 'newest') return dateB - dateA;
      if (sortOrder === 'highest') return b.discount.amount - a.discount.amount;
      return dateA - dateB;
    });
  }, [companies, query, filterCompany, filterType, filterStatus, sortOrder]);

  const getStatusDisplay = (status: DiscountStatus) => {
    switch (status) {
      case 'applied': return { label: 'APLICADO', color: 'bg-emerald-500 text-white', icon: ShieldCheck };
      case 'pending': return { label: 'PENDIENTE', color: 'bg-orange-500 text-white', icon: ShieldAlert };
      case 'payment': return { label: 'POR PAGOS', color: 'bg-violet-600 text-white', icon: CreditCard };
      default: return { label: 'APLICADO', color: 'bg-emerald-500 text-white', icon: ShieldCheck };
    }
  };

  const getLevelStyle = (level: HierarchyLevel) => {
    switch (level) {
      case 'brand': return { label: 'A NIVEL MARCA', color: 'bg-neon', icon: Tag };
      case 'category': return { label: 'A NIVEL CATEGORÍA', color: 'bg-olive', icon: FolderTree };
      case 'product': return { label: 'A NIVEL PRODUCTO', color: 'bg-sand', icon: Package };
      default: return { label: 'GENERAL', color: 'bg-teal', icon: Info };
    }
  };

  return (
    <div className="space-y-10">
      {/* Search Header */}
      <div className="bg-teal/10 p-8 xl:p-12 rounded-[3.5rem] border border-teal/30 space-y-8 shadow-[0_20px_50px_rgba(0,0,0,0.3)]">
        <div className="flex flex-col xl:flex-row gap-6">
          <div className="relative flex-1 group">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-olive w-6 h-6 group-focus-within:text-neon transition-colors" />
            <input type="text" placeholder="¿Qué descuento buscas? Empresa, marca, producto..." value={query} onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-16 pr-8 py-6 bg-navy/60 border border-teal/40 rounded-[2.5rem] text-sand placeholder:text-olive/30 focus:border-neon focus:ring-1 focus:ring-neon transition-all outline-none font-bold text-lg" />
          </div>
          <div className="flex gap-4">
            <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}
              className="px-8 py-4 bg-teal/20 border border-teal/30 rounded-[2rem] text-[10px] font-black text-neon outline-none cursor-pointer uppercase tracking-[0.2em] hover:bg-teal/30 transition-all">
              <option value="newest" className="bg-navy">MÁS RECIENTES</option>
              <option value="highest" className="bg-navy">MAYOR DESCUENTO %</option>
              <option value="oldest" className="bg-navy">MÁS ANTIGUOS</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 border-t border-teal/20 pt-8">
          <div className="flex items-center gap-3 mr-4">
            <Filter className="w-5 h-5 text-olive" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-olive">Filtrado Avanzado:</span>
          </div>
          
          <select value={filterCompany} onChange={(e) => setFilterCompany(e.target.value)}
            className="bg-navy/80 border border-teal/40 px-6 py-3 rounded-2xl text-[10px] font-black text-sand outline-none uppercase tracking-widest hover:border-neon transition-all">
            <option value="all" className="bg-navy">TODAS LAS EMPRESAS</option>
            {uniqueCompanies.map(c => <option key={c} value={c} className="bg-navy">{c.toUpperCase()}</option>)}
          </select>
          
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-navy/80 border border-teal/40 px-6 py-3 rounded-2xl text-[10px] font-black text-sand outline-none uppercase tracking-widest hover:border-neon transition-all">
            <option value="all" className="bg-navy">ESTADO: TODOS</option>
            <option value="applied" className="bg-navy">APLICADOS</option>
            <option value="pending" className="bg-navy">PENDIENTES</option>
            <option value="payment" className="bg-navy">POR PAGOS</option>
          </select>

          <select value={filterType} onChange={(e) => setFilterType(e.target.value)}
            className="bg-navy/80 border border-teal/40 px-6 py-3 rounded-2xl text-[10px] font-black text-sand outline-none uppercase tracking-widest hover:border-neon transition-all">
            <option value="all" className="bg-navy">CONCORDANCIA: TODAS</option>
            <option value="cumulative" className="bg-navy">SÍ (CUMULATIVO)</option>
            <option value="simple" className="bg-navy">NO (SIMPLE)</option>
          </select>

          <div className="ml-auto text-[10px] font-black text-neon uppercase tracking-widest bg-neon/10 px-4 py-2 rounded-full border border-neon/20">
            {results.length} coincidencias
          </div>
        </div>
      </div>

      {/* Results Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {results.map((result, idx) => {
          const levelInfo = getLevelStyle(result.level);
          const LevelIcon = levelInfo.icon;
          
          return (
            <div key={`${result.discount.id}-${idx}`} className="bg-teal/10 rounded-[3.5rem] border border-teal/30 hover:border-neon transition-all flex flex-col h-full overflow-hidden group shadow-xl">
              
              {/* Card Body */}
              <div className="p-10 flex flex-col h-full space-y-8">
                
                {/* Header: Company & Brand */}
                <div className="text-center space-y-2">
                  <div className="flex items-center justify-center gap-2 text-[10px] text-olive font-black uppercase tracking-[0.3em]">
                    <span>{result.company.name}</span>
                    <ChevronRight className="w-3 h-3 text-neon/40" />
                    <span className="text-neon">{result.brand.name}</span>
                  </div>
                  <h3 className="text-2xl font-black text-sand tracking-tighter leading-tight group-hover:text-neon transition-colors duration-300">
                    {result.product?.name || result.category?.name || result.brand.name}
                  </h3>
                </div>

                {/* CENTRAL HIERARCHY BADGE */}
                <div className="flex justify-center py-2">
                  <div className={`flex items-center gap-3 px-6 py-3 rounded-full ${levelInfo.color} text-navy font-black text-[10px] tracking-[0.2em] shadow-lg animate-in zoom-in-95 duration-500`}>
                    <LevelIcon className="w-4 h-4" />
                    {levelInfo.label}
                  </div>
                </div>

                {/* Description */}
                <div className="bg-navy/50 p-6 rounded-[2.5rem] border border-teal/20 relative overflow-hidden flex-1">
                  <div className="flex items-center gap-2 mb-3 text-neon/40">
                    <MessageSquare className="w-4 h-4" />
                    <span className="text-[9px] font-black uppercase tracking-widest">Condiciones / Notas</span>
                  </div>
                  <p className="text-xs leading-relaxed text-sand/70 font-medium line-clamp-4 italic">
                    "{result.discount.description || 'Sin descripción adicional disponible.'}"
                  </p>
                </div>

                {/* Value & Actions */}
                <div className="space-y-6 pt-4">
                  <div className={`p-8 rounded-[2.5rem] border transition-all duration-500 ${result.discount.isCumulative ? 'bg-navy border-neon/30' : 'bg-teal/20 border-teal/30'}`}>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[10px] font-black text-olive uppercase tracking-widest">{result.discount.isCumulative ? 'TOTAL CONCORDANCIA' : 'DESCUENTO SIMPLE'}</span>
                      {result.discount.isCumulative && <Layers className="w-5 h-5 text-neon animate-pulse" />}
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-3">
                      {result.discount.isCumulative && result.discount.steps ? (
                        result.discount.steps.map((step, sIdx) => (
                          <React.Fragment key={sIdx}>
                            <div className={`flex flex-col items-center justify-center px-4 py-2 rounded-xl text-navy font-black ${getStatusDisplay(step.status).color}`}>
                              <span className="text-base leading-none">{step.amount}%</span>
                            </div>
                            {sIdx < (result.discount.steps?.length || 0) - 1 && <span className="text-neon font-black text-xl">+</span>}
                          </React.Fragment>
                        ))
                      ) : (
                        <div className={`flex flex-col items-center justify-center px-8 py-5 rounded-3xl w-full text-navy font-black shadow-[0_0_20px_rgba(0,0,0,0.1)] ${getStatusDisplay(result.discount.status).color}`}>
                          <span className="text-4xl leading-none">{result.discount.amount}%</span>
                          <span className="text-[10px] mt-2 uppercase tracking-[0.2em] opacity-80">{getStatusDisplay(result.discount.status).label}</span>
                        </div>
                      )}
                    </div>

                    {result.discount.isCumulative && (
                      <div className="mt-6 pt-6 border-t border-teal/30 flex justify-between items-center">
                         <span className="text-[10px] font-black text-olive uppercase tracking-[0.4em]">EFECTIVO:</span>
                         <span className="text-4xl font-black text-neon tracking-tighter">{result.discount.amount}%</span>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-3">
                    <button onClick={() => onEditDiscount(result.discount, result.company.name, result.brand.name, result.level, result.category?.name, result.product?.name)} 
                      className="flex-1 py-4 bg-navy border border-teal/40 text-sand hover:text-neon hover:border-neon font-black rounded-2xl text-[10px] uppercase tracking-widest transition-all active:scale-95 shadow-md">
                      <Edit2 className="w-4 h-4 inline mr-2" /> Editar
                    </button>
                    <button onClick={() => onDeleteDiscount(result.discount.id)} 
                      className="p-4 bg-navy border border-teal/40 text-olive hover:text-red-500 hover:border-red-500/30 font-black rounded-2xl transition-all active:scale-95 shadow-md">
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DiscountSearch;

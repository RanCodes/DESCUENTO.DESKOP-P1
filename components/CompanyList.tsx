
import React, { useState } from 'react';
import { 
  Building2, 
  Tag, 
  ChevronDown, 
  ChevronRight, 
  Package, 
  FolderTree,
  Trash2,
  Edit2,
  Plus,
  Clock,
  Layers,
  ShieldCheck,
  ShieldAlert,
  CreditCard
} from 'lucide-react';
import { Company, Brand, Category, Product, Discount, HierarchyLevel, DiscountStatus } from '../types';

interface CompanyListProps {
  companies: Company[];
  onDeleteDiscount: (id: string, description: string, context: any) => void;
  onEditDiscount: (discount: Discount, companyName: string, brandName: string, level: HierarchyLevel, categoryName?: string, productName?: string) => void;
  onAddContext: (ctx: { companyName: string; brandName?: string; categoryName?: string; productName?: string; level: HierarchyLevel }) => void;
}

const CompanyList: React.FC<CompanyListProps> = ({ companies, onDeleteDiscount, onEditDiscount, onAddContext }) => {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  const toggleExpand = (id: string) => {
    const next = new Set(expandedItems);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setExpandedItems(next);
  };

  if (companies.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-32 bg-teal/5 rounded-[3rem] border-4 border-dashed border-teal/20">
        <div className="w-24 h-24 bg-teal/10 rounded-full flex items-center justify-center mb-8">
          <Building2 className="w-12 h-12 text-olive/30" />
        </div>
        <h3 className="text-2xl font-black text-sand">SIN REGISTROS</h3>
        <p className="text-olive mt-3 text-center max-w-xs font-black uppercase text-[10px] tracking-widest">Utiliza el botón superior para empezar</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {companies.map(company => (
        <div key={company.id} className="bg-teal/10 rounded-[2.5rem] border border-teal/30 overflow-hidden group/company">
          <div className="p-6 flex items-center justify-between cursor-pointer hover:bg-teal/20 transition-colors">
            <div className="flex items-center gap-5 flex-1" onClick={() => toggleExpand(company.id)}>
              <div className="w-14 h-14 bg-navy rounded-2xl flex items-center justify-center text-neon border border-teal/50">
                <Building2 className="w-7 h-7" />
              </div>
              <div>
                <h3 className="font-black text-neon text-lg tracking-tight uppercase">{company.name}</h3>
                <p className="text-[10px] text-olive uppercase tracking-widest font-black mt-1">{company.brands.length} MARCAS ASOCIADAS</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button 
                onClick={(e) => { e.stopPropagation(); onAddContext({ companyName: company.name, level: 'brand' }); }}
                className="flex items-center gap-2 bg-neon/10 hover:bg-neon text-neon hover:text-navy px-5 py-2.5 rounded-xl text-[10px] font-black border border-neon/30 transition-all uppercase tracking-widest active:scale-95"
              >
                <Plus className="w-4 h-4" /> NUEVA MARCA
              </button>
              <div onClick={() => toggleExpand(company.id)} className="p-2">
                {expandedItems.has(company.id) ? <ChevronDown className="w-6 h-6 text-olive" /> : <ChevronRight className="w-6 h-6 text-olive" />}
              </div>
            </div>
          </div>

          {expandedItems.has(company.id) && (
            <div className="border-t border-teal/30 bg-navy/20 p-6 space-y-4">
              {company.brands.map(brand => (
                <BrandItem 
                  key={brand.id} 
                  brand={brand} 
                  companyName={company.name}
                  expandedItems={expandedItems}
                  onToggleExpand={toggleExpand}
                  onDelete={onDeleteDiscount}
                  onEdit={onEditDiscount}
                  onAddContext={onAddContext}
                />
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

const BrandItem: React.FC<{ 
  brand: Brand; 
  companyName: string;
  expandedItems: Set<string>;
  onToggleExpand: (id: string) => void;
  onDelete: (id: string, desc: string, ctx: any) => void;
  onEdit: (discount: Discount, companyName: string, brandName: string, level: HierarchyLevel, categoryName?: string, productName?: string) => void;
  onAddContext: (ctx: { companyName: string; brandName?: string; categoryName?: string; productName?: string; level: HierarchyLevel }) => void;
}> = ({ brand, companyName, expandedItems, onToggleExpand, onDelete, onEdit, onAddContext }) => {
  const isExpanded = expandedItems.has(brand.id);

  return (
    <div className="bg-navy/40 border border-teal/20 rounded-[2rem] overflow-hidden group/brand">
      <div className="p-4 flex items-center justify-between cursor-pointer hover:bg-teal/10 transition-colors">
        <div className="flex items-center gap-4 flex-1" onClick={() => onToggleExpand(brand.id)}>
          <div className="w-10 h-10 bg-teal/20 rounded-xl flex items-center justify-center border border-teal/30">
            <Tag className="w-5 h-5 text-neon" />
          </div>
          <span className="font-black text-sand tracking-widest text-[11px] uppercase">{brand.name}</span>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={(e) => { e.stopPropagation(); onAddContext({ companyName, brandName: brand.name, level: 'category' }); }}
            className="flex items-center gap-1.5 bg-navy border border-teal/30 hover:border-neon/50 text-olive hover:text-neon px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all active:scale-95"
          >
            <Plus className="w-3.5 h-3.5" /> ESTRUCTURA
          </button>
          <div onClick={() => onToggleExpand(brand.id)} className="p-1">
            {isExpanded ? <ChevronDown className="w-5 h-5 text-olive" /> : <ChevronRight className="w-5 h-5 text-olive" />}
          </div>
        </div>
      </div>

      {isExpanded && (
        <div className="px-5 pb-5 space-y-4">
          {brand.discounts.map(d => (
            <DiscountRow 
              key={d.id} 
              discount={d} 
              onDelete={() => onDelete(d.id, d.description, { discount: d, companyName, brandName: brand.name, level: 'brand' })} 
              onEdit={() => onEdit(d, companyName, brand.name, 'brand')} 
              label="MARCA" 
            />
          ))}

          {brand.categories.map(cat => (
            <div key={cat.id} className="bg-teal/5 rounded-3xl p-5 border border-teal/20 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FolderTree className="w-4 h-4 text-neon" />
                  <span className="text-[10px] font-black text-olive uppercase tracking-widest">{cat.name}</span>
                </div>
                <button 
                  onClick={() => onAddContext({ companyName, brandName: brand.name, categoryName: cat.name, level: 'product' })}
                  className="text-[8px] font-black text-neon hover:text-white bg-navy border border-neon/20 px-3 py-1 rounded-lg transition-all"
                >
                  + PRODUCTO
                </button>
              </div>
              
              <div className="space-y-2">
                {cat.discounts.map(d => (
                  <DiscountRow 
                    key={d.id} 
                    discount={d} 
                    onDelete={() => onDelete(d.id, d.description, { discount: d, companyName, brandName: brand.name, level: 'category', categoryName: cat.name })} 
                    onEdit={() => onEdit(d, companyName, brand.name, 'category', cat.name)} 
                    label="CATEGORÍA" 
                  />
                ))}
              </div>

              {cat.products.map(prod => (
                <div key={prod.id} className="pl-6 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Package className="w-4 h-4 text-olive" />
                      <span className="text-[11px] font-bold text-sand uppercase tracking-wider">{prod.name}</span>
                    </div>
                    <button 
                      onClick={() => onAddContext({ companyName, brandName: brand.name, categoryName: cat.name, productName: prod.name, level: 'product' })}
                      className="text-[8px] font-black text-neon/60 hover:text-neon transition-colors"
                    >
                      + DESCUENTO
                    </button>
                  </div>
                  <div className="space-y-2">
                    {prod.discounts.map(d => (
                      <DiscountRow 
                        key={d.id} 
                        discount={d} 
                        onDelete={() => onDelete(d.id, d.description, { discount: d, companyName, brandName: brand.name, level: 'product', categoryName: cat.name, productName: prod.name })} 
                        onEdit={() => onEdit(d, companyName, brand.name, 'product', cat.name, prod.name)} 
                        label="PRODUCTO" 
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const DiscountRow: React.FC<{ discount: Discount; onDelete: () => void; onEdit: () => void; label: string }> = ({ discount, onDelete, onEdit, label }) => {
  const getStatusInfo = (status: DiscountStatus) => {
    switch (status) {
      case 'applied': return { label: 'APLICADO', color: 'bg-neon text-navy' };
      case 'pending': return { label: 'PEND', color: 'bg-olive text-navy' };
      case 'payment': return { label: 'PAGO', color: 'bg-sand text-navy' };
      default: return { label: 'APLICADO', color: 'bg-neon text-navy' };
    }
  };

  return (
    <div className="flex items-center justify-between bg-navy p-3 rounded-2xl border border-teal/30 hover:border-neon/30 transition-all group">
      <div className="flex items-center gap-4">
        <div className={`text-xs font-black flex flex-col items-center justify-center gap-0.5 px-4 py-2 rounded-xl min-w-[5.5rem] border ${getStatusInfo(discount.status).color} border-neon/20`}>
          <span className="text-lg">{discount.amount}%</span>
          <span className="text-[7px] tracking-tighter uppercase font-black">{getStatusInfo(discount.status).label}</span>
        </div>

        <div>
          <p className="text-[12px] font-bold text-sand tracking-wide uppercase">{discount.description || 'GENERAL'}</p>
          <div className="flex items-center gap-3 mt-1">
            <span className="text-[8px] text-neon/60 font-black uppercase tracking-[0.2em]">{label}</span>
            <div className="flex items-center gap-1">
              <Clock className="w-2.5 h-2.5 text-olive" />
              <span className="text-[8px] text-olive font-bold uppercase">{new Date(discount.updatedAt).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
      </div>
      <div className="flex gap-1">
        <button onClick={onEdit} className="p-2 text-olive hover:text-neon transition-colors"><Edit2 className="w-4 h-4" /></button>
        <button onClick={onDelete} className="p-2 text-olive hover:text-red-400 transition-colors"><Trash2 className="w-4 h-4" /></button>
      </div>
    </div>
  );
};

export default CompanyList;


import React, { useState, useMemo } from 'react';
import { X, Building2, Tag, Calendar, Plus, Minus, History, FolderTree, Layers, Package, FileText, Clock } from 'lucide-react';
import { Company, Brand, Category, Product, Discount, HierarchyLevel, DiscountStatus, DiscountStep } from '../types';

interface AddEntryModalProps {
  onClose: () => void;
  onSubmit: (company: Company) => void;
  existingCompanies: Company[];
  initialContext?: {
    discount?: Discount;
    companyName?: string;
    brandName?: string;
    categoryName?: string;
    productName?: string;
    level?: HierarchyLevel;
    isEdit?: boolean;
  };
}

const AddEntryModal: React.FC<AddEntryModalProps> = ({ onClose, onSubmit, existingCompanies, initialContext }) => {
  const [level, setLevel] = useState<HierarchyLevel>(initialContext?.level || 'brand');
  const [isCumulative, setIsCumulative] = useState(!!initialContext?.discount?.isCumulative);
  
  const [steps, setSteps] = useState<DiscountStep[]>(() => {
    if (initialContext?.discount?.steps && initialContext.discount.steps.length > 0) {
      return [...initialContext.discount.steps];
    }
    return [{ 
      amount: initialContext?.discount?.amount || 0, 
      status: initialContext?.discount?.status || 'applied' 
    }];
  });

  const [formData, setFormData] = useState({
    companyName: initialContext?.companyName || '',
    brandName: initialContext?.brandName || '',
    categoryName: initialContext?.categoryName || '',
    productName: initialContext?.productName || '',
    description: initialContext?.discount?.description || '',
    createdAt: initialContext?.discount?.createdAt 
      ? new Date(initialContext.discount.createdAt).toISOString().split('T')[0] 
      : new Date().toISOString().split('T')[0],
    endDate: initialContext?.discount?.endDate 
      ? new Date(initialContext.discount.endDate).toISOString().split('T')[0] 
      : ''
  });

  const handleCompanyChange = (val: string) => {
    setFormData(prev => ({ ...prev, companyName: val, brandName: '', categoryName: '', productName: '' }));
  };

  const handleBrandChange = (val: string) => {
    setFormData(prev => ({ ...prev, brandName: val, categoryName: '', productName: '' }));
  };

  const handleCategoryChange = (val: string) => {
    setFormData(prev => ({ ...prev, categoryName: val, productName: '' }));
  };

  const toggleCumulative = () => {
    const newState = !isCumulative;
    setIsCumulative(newState);
    if (newState && steps.length < 2) {
      setSteps([...steps, { amount: 0, status: 'applied' }]);
    }
  };

  const calculateEffective = (s: DiscountStep[]) => {
    let decimalRemaining = 1;
    s.forEach(step => decimalRemaining *= (1 - (step.amount / 100)));
    return parseFloat(((1 - decimalRemaining) * 100).toFixed(2));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const discountId = initialContext?.discount?.id || 'd_' + Math.random().toString(36).substr(2, 9);
    const now = new Date().toISOString();

    const discount: Discount = {
      id: discountId,
      amount: isCumulative ? calculateEffective(steps) : steps[0].amount,
      steps: isCumulative ? steps : undefined,
      isCumulative,
      status: steps[0].status,
      type: 'percentage',
      description: formData.description || 'Sin descripción',
      endDate: formData.endDate ? new Date(formData.endDate).toISOString() : undefined,
      createdAt: new Date(formData.createdAt).toISOString(),
      updatedAt: now
    };

    // Estructura simplificada para el envío (App se encarga de mezclarla)
    onSubmit({
      id: 'c_' + Math.random().toString(36).substr(2, 9),
      name: formData.companyName,
      brands: [{
        id: 'b_' + Math.random().toString(36).substr(2, 9),
        name: formData.brandName,
        categories: (level === 'category' || level === 'product') && formData.categoryName ? [{
          id: 'cat_' + Math.random().toString(36).substr(2, 9),
          name: formData.categoryName,
          products: level === 'product' ? [{ id: 'p_' + Math.random().toString(36).substr(2, 9), name: formData.productName, discounts: [discount] }] : [],
          discounts: level === 'category' ? [discount] : []
        }] : [],
        products: (level === 'product' && !formData.categoryName) ? [{ id: 'p_' + Math.random().toString(36).substr(2, 9), name: formData.productName, discounts: [discount] }] : [],
        discounts: level === 'brand' ? [discount] : []
      }]
    });
    onClose();
  };

  const companySuggestions = useMemo(() => Array.from(new Set(existingCompanies.map(c => c.name))), [existingCompanies]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/95 backdrop-blur-xl p-4 overflow-hidden">
      <div className="bg-navy border border-teal/40 w-full max-w-5xl rounded-[3rem] shadow-[0_0_50px_rgba(0,0,0,0.5)] flex flex-col animate-modal max-h-[96vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-8 bg-teal/10 shrink-0 border-b border-teal/30">
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 bg-neon rounded-2xl flex items-center justify-center text-navy shadow-[0_0_20px_rgba(219,242,39,0.3)]">
               {initialContext?.isEdit ? <History className="w-7 h-7" /> : <Plus className="w-7 h-7" />}
            </div>
            <div>
              <h2 className="text-2xl font-black text-neon tracking-tighter uppercase leading-none">
                {initialContext?.isEdit ? 'EDITAR REGISTRO' : 'NUEVO REGISTRO'}
              </h2>
              <p className="text-olive text-[10px] font-black uppercase tracking-[0.2em] mt-2">NIVEL DE APLICACIÓN: {level}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-teal/30 rounded-full transition-all text-olive">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-10 pb-10 space-y-12 no-scrollbar pt-8">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            
            {/* Columna Izquierda: Jerarquía y Entidades */}
            <div className="lg:col-span-5 space-y-8">
              <div className="space-y-4">
                <label className="text-[10px] font-black text-neon uppercase tracking-[0.3em] ml-1">Configuración de Estructura</label>
                <div className="flex p-1 bg-teal/5 rounded-2xl gap-1 border border-teal/20">
                  {[
                    { id: 'brand', label: 'Marca' },
                    { id: 'category', label: 'Categoría' },
                    { id: 'product', label: 'Producto' }
                  ].map(l => (
                    <button key={l.id} type="button" onClick={() => setLevel(l.id as any)} disabled={initialContext?.isEdit}
                      className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all ${level === l.id ? 'bg-neon text-navy' : 'text-olive hover:text-sand'}`}>
                      {l.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-6">
                <div className="space-y-2 group">
                  <label className="text-[10px] font-black text-olive uppercase tracking-widest ml-1 flex items-center gap-2">
                    <Building2 className="w-3 h-3" /> Empresa
                  </label>
                  <input required list="companies-list" type="text" placeholder="EJ. EMPRESA MATRIZ"
                    className="w-full px-6 py-4 bg-teal/10 border border-teal/30 rounded-2xl focus:border-neon focus:ring-1 focus:ring-neon transition-all text-sand font-bold outline-none placeholder:text-teal/40"
                    value={formData.companyName} onChange={e => handleCompanyChange(e.target.value)} />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-olive uppercase tracking-widest ml-1 flex items-center gap-2">
                    <Tag className="w-3 h-3" /> Marca
                  </label>
                  <input required type="text" placeholder="NOMBRE DE LA MARCA"
                    className="w-full px-6 py-4 bg-teal/10 border border-teal/30 rounded-2xl focus:border-neon transition-all text-sand font-bold outline-none placeholder:text-teal/40"
                    value={formData.brandName} onChange={e => handleBrandChange(e.target.value)} />
                </div>

                {(level === 'category' || level === 'product') && (
                  <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                    <label className="text-[10px] font-black text-olive uppercase tracking-widest ml-1 flex items-center gap-2">
                      <FolderTree className="w-3 h-3" /> Categoría
                    </label>
                    <input required type="text" placeholder="EJ. LÁCTEOS, BEBIDAS..."
                      className="w-full px-6 py-4 bg-teal/10 border border-teal/30 rounded-2xl focus:border-neon transition-all text-sand font-bold outline-none placeholder:text-teal/40"
                      value={formData.categoryName} onChange={e => handleCategoryChange(e.target.value)} />
                  </div>
                )}

                {level === 'product' && (
                  <div className="space-y-2 animate-in fade-in slide-in-from-top-4">
                    <label className="text-[10px] font-black text-olive uppercase tracking-widest ml-1 flex items-center gap-2">
                      <Package className="w-3 h-3" /> Producto
                    </label>
                    <input required type="text" placeholder="NOMBRE DEL PRODUCTO"
                      className="w-full px-6 py-4 bg-teal/10 border border-teal/30 rounded-2xl focus:border-neon transition-all text-sand font-bold outline-none placeholder:text-teal/40"
                      value={formData.productName} onChange={e => setFormData({ ...formData, productName: e.target.value })} />
                  </div>
                )}
              </div>

              {/* Sección de Fechas restaurada */}
              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-olive uppercase tracking-widest ml-1 flex items-center gap-2">
                    <Clock className="w-3 h-3" /> Creación
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neon/60 pointer-events-none" />
                    <input type="date" required
                      className="w-full pl-12 pr-4 py-4 bg-teal/10 border border-teal/30 rounded-2xl focus:border-neon transition-all text-xs font-black text-sand outline-none appearance-none"
                      value={formData.createdAt} onChange={e => setFormData({...formData, createdAt: e.target.value})} />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-olive uppercase tracking-widest ml-1 flex items-center gap-2">
                    <Calendar className="w-3 h-3" /> Vencimiento
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/60 pointer-events-none" />
                    <input type="date"
                      className="w-full pl-12 pr-4 py-4 bg-teal/10 border border-teal/30 rounded-2xl focus:border-neon transition-all text-xs font-black text-sand outline-none appearance-none"
                      value={formData.endDate} onChange={e => setFormData({...formData, endDate: e.target.value})} />
                  </div>
                </div>
              </div>
            </div>

            {/* Columna Derecha: Descuentos y Descripción */}
            <div className="lg:col-span-7 space-y-8">
              <div className="bg-teal/5 p-8 rounded-[3rem] border border-teal/30 space-y-8">
                <div className="flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="text-xs font-black text-neon uppercase tracking-[0.2em]">Configurar Porcentajes</span>
                    <span className="text-[9px] text-olive font-black uppercase tracking-widest mt-1">Define tramos y estados individuales</span>
                  </div>
                  <button type="button" onClick={toggleCumulative}
                    className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all shadow-xl ${isCumulative ? 'bg-neon text-navy border-neon shadow-neon/10' : 'text-olive border-teal/30 hover:border-neon/50'}`}>
                    MODO CONCORDANCIA
                  </button>
                </div>

                <div className="space-y-5">
                  {steps.map((step, idx) => (
                    <div key={idx} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 p-5 bg-navy border border-teal/40 rounded-[2.5rem] relative group/step hover:border-neon/30 transition-all">
                      <div className="flex items-center gap-3 bg-teal/10 px-6 py-4 rounded-2xl border border-teal/20 focus-within:border-neon transition-all">
                        <input required type="number" step="0.01" placeholder="0" className="w-20 bg-transparent text-3xl font-black text-neon outline-none"
                          value={step.amount === 0 ? '' : step.amount} onChange={e => { const n = [...steps]; n[idx].amount = Number(e.target.value); setSteps(n); }} />
                        <span className="text-olive font-black text-xl">%</span>
                      </div>
                      
                      <div className="flex-1 grid grid-cols-3 gap-2 p-1 bg-navy/80 rounded-2xl border border-teal/20">
                        {[
                          { id: 'applied', label: 'APLIC' },
                          { id: 'pending', label: 'NO APL' },
                          { id: 'payment', label: 'PAGOS' }
                        ].map(s => (
                          <button key={s.id} type="button" onClick={() => { const n = [...steps]; n[idx].status = s.id as any; setSteps(n); }}
                            className={`py-3 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${step.status === s.id ? 'bg-neon text-navy shadow-lg' : 'text-olive/50 hover:text-sand hover:bg-teal/5'}`}>
                            {s.label}
                          </button>
                        ))}
                      </div>

                      {isCumulative && steps.length > 1 && (
                        <button type="button" onClick={() => setSteps(steps.filter((_, i) => i !== idx))} 
                          className="p-3 text-red-500/50 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all">
                          <Minus className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  ))}
                  
                  {isCumulative && (
                    <button type="button" onClick={() => setSteps([...steps, { amount: 0, status: 'applied' }])}
                      className="w-full py-4 border-2 border-dashed border-teal/20 rounded-[2rem] text-[10px] font-black text-olive hover:text-neon hover:border-neon/30 transition-all uppercase tracking-widest flex items-center justify-center gap-3 bg-teal/5">
                      <Plus className="w-4 h-4" /> Añadir Tramo de Concordancia
                    </button>
                  )}
                </div>

                {isCumulative && (
                  <div className="p-8 bg-navy border border-neon/30 rounded-[2.5rem] flex justify-between items-center shadow-inner">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-neon/10 rounded-xl flex items-center justify-center text-neon"><Layers className="w-5 h-5" /></div>
                      <span className="text-[11px] font-black text-olive tracking-[0.3em] uppercase">Total Efectivo</span>
                    </div>
                    <span className="text-4xl font-black text-neon tracking-tighter">{calculateEffective(steps)}%</span>
                  </div>
                )}
              </div>

              {/* Textarea de Descripción restaurada */}
              <div className="space-y-3">
                <label className="text-[10px] font-black text-olive uppercase tracking-[0.3em] ml-1 flex items-center gap-2">
                  <FileText className="w-3 h-3" /> Notas y Detalles de la Promoción
                </label>
                <textarea rows={3} placeholder="EJ. ACUERDO DE INVIERNO, CONDICIONES ESPECIALES..."
                  className="w-full px-8 py-5 bg-teal/10 border border-teal/30 rounded-[2rem] focus:border-neon focus:bg-navy/40 transition-all text-sand font-medium outline-none resize-none placeholder:text-teal/30"
                  value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}></textarea>
              </div>
            </div>
          </div>
        </form>

        {/* Footer Actions */}
        <div className="p-8 bg-teal/10 flex gap-6 border-t border-teal/30 shrink-0">
          <button onClick={onClose} type="button" className="flex-1 py-5 bg-navy border border-teal/40 text-olive hover:text-neon hover:border-neon font-black rounded-[1.5rem] uppercase tracking-[0.3em] text-[10px] transition-all shadow-xl active:scale-95">
            DESCARTAR
          </button>
          <button onClick={handleSubmit} type="button" className="flex-[2] py-5 bg-neon hover:brightness-110 text-navy font-black rounded-[1.5rem] uppercase tracking-[0.3em] text-[10px] shadow-[0_0_30px_rgba(219,242,39,0.2)] transition-all active:scale-95">
            CONFIRMAR REGISTRO
          </button>
        </div>
      </div>
      <datalist id="companies-list">{companySuggestions.map(n => <option key={n} value={n} />)}</datalist>
    </div>
  );
};

export default AddEntryModal;

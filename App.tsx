
import React, { useState, useEffect, useMemo, useRef } from 'react';
import * as XLSX from 'xlsx';
import { 
  Building2, 
  Tag, 
  Plus, 
  Search,
  Settings,
  X,
  Download,
  Upload,
  CheckCircle2,
  FileText,
  AlertOctagon,
  Trash2,
  MonitorSmartphone
} from 'lucide-react';
import { Company, Discount, HierarchyLevel, DiscountStep, DiscountStatus, Brand, Category, Product } from './types';
import Sidebar from './components/Sidebar';
import CompanyList from './components/CompanyList';
import DiscountStats from './components/DiscountStats';
import AddEntryModal from './components/AddEntryModal';
import DiscountSearch from './components/DiscountSearch';
import DeleteConfirmationModal from './components/DeleteConfirmationModal';
import DashboardCharts from './components/DashboardCharts';
import { saveToStorage, loadFromStorage } from './services/storage';

const App: React.FC = () => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isClearAllModalOpen, setIsClearAllModalOpen] = useState(false);
  const [importStatus, setImportStatus] = useState<'idle' | 'success'>('idle');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const excelInputRef = useRef<HTMLInputElement>(null);
  
  // PWA Install Logic
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const canInstall = Boolean(deferredPrompt);

  useEffect(() => {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    });
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
    }
  };
  
  const [companiesSearchQuery, setCompaniesSearchQuery] = useState('');
  
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<{
    id: string;
    description: string;
    context?: any;
  } | null>(null);

  const [modalContext, setModalContext] = useState<{
    discount?: Discount;
    companyName?: string;
    brandName?: string;
    categoryName?: string;
    productName?: string;
    level?: HierarchyLevel;
    isEdit?: boolean;
  } | null>(null);
  
  const [activeTab, setActiveTab] = useState<'dashboard' | 'companies' | 'explore'>('explore');

  useEffect(() => {
    const data = loadFromStorage();
    if (data) setCompanies(data);
  }, []);

  useEffect(() => {
    saveToStorage(companies);
  }, [companies]);

  // --- LÓGICA DE DATOS ---

  const dataHeaders = [
    'Empresa',
    'Marca',
    'Categoría',
    'Producto',
    'Descripción',
    'Porcentaje_Final',
    'Modo_Concordancia',
    'Detalle_Tramos',
    'Detalle_Estados',
    'Fecha_Creación',
    'Fecha_Vencimiento'
  ];

  const buildRows = () => {
    const rows: string[][] = [];

    companies.forEach(company => {
      company.brands.forEach(brand => {
        const process = (d: Discount, cat?: string, prod?: string) => {
          const row = [
            company.name,
            brand.name,
            cat || '',
            prod || '',
            d.description.replace(/;/g, ','),
            d.amount.toString(),
            d.isCumulative ? 'SÍ' : 'NO',
            d.steps ? d.steps.map(s => s.amount).join('|') : '',
            d.steps ? d.steps.map(s => s.status).join('|') : d.status,
            d.createdAt.split('T')[0],
            d.endDate || ''
          ];
          rows.push(row);
        };
        brand.discounts.forEach(d => process(d));
        brand.categories.forEach(cat => {
          cat.discounts.forEach(d => process(d, cat.name));
          cat.products.forEach(prod => {
            prod.discounts.forEach(d => process(d, cat.name, prod.name));
          });
        });
        brand.products.forEach(prod => {
          prod.discounts.forEach(d => process(d, undefined, prod.name));
        });
      });
    });

    return rows;
  };

  const mergeImportedRows = (rows: string[][]) => {
    if (rows.length < 2) return;
    const newCompanies = [...companies];

    rows.slice(1).forEach(rawColumns => {
      const columns = rawColumns.map(value => `${value ?? ''}`.trim());
      if (columns.length < 6) return;

      const [emp, mrc, cat, prd, desc, monto, esConc, tramos, estados, fCre, fVen] = columns;
      if (!emp || !mrc) return;

      const isCumulative = esConc?.toUpperCase() === 'SÍ' || esConc?.toUpperCase() === 'SI';
      let steps: DiscountStep[] | undefined = undefined;

      if (isCumulative && tramos && estados) {
        const amounts = tramos.split('|');
        const statusList = estados.split('|');
        steps = amounts.map((a, idx) => ({
          amount: parseFloat(a) || 0,
          status: (statusList[idx] as DiscountStatus) || 'applied'
        }));
      }

      const discount: Discount = {
        id: 'imp_' + Math.random().toString(36).substr(2, 9),
        type: 'percentage',
        amount: parseFloat(monto) || 0,
        isCumulative,
        steps,
        status: isCumulative
          ? (steps?.[0]?.status || 'applied')
          : (estados as DiscountStatus || 'applied'),
        description: desc || 'Importado',
        createdAt: fCre && !isNaN(Date.parse(fCre)) ? new Date(fCre).toISOString() : new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        endDate: fVen && !isNaN(Date.parse(fVen)) ? new Date(fVen).toISOString() : undefined
      };

      let company = newCompanies.find(c => c.name.toLowerCase() === emp.toLowerCase());
      if (!company) {
        company = { id: 'c_' + Math.random().toString(36).substr(2, 9), name: emp, brands: [] };
        newCompanies.push(company);
      }

      let brand = company.brands.find(b => b.name.toLowerCase() === mrc.toLowerCase());
      if (!brand) {
        brand = { id: 'b_' + Math.random().toString(36).substr(2, 9), name: mrc, categories: [], products: [], discounts: [] };
        company.brands.push(brand);
      }

      if (!cat && !prd) {
        brand.discounts.push(discount);
      } else if (cat && !prd) {
        let category = brand.categories.find(c => c.name.toLowerCase() === cat.toLowerCase());
        if (!category) {
          category = { id: 'cat_' + Math.random().toString(36).substr(2, 9), name: cat, products: [], discounts: [] };
          brand.categories.push(category);
        }
        category.discounts.push(discount);
      } else if (prd) {
        if (cat) {
          let category = brand.categories.find(c => c.name.toLowerCase() === cat.toLowerCase());
          if (!category) {
            category = { id: 'cat_' + Math.random().toString(36).substr(2, 9), name: cat, products: [], discounts: [] };
            brand.categories.push(category);
          }
          let product = category.products.find(p => p.name.toLowerCase() === prd.toLowerCase());
          if (!product) {
            product = { id: 'p_' + Math.random().toString(36).substr(2, 9), name: prd, discounts: [] };
            category.products.push(product);
          }
          product.discounts.push(discount);
        } else {
          let product = brand.products.find(p => p.name.toLowerCase() === prd.toLowerCase());
          if (!product) {
            product = { id: 'p_' + Math.random().toString(36).substr(2, 9), name: prd, discounts: [] };
            brand.products.push(product);
          }
          product.discounts.push(discount);
        }
      }
    });

    setCompanies([...newCompanies]);
    setImportStatus('success');
    setTimeout(() => setImportStatus('idle'), 3000);
  };

  const handleExportCSV = () => {
    const rows = buildRows();
    const csvContent = [dataHeaders.join(';'), ...rows.map(r => r.join(';'))].join('\n');
    const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Descuentos_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportXLSX = () => {
    const rows = buildRows();
    const worksheet = XLSX.utils.aoa_to_sheet([dataHeaders, ...rows]);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Descuentos');
    XLSX.writeFile(workbook, `Descuentos_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const handleImportCSV = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const lines = text.split('\n').map(line => line.trim()).filter(Boolean);
      if (lines.length < 2) return;

      const rows = lines.map(line => line.split(';').map(value => value.trim()));
      mergeImportedRows(rows);
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleImportXLSX = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const data = event.target?.result;
      if (!data) return;
      const workbook = XLSX.read(data, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      if (!worksheet) return;
      const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1, blankrows: false }) as string[][];
      if (!rows || rows.length < 2) return;
      mergeImportedRows(rows);
    };
    reader.readAsArrayBuffer(file);
    if (excelInputRef.current) excelInputRef.current.value = '';
  };

  const handleClearAllData = () => {
    setCompanies([]);
    setIsClearAllModalOpen(false);
    setIsSettingsOpen(false);
  };

  const handleAddOrUpdate = (companyData: Company, isEdit: boolean = false, oldId?: string) => {
    setCompanies(prev => {
      let updated = [...prev];
      
      if (isEdit && oldId) {
        updated = removeDiscountFromTree(updated, oldId);
        updated = cleanEmptyNodes(updated);
      }
      
      const newCompanyInput = companyData;
      const existingCompanyIndex = updated.findIndex(c => c.name.toLowerCase() === newCompanyInput.name.toLowerCase());
      
      if (existingCompanyIndex !== -1) {
        const existingCompany = { ...updated[existingCompanyIndex] };
        newCompanyInput.brands.forEach(newBrand => {
          const existingBrandIndex = existingCompany.brands.findIndex(b => b.name.toLowerCase() === newBrand.name.toLowerCase());
          if (existingBrandIndex !== -1) {
            const existingBrand = { ...existingCompany.brands[existingBrandIndex] };
            if (newBrand.discounts.length > 0) existingBrand.discounts = [...existingBrand.discounts, ...newBrand.discounts];
            newBrand.categories.forEach(newCat => {
              const existingCatIndex = existingBrand.categories.findIndex(c => c.name.toLowerCase() === newCat.name.toLowerCase());
              if (existingCatIndex !== -1) {
                const existingCat = { ...existingBrand.categories[existingCatIndex] };
                if (newCat.discounts.length > 0) existingCat.discounts = [...existingCat.discounts, ...newCat.discounts];
                newCat.products.forEach(newProd => {
                  const existingProdIndex = existingCat.products.findIndex(p => p.name.toLowerCase() === newProd.name.toLowerCase());
                  if (existingProdIndex !== -1) {
                    const existingProd = { ...existingCat.products[existingProdIndex] };
                    existingProd.discounts = [...existingProd.discounts, ...newProd.discounts];
                    existingCat.products[existingProdIndex] = existingProd;
                  } else { existingCat.products.push(newProd); }
                });
                existingBrand.categories[existingCatIndex] = existingCat;
              } else { existingBrand.categories.push(newCat); }
            });
            newBrand.products.forEach(newProd => {
              const existingProdIndex = existingBrand.products.findIndex(p => p.name.toLowerCase() === newProd.name.toLowerCase());
              if (existingProdIndex !== -1) {
                const existingProd = { ...existingBrand.products[existingProdIndex] };
                existingProd.discounts = [...existingProd.discounts, ...newProd.discounts];
                existingBrand.products[existingProdIndex] = existingProd;
              } else { existingBrand.products.push(newProd); }
            });
            existingCompany.brands[existingBrandIndex] = existingBrand;
          } else { existingCompany.brands.push(newBrand); }
        });
        updated[existingCompanyIndex] = existingCompany;
        return updated;
      }
      return [...updated, newCompanyInput];
    });
  };

  const removeDiscountFromTree = (data: Company[], discountId: string): Company[] => {
    return data.map(company => ({
      ...company,
      brands: company.brands.map(brand => ({
        ...brand,
        discounts: brand.discounts.filter(d => d.id !== discountId),
        categories: brand.categories.map(cat => ({
          ...cat,
          discounts: cat.discounts.filter(d => d.id !== discountId),
          products: cat.products.map(prod => ({ ...prod, discounts: prod.discounts.filter(d => d.id !== discountId) }))
        })),
        products: brand.products.map(prod => ({ ...prod, discounts: prod.discounts.filter(d => d.id !== discountId) }))
      }))
    }));
  };

  const cleanEmptyNodes = (data: Company[]): Company[] => {
    return data.map(company => ({
      ...company,
      brands: company.brands.map(brand => ({
        ...brand,
        categories: brand.categories.map(cat => ({
          ...cat,
          products: cat.products.filter(p => p.discounts.length > 0)
        })).filter(cat => cat.discounts.length > 0 || cat.products.length > 0),
        products: brand.products.filter(p => p.discounts.length > 0)
      })).filter(brand => brand.discounts.length > 0 || brand.categories.length > 0 || brand.products.length > 0)
    })).filter(company => company.brands.length > 0);
  };

  const openAddModal = (initialData: typeof modalContext = null) => {
    setModalContext(initialData);
    setIsModalOpen(true);
  };

  const filteredCompanies = useMemo(() => {
    if (!companiesSearchQuery) return companies;
    const q = companiesSearchQuery.toLowerCase().trim();
    return companies.filter(company => 
      company.name.toLowerCase().includes(q) || 
      company.brands.some(brand => brand.name.toLowerCase().includes(q))
    );
  }, [companies, companiesSearchQuery]);

  return (
    <div className="flex h-screen w-full bg-navy text-sand transition-colors duration-500">
      <Sidebar activeTab={activeTab as any} setActiveTab={setActiveTab as any} onOpenSettings={() => setIsSettingsOpen(true)} />

      <main className="flex-1 flex flex-col overflow-hidden relative">
        <header className="h-20 bg-navy border-b border-teal/30 flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-6">
            <h1 className="text-xl font-black text-neon tracking-tight uppercase">
              {activeTab === 'dashboard' ? 'Dashboard Inteligencia' : 
               activeTab === 'companies' ? 'Gestión Empresas' : 'Explorar Descuentos'}
            </h1>
          </div>
          <button onClick={() => openAddModal()} className="flex items-center gap-2 bg-neon hover:brightness-110 text-navy px-8 py-3.5 rounded-2xl font-black shadow-[0_0_20px_rgba(219,242,39,0.2)] transition-all active:scale-95 text-xs uppercase tracking-widest">
            <Plus className="w-4 h-4" /> Nuevo Descuento
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          {activeTab === 'dashboard' && (
            <div className="space-y-12 max-w-7xl mx-auto pb-10">
              <DiscountStats companies={companies} />
              <DashboardCharts companies={companies} />
            </div>
          )}

          {activeTab === 'companies' && (
            <div className="max-w-7xl mx-auto space-y-6">
              <div className="relative">
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-olive" />
                <input type="text" placeholder="Buscar por empresa o marca..." value={companiesSearchQuery} onChange={(e) => setCompaniesSearchQuery(e.target.value)}
                  className="block w-full pl-16 pr-6 py-5 bg-teal/10 border border-teal/30 rounded-[2rem] text-sm font-bold text-neon placeholder-olive/50 focus:outline-none focus:border-neon transition-all" />
              </div>
              <CompanyList companies={filteredCompanies} onDeleteDiscount={(id, desc, ctx) => { setPendingDelete({id, description: desc, context: ctx}); setIsDeleteModalOpen(true); }} onAddContext={(ctx) => openAddModal(ctx)} onEditDiscount={(d, c, b, l, cat, p) => openAddModal({ discount: d, companyName: c, brandName: b, level: l, categoryName: cat, productName: p, isEdit: true })} />
            </div>
          )}

          {activeTab === 'explore' && (
            <div className="max-w-7xl mx-auto">
              <DiscountSearch companies={companies} onDeleteDiscount={(id) => { setPendingDelete({id, description: "Descuento del buscador"}); setIsDeleteModalOpen(true); }} onEditDiscount={(d, c, b, l, cat, p) => openAddModal({ discount: d, companyName: c, brandName: b, level: l, categoryName: cat, productName: p, isEdit: true })} />
            </div>
          )}
        </div>
      </main>

      {isSettingsOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-navy/95 backdrop-blur-xl p-4">
          <div className="bg-teal/40 w-full max-w-2xl rounded-[3rem] border border-neon/20 overflow-hidden shadow-2xl animate-modal">
            <div className="p-8 flex items-center justify-between border-b border-teal/30">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-neon rounded-2xl text-navy"><Settings className="w-6 h-6" /></div>
                <div>
                  <h2 className="text-xl font-black text-neon uppercase tracking-tight">Configuración</h2>
                  <p className="text-[10px] font-black text-olive uppercase tracking-widest mt-1">Gestión de datos y sistema</p>
                </div>
              </div>
              <button onClick={() => setIsSettingsOpen(false)} className="p-2 hover:bg-teal/30 rounded-full transition-all text-olive"><X className="w-6 h-6" /></button>
            </div>
            
            <div className="p-10 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button onClick={handleExportCSV} className="flex flex-col items-start gap-4 p-6 bg-navy/50 rounded-[2.5rem] border border-teal/30 hover:border-neon transition-all group">
                  <div className="p-3 bg-neon/10 text-neon rounded-2xl group-hover:bg-neon group-hover:text-navy transition-all"><Download className="w-5 h-5" /></div>
                  <div><p className="font-black text-sand text-sm">Exportar CSV</p><p className="text-[10px] text-olive font-medium mt-1">Descarga completa</p></div>
                </button>

                <div className="relative">
                  <input type="file" ref={fileInputRef} onChange={handleImportCSV} accept=".csv" className="hidden" />
                  <button onClick={() => fileInputRef.current?.click()} className="w-full flex flex-col items-start gap-4 p-6 bg-navy/50 rounded-[2.5rem] border border-teal/30 hover:border-neon transition-all group">
                    <div className="p-3 bg-olive/10 text-olive rounded-2xl group-hover:bg-olive group-hover:text-navy transition-all"><Upload className="w-5 h-5" /></div>
                    <div><p className="font-black text-sand text-sm">Importar CSV</p><p className="text-[10px] text-olive font-medium mt-1">Cargar base de datos</p></div>
                  </button>
                  {importStatus === 'success' && <div className="absolute -top-2 -right-2 animate-bounce"><CheckCircle2 className="w-8 h-8 text-neon" /></div>}
                </div>

                <button onClick={handleExportXLSX} className="flex flex-col items-start gap-4 p-6 bg-navy/50 rounded-[2.5rem] border border-teal/30 hover:border-neon transition-all group">
                  <div className="p-3 bg-neon/10 text-neon rounded-2xl group-hover:bg-neon group-hover:text-navy transition-all"><FileText className="w-5 h-5" /></div>
                  <div><p className="font-black text-sand text-sm">Exportar Excel</p><p className="text-[10px] text-olive font-medium mt-1">Archivo .xlsx</p></div>
                </button>

                <div className="relative">
                  <input type="file" ref={excelInputRef} onChange={handleImportXLSX} accept=".xlsx,.xls" className="hidden" />
                  <button onClick={() => excelInputRef.current?.click()} className="w-full flex flex-col items-start gap-4 p-6 bg-navy/50 rounded-[2.5rem] border border-teal/30 hover:border-neon transition-all group">
                    <div className="p-3 bg-olive/10 text-olive rounded-2xl group-hover:bg-olive group-hover:text-navy transition-all"><Upload className="w-5 h-5" /></div>
                    <div><p className="font-black text-sand text-sm">Importar Excel</p><p className="text-[10px] text-olive font-medium mt-1">Actualizar desde otra PC</p></div>
                  </button>
                  {importStatus === 'success' && <div className="absolute -top-2 -right-2 animate-bounce"><CheckCircle2 className="w-8 h-8 text-neon" /></div>}
                </div>
              </div>

              {/* Botón de Instalación PWA */}
              {canInstall ? (
                <button onClick={handleInstallClick} className="w-full flex items-center justify-between p-6 bg-neon text-navy rounded-[2rem] border border-neon hover:brightness-110 transition-all group shadow-[0_0_30px_rgba(219,242,39,0.2)]">
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-navy/20 rounded-lg"><MonitorSmartphone className="w-6 h-6" /></div>
                    <div className="text-left">
                      <span className="text-xs font-black uppercase tracking-widest block">Instalar en el Escritorio</span>
                      <span className="text-[8px] font-bold uppercase opacity-70">Acceso rápido y modo offline nativo</span>
                    </div>
                  </div>
                  <Plus className="w-6 h-6 animate-bounce" />
                </button>
              ) : (
                <div className="w-full flex items-center justify-between p-6 bg-navy/60 text-sand rounded-[2rem] border border-teal/30">
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-teal/30 rounded-lg"><MonitorSmartphone className="w-6 h-6" /></div>
                    <div className="text-left">
                      <span className="text-xs font-black uppercase tracking-widest block">Instalar en el Escritorio</span>
                      <span className="text-[8px] font-bold uppercase opacity-70">Abrí el menú del navegador y elegí “Instalar app”</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                <button onClick={() => setIsClearAllModalOpen(true)} className="w-full flex items-center justify-between p-6 bg-red-500/10 rounded-[2rem] border border-red-500/30 hover:bg-red-500 hover:text-white transition-all group">
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-red-500/20 text-red-500 group-hover:bg-white/20 group-hover:text-white rounded-lg"><Trash2 className="w-5 h-5" /></div>
                    <div className="text-left">
                      <span className="text-[11px] font-black uppercase tracking-widest block">BORRAR TODA LA TABLA</span>
                      <span className="text-[8px] font-bold opacity-60 uppercase tracking-tighter">Elimina todos los registros de forma permanente</span>
                    </div>
                  </div>
                  <AlertOctagon className="w-5 h-5 opacity-40 group-hover:opacity-100 group-hover:animate-pulse" />
                </button>
              </div>
            </div>

            <div className="p-8 bg-navy/50 border-t border-teal/30 flex justify-end">
               <button onClick={() => setIsSettingsOpen(false)} className="px-12 py-4 bg-neon text-navy font-black rounded-2xl text-xs uppercase tracking-widest shadow-xl transition-all active:scale-95">FINALIZAR</button>
            </div>
          </div>
        </div>
      )}

      {isClearAllModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-navy/98 backdrop-blur-2xl p-4">
          <div className="bg-navy border-2 border-red-500/50 w-full max-w-md rounded-[3rem] overflow-hidden shadow-[0_0_100px_rgba(239,68,68,0.2)] animate-modal">
            <div className="p-10 text-center">
              <div className="w-24 h-24 bg-red-500/20 text-red-500 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 border border-red-500 animate-pulse">
                <AlertOctagon className="w-12 h-12" />
              </div>
              <h2 className="text-3xl font-black text-red-500 uppercase tracking-tighter mb-4">¡ALERTA CRÍTICA!</h2>
              <p className="text-sand text-xs font-bold leading-relaxed uppercase tracking-widest px-4">
                Estás a punto de eliminar <span className="text-red-500 underline">TODOS</span> los datos de la aplicación. Esta acción no se puede deshacer.
              </p>
            </div>
            <div className="p-8 bg-red-500/5 space-y-3 flex flex-col items-center">
              <button onClick={handleClearAllData} className="w-full py-5 bg-red-600 hover:bg-red-700 text-white font-black rounded-2xl text-[10px] uppercase tracking-[0.3em] shadow-xl transition-all active:scale-95">
                SÍ, BORRAR TODO DEFINITIVAMENTE
              </button>
              <button onClick={() => setIsClearAllModalOpen(false)} className="w-full py-5 bg-navy border border-teal/30 text-olive hover:text-sand font-black rounded-2xl text-[10px] uppercase tracking-widest transition-all">
                CANCELAR Y VOLVER
              </button>
            </div>
          </div>
        </div>
      )}

      {isModalOpen && <AddEntryModal onClose={() => { setIsModalOpen(false); setModalContext(null); }} onSubmit={(data) => { handleAddOrUpdate(data, !!modalContext?.isEdit, modalContext?.discount?.id); setIsModalOpen(false); }} existingCompanies={companies} initialContext={modalContext || undefined} />}
      <DeleteConfirmationModal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} onConfirmDelete={() => { if (pendingDelete) { setCompanies(prev => { let updated = removeDiscountFromTree(prev, pendingDelete.id); return cleanEmptyNodes(updated); }); setIsDeleteModalOpen(false); setPendingDelete(null); } }} onModifyInstead={() => { if (pendingDelete && pendingDelete.context) { const { discount, companyName, brandName, level, categoryName, productName } = pendingDelete.context; setIsDeleteModalOpen(false); setPendingDelete(null); openAddModal({ discount, companyName, brandName, level, categoryName, productName, isEdit: true }); } }} discountDescription={pendingDelete?.description || ''} />
    </div>
  );
};

export default App;

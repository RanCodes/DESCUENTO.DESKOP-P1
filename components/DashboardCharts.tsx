
import React, { useMemo } from 'react';
import { Company, Discount } from '../types';
import { Building2, Tag, FolderTree, Trophy } from 'lucide-react';

interface DashboardChartsProps {
  companies: Company[];
}

const DashboardCharts: React.FC<DashboardChartsProps> = ({ companies }) => {
  
  const stats = useMemo(() => {
    const companyData: { name: string; maxDiscount: number }[] = [];
    const brandData: { name: string; maxDiscount: number }[] = [];
    const categoryData: { name: string; maxDiscount: number }[] = [];

    companies.forEach(company => {
      let companyMax = 0;
      
      company.brands.forEach(brand => {
        let brandMax = 0;
        
        // Brand level discounts
        brand.discounts.forEach(d => {
          if (d.amount > brandMax) brandMax = d.amount;
        });

        // Category level
        brand.categories.forEach(cat => {
          let catMax = 0;
          cat.discounts.forEach(d => {
            if (d.amount > catMax) catMax = d.amount;
          });
          cat.products.forEach(prod => {
            prod.discounts.forEach(d => {
              if (d.amount > catMax) catMax = d.amount;
            });
          });
          
          if (catMax > 0) {
            categoryData.push({ name: `${cat.name} (${brand.name})`, maxDiscount: catMax });
          }
          if (catMax > brandMax) brandMax = catMax;
        });

        // Independent products
        brand.products.forEach(prod => {
          prod.discounts.forEach(d => {
            if (d.amount > brandMax) brandMax = d.amount;
          });
        });

        if (brandMax > 0) {
          brandData.push({ name: brand.name, maxDiscount: brandMax });
        }
        if (brandMax > companyMax) companyMax = brandMax;
      });

      if (companyMax > 0) {
        companyData.push({ name: company.name, maxDiscount: companyMax });
      }
    });

    return {
      topCompanies: companyData.sort((a, b) => b.maxDiscount - a.maxDiscount).slice(0, 5),
      topBrands: brandData.sort((a, b) => b.maxDiscount - a.maxDiscount).slice(0, 5),
      topCategories: categoryData.sort((a, b) => b.maxDiscount - a.maxDiscount).slice(0, 5),
    };
  }, [companies]);

  const BarChart = ({ title, data, icon: Icon }: { title: string; data: { name: string; maxDiscount: number }[]; icon: any }) => (
    <div className="bg-teal/10 p-8 rounded-[3rem] border border-teal/30 space-y-6 shadow-xl flex flex-col h-full">
      <div className="flex items-center justify-between border-b border-teal/20 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-neon/10 rounded-xl text-neon">
            <Icon className="w-5 h-5" />
          </div>
          <h3 className="text-xs font-black text-sand uppercase tracking-[0.2em]">{title}</h3>
        </div>
        <Trophy className="w-4 h-4 text-neon/40" />
      </div>

      <div className="flex-1 space-y-6 pt-2">
        {data.length === 0 ? (
          <div className="h-full flex items-center justify-center text-[10px] font-black text-olive uppercase tracking-widest opacity-30 italic py-10">
            Sin datos suficientes
          </div>
        ) : (
          data.map((item, idx) => (
            <div key={idx} className="space-y-2">
              <div className="flex justify-between items-end">
                <span className="text-[10px] font-bold text-sand truncate max-w-[70%] uppercase tracking-wider">{item.name}</span>
                <span className="text-sm font-black text-neon">{item.maxDiscount}%</span>
              </div>
              <div className="h-3 bg-navy rounded-full overflow-hidden border border-teal/30">
                <div 
                  className="h-full bg-neon shadow-[0_0_10px_rgba(219,242,39,0.5)] transition-all duration-1000 ease-out rounded-full"
                  style={{ width: `${item.maxDiscount}%` }}
                />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      <BarChart title="Top 5 Empresas" data={stats.topCompanies} icon={Building2} />
      <BarChart title="Top 5 Marcas" data={stats.topBrands} icon={Tag} />
      <BarChart title="Top 5 Categorías" data={stats.topCategories} icon={FolderTree} />
    </div>
  );
};

export default DashboardCharts;

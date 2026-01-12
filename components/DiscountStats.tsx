
import React from 'react';
import { Company, Discount } from '../types';
import { Building2, Tag, ShieldCheck, ShieldAlert, CreditCard } from 'lucide-react';

interface StatsProps {
  companies: Company[];
}

const DiscountStats: React.FC<StatsProps> = ({ companies }) => {
  const totalCompanies = companies.length;
  const totalBrands = companies.reduce((acc, c) => acc + c.brands.length, 0);
  
  const allDiscounts: Discount[] = [];
  companies.forEach(c => {
    c.brands.forEach(b => {
      allDiscounts.push(...b.discounts);
      b.categories.forEach(cat => {
        allDiscounts.push(...cat.discounts);
        cat.products.forEach(p => allDiscounts.push(...p.discounts));
      });
      b.products.forEach(p => allDiscounts.push(...p.discounts));
    });
  });

  const totalApplied = allDiscounts.filter(d => d.status === 'applied').length;
  const totalPending = allDiscounts.filter(d => d.status === 'pending').length;
  const totalPayment = allDiscounts.filter(d => d.status === 'payment').length;

  const stats = [
    { label: 'Empresas', value: totalCompanies, icon: Building2, color: 'bg-teal/20 text-teal border-teal/30' },
    { label: 'Marcas', value: totalBrands, icon: Tag, color: 'bg-olive/20 text-olive border-olive/30' },
    { label: 'Total Activos', value: totalApplied, icon: ShieldCheck, color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
    { label: 'Total Desactivos', value: totalPending, icon: ShieldAlert, color: 'bg-orange-500/20 text-orange-400 border-orange-500/30' },
    { label: 'Por Pagos', value: totalPayment, icon: CreditCard, color: 'bg-neon/20 text-neon border-neon/30' },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {stats.map((stat, i) => (
        <div key={i} className={`p-6 rounded-[2rem] border flex flex-col items-center justify-center gap-3 transition-all hover:brightness-110 shadow-lg ${stat.color}`}>
          <stat.icon className="w-6 h-6" />
          <div className="text-center">
            <p className="text-[9px] font-black uppercase tracking-widest opacity-70 mb-1">{stat.label}</p>
            <p className="text-3xl font-black tracking-tighter">{stat.value}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default DiscountStats;

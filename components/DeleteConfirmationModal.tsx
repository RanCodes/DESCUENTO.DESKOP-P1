
import React from 'react';
import { AlertTriangle, Trash2, Edit3, X } from 'lucide-react';

interface DeleteConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmDelete: () => void;
  onModifyInstead: () => void;
  discountDescription: string;
}

const DeleteConfirmationModal: React.FC<DeleteConfirmationModalProps> = ({ 
  isOpen, 
  onClose, 
  onConfirmDelete, 
  onModifyInstead,
  discountDescription 
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-navy/95 backdrop-blur-xl p-4">
      <div className="bg-teal/40 w-full max-w-md rounded-[3rem] border border-neon/30 overflow-hidden animate-modal shadow-2xl">
        <div className="p-10 text-center">
          <div className="w-20 h-20 bg-navy rounded-3xl flex items-center justify-center text-neon mx-auto mb-6 border border-neon/30 shadow-[0_0_30px_rgba(219,242,39,0.1)]">
            <AlertTriangle className="w-10 h-10" />
          </div>
          
          <h2 className="text-2xl font-black text-neon mb-3 tracking-tighter uppercase">¿Eliminar registro?</h2>
          <p className="text-sand/80 text-xs font-bold leading-relaxed">
            Borrarás permanentemente: <br/>
            <span className="text-sand font-black mt-3 inline-block uppercase bg-navy px-4 py-2 rounded-xl border border-teal/30 italic">"{discountDescription || 'Sin descripción'}"</span>
          </p>
        </div>

        <div className="p-10 bg-navy/50 space-y-3 border-t border-teal/30">
          <button onClick={onConfirmDelete} className="w-full flex items-center justify-center gap-3 py-5 bg-navy border border-neon text-neon hover:bg-neon hover:text-navy font-black rounded-2xl transition-all text-[10px] uppercase tracking-widest">
            <Trash2 className="w-4 h-4" /> Borrar Definitivamente
          </button>
          
          <button onClick={onModifyInstead} className="w-full flex items-center justify-center gap-3 py-5 bg-teal/20 border border-teal/40 text-sand hover:text-neon font-black rounded-2xl transition-all text-[10px] uppercase tracking-widest">
            <Edit3 className="w-4 h-4" /> Modificar en lugar de borrar
          </button>

          <button onClick={onClose} className="w-full py-4 text-olive hover:text-sand font-black text-[9px] uppercase tracking-widest transition-all">
            Cancelar Operación
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmationModal;

import { CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Toast() {
  const { toast } = useAuth();
  if (!toast) return null;

  const icon =
    toast.type === 'error' ? (
      <AlertCircle className="w-4 h-4 text-[#E9A584] shrink-0" />
    ) : toast.type === 'info' ? (
      <Info className="w-4 h-4 text-[#F6F2EA] shrink-0" />
    ) : (
      <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
    );

  return (
    <div className="fixed bottom-6 right-6 z-[1200] pointer-events-none">
      <div className="flex items-center gap-2.5 bg-[#173A32] text-[#F6F2EA] text-sm font-medium px-5 py-3.5 rounded-2xl shadow-2xl border border-[#F6F2EA]/15">
        {icon}
        <span>{toast.message}</span>
      </div>
    </div>
  );
}

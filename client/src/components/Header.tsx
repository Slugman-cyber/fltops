import { Link, useLocation } from "wouter";
import { Plane, LayoutDashboard, PlusCircle, History } from "lucide-react";

export function Header() {
  const [location] = useLocation();

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center shadow-lg shadow-primary/20 group-hover:bg-blue-800 transition-colors">
            <Plane className="w-6 h-6 text-white transform -rotate-45 mt-1" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-lg leading-none tracking-tight text-slate-900 uppercase">Wickenby Aerodrome</span>
            <span className="text-[10px] font-bold tracking-widest text-slate-500 uppercase">Operations</span>
          </div>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          <Link href="/" className={`
            px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2
            ${location === '/' 
              ? 'bg-slate-100 text-primary' 
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'}
          `}>
            <PlusCircle className="w-4 h-4" />
            <span className="hidden sm:inline">New Flight</span>
          </Link>
          
          <Link href="/ops" className={`
            px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2
            ${location === '/ops' 
              ? 'bg-primary text-white shadow-md shadow-primary/20' 
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'}
          `}>
            <LayoutDashboard className="w-4 h-4" />
            <span className="hidden sm:inline">Ops Board</span>
            <span className="sm:hidden">Ops</span>
          </Link>

          <Link href="/history" className={`
            px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2
            ${location === '/history' 
              ? 'bg-slate-100 text-primary' 
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'}
          `}>
            <History className="w-4 h-4" />
            <span className="hidden sm:inline">History</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}

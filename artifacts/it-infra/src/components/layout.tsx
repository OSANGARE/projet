import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  Server, 
  Activity, 
  BellRing, 
  Sparkles, 
  Bot, 
  Network 
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

const navItems = [
  { name: "Дашборд", href: "/", icon: LayoutDashboard },
  { name: "Серверы", href: "/servers", icon: Server },
  { name: "Оповещения", href: "/alerts", icon: BellRing },
  { name: "ИИ Рекомендации", href: "/recommendations", icon: Sparkles },
  { name: "Автоматизация", href: "/tasks", icon: Bot },
  { name: "Сеть", href: "/network", icon: Network },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-screen flex bg-background text-foreground overflow-hidden">
      {/* Sidebar */}
      <aside className="w-72 glass-panel border-r border-white/5 flex-shrink-0 flex flex-col z-20">
        <div className="h-20 flex items-center px-8 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-accent p-[1px]">
              <div className="w-full h-full bg-background rounded-[11px] flex items-center justify-center">
                <Activity className="w-5 h-5 text-primary" />
              </div>
            </div>
            <h1 className="font-display font-bold text-xl tracking-wide">
              IT<span className="text-primary">Infra</span>
            </h1>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <button
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 relative group cursor-pointer text-left",
                    isActive 
                      ? "text-primary font-medium bg-primary/10" 
                      : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                  )}
                >
                  {isActive && (
                    <motion.div 
                      layoutId="sidebar-active" 
                      className="absolute inset-0 border border-primary/20 bg-primary/5 rounded-xl"
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                  <item.icon className={cn("w-5 h-5 relative z-10 transition-colors", isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
                  <span className="relative z-10">{item.name}</span>
                </button>
              </Link>
            );
          })}
        </nav>

        <div className="p-6 border-t border-white/5">
          <div className="bg-primary/10 border border-primary/20 rounded-xl p-4 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-accent/20 opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative z-10 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-background/50 flex items-center justify-center border border-white/10">
                <Sparkles className="w-5 h-5 text-accent" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">AI Система активна</p>
                <p className="text-xs text-muted-foreground">Статус: Оптимально</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative h-screen overflow-y-auto">
        <header className="h-20 glass-panel border-b border-white/5 px-8 flex items-center justify-between sticky top-0 z-10">
          <h2 className="text-xl font-display font-semibold text-foreground">
            {navItems.find(i => i.href === location)?.name || "IT Infrastructure"}
          </h2>
          <div className="flex items-center gap-4">
            <div className="bg-secondary/50 rounded-full px-4 py-2 text-sm text-muted-foreground flex items-center gap-2 border border-white/5">
              <span className="w-2 h-2 rounded-full bg-success animate-pulse"></span>
              Все системы в норме
            </div>
            <button className="w-10 h-10 rounded-full bg-secondary/50 border border-white/5 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors hover:bg-white/10">
              <BellRing className="w-5 h-5" />
            </button>
          </div>
        </header>
        
        <div className="p-8 flex-1 w-full max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          >
            {children}
          </motion.div>
        </div>
      </main>
    </div>
  );
}

import { useListRecommendations, useGenerateRecommendations } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Sparkles, ArrowRight, Zap, Shield, PiggyBank, ActivitySquare, Maximize } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export default function Recommendations() {
  const { data: recommendations, isLoading } = useListRecommendations();
  const queryClient = useQueryClient();
  
  const generateMutation = useGenerateRecommendations({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/recommendations'] });
      }
    }
  });

  const getCategoryConfig = (category: string) => {
    switch (category) {
      case 'performance': return { icon: Zap, label: 'Производительность', color: 'text-amber-500', bg: 'bg-amber-500/10' };
      case 'security': return { icon: Shield, label: 'Безопасность', color: 'text-destructive', bg: 'bg-destructive/10' };
      case 'cost': return { icon: PiggyBank, label: 'Оптимизация затрат', color: 'text-success', bg: 'bg-success/10' };
      case 'availability': return { icon: ActivitySquare, label: 'Доступность', color: 'text-primary', bg: 'bg-primary/10' };
      case 'scaling': return { icon: Maximize, label: 'Масштабирование', color: 'text-accent', bg: 'bg-accent/10' };
      default: return { icon: Sparkles, label: 'Общее', color: 'text-foreground', bg: 'bg-white/10' };
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-primary/5 border border-primary/20 p-6 rounded-2xl relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3" />
        
        <div className="relative z-10">
          <h1 className="text-2xl font-display font-bold flex items-center gap-2">
            <Sparkles className="text-primary w-6 h-6" />
            AI Аналитика Инфраструктуры
          </h1>
          <p className="text-muted-foreground mt-2 max-w-2xl">
            Система постоянно анализирует метрики серверов и сетевых устройств для выявления узких мест и возможностей оптимизации.
          </p>
        </div>
        <button
          onClick={() => generateMutation.mutate()}
          disabled={generateMutation.isPending}
          className="relative z-10 glow-effect bg-primary text-primary-foreground px-6 py-3 rounded-xl font-medium flex items-center gap-2 hover:bg-primary/90 transition-colors disabled:opacity-50"
        >
          {generateMutation.isPending ? 'Анализирую...' : 'Запустить новый анализ'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {isLoading ? (
          [...Array(6)].map((_, i) => <div key={i} className="h-64 bg-white/5 rounded-2xl animate-pulse" />)
        ) : recommendations?.length === 0 ? (
          <div className="col-span-full py-12 text-center text-muted-foreground">
            Рекомендаций пока нет. Запустите анализ.
          </div>
        ) : (
          recommendations?.map((rec) => {
            const config = getCategoryConfig(rec.category);
            const Icon = config.icon;
            
            return (
              <div key={rec.id} className="glass-card rounded-2xl p-6 flex flex-col h-full border border-white/5 hover:border-primary/30 transition-all group">
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-2.5 rounded-lg ${config.bg}`}>
                    <Icon className={`w-5 h-5 ${config.color}`} />
                  </div>
                  {rec.priority === 'critical' && <Badge variant="destructive" className="animate-pulse">Критично</Badge>}
                  {rec.priority === 'high' && <Badge variant="warning">Важно</Badge>}
                </div>
                
                <Badge variant="outline" className="w-fit mb-3">{config.label}</Badge>
                
                <h3 className="text-lg font-bold text-foreground mb-2 group-hover:text-primary transition-colors">{rec.title}</h3>
                <p className="text-sm text-muted-foreground flex-1 mb-6 line-clamp-3">{rec.description}</p>
                
                <div className="mt-auto space-y-4">
                  <div className="bg-secondary/40 rounded-lg p-3 border border-white/5">
                    <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold block mb-1">Ожидаемый эффект</span>
                    <span className="text-sm font-medium">{rec.impact}</span>
                  </div>
                  
                  {rec.status === 'pending' ? (
                    <button className="w-full py-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-foreground font-medium flex items-center justify-center gap-2 transition-colors border border-white/10">
                      <span>Применить: {rec.action}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <div className="w-full py-2.5 rounded-lg bg-success/10 text-success font-medium flex items-center justify-center gap-2 border border-success/20">
                      Применено
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

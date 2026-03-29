import { useListAlerts, useResolveAlert } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { AlertOctagon, CheckCircle2, ShieldAlert, AlertTriangle, Info } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ListAlertsStatus } from "@workspace/api-client-react/src/generated/api.schemas";

export default function Alerts() {
  const [filter, setFilter] = useState<ListAlertsStatus>("active");
  const { data: alerts, isLoading } = useListAlerts({ status: filter });
  const queryClient = useQueryClient();
  
  const resolveMutation = useResolveAlert({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/alerts'] });
        queryClient.invalidateQueries({ queryKey: ['/api/dashboard/summary'] });
      }
    }
  });

  const getSeverityConfig = (severity: string) => {
    switch (severity) {
      case 'critical': return { icon: AlertOctagon, color: 'text-destructive', bg: 'bg-destructive/10' };
      case 'high': return { icon: ShieldAlert, color: 'text-orange-500', bg: 'bg-orange-500/10' };
      case 'medium': return { icon: AlertTriangle, color: 'text-warning', bg: 'bg-warning/10' };
      default: return { icon: Info, color: 'text-primary', bg: 'bg-primary/10' };
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold">Оповещения</h1>
          <p className="text-muted-foreground mt-1">Журнал инцидентов и системных предупреждений</p>
        </div>
        
        <div className="flex bg-secondary/50 p-1 rounded-xl border border-white/5">
          {(['active', 'resolved', 'all'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f as ListAlertsStatus)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${filter === f ? 'bg-white/10 text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
            >
              {f === 'active' ? 'Активные' : f === 'resolved' ? 'Решенные' : 'Все'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4">
        {isLoading ? (
          [...Array(3)].map((_, i) => <div key={i} className="h-24 bg-white/5 rounded-2xl animate-pulse" />)
        ) : alerts?.length === 0 ? (
          <div className="glass-card p-12 text-center rounded-2xl border-dashed">
            <CheckCircle2 className="w-12 h-12 text-success mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium text-foreground">Нет активных инцидентов</h3>
            <p className="text-muted-foreground mt-1">Все системы работают в штатном режиме</p>
          </div>
        ) : (
          alerts?.map((alert) => {
            const config = getSeverityConfig(alert.severity);
            const Icon = config.icon;
            
            return (
              <div key={alert.id} className={`glass-card p-5 rounded-2xl flex flex-col sm:flex-row gap-5 items-start sm:items-center border-l-4 ${
                alert.severity === 'critical' && alert.status === 'active' ? 'border-l-destructive' : 
                alert.severity === 'high' && alert.status === 'active' ? 'border-l-orange-500' : 
                'border-l-transparent'
              }`}>
                <div className={`p-3 rounded-xl flex-shrink-0 ${config.bg}`}>
                  <Icon className={`w-6 h-6 ${config.color}`} />
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="font-semibold text-lg">{alert.message}</h3>
                    {alert.status === 'resolved' && <Badge variant="success">Решено</Badge>}
                    {alert.status === 'active' && <Badge variant="destructive">Активно</Badge>}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1"><span className="text-foreground font-medium">{alert.serverName}</span></span>
                    <span>•</span>
                    <span>Тип: {alert.type}</span>
                    <span>•</span>
                    <span>{format(new Date(alert.createdAt), "d MMM yyyy, HH:mm", { locale: ru })}</span>
                  </div>
                </div>

                {alert.status === 'active' && (
                  <button
                    onClick={() => resolveMutation.mutate({ id: alert.id })}
                    disabled={resolveMutation.isPending}
                    className="w-full sm:w-auto px-4 py-2 rounded-lg bg-success/10 text-success hover:bg-success hover:text-success-foreground border border-success/20 transition-all font-medium whitespace-nowrap"
                  >
                    Отметить решенным
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

import { useListNetworkDevices } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Router, Shield, Server, Activity, ArrowUpRight, ArrowDownRight } from "lucide-react";

export default function Network() {
  const { data: devices, isLoading } = useListNetworkDevices();

  const getDeviceIcon = (type: string) => {
    switch(type) {
      case 'router': return <Router className="w-8 h-8 text-blue-500" />;
      case 'firewall': return <Shield className="w-8 h-8 text-destructive" />;
      case 'switch': return <Server className="w-8 h-8 text-primary" />;
      default: return <Activity className="w-8 h-8 text-accent" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-display font-bold">Сетевая Инфраструктура</h1>
          <p className="text-muted-foreground mt-1">Мониторинг маршрутизаторов, коммутаторов и брандмауэров</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          [...Array(6)].map((_, i) => <div key={i} className="h-48 bg-white/5 rounded-2xl animate-pulse" />)
        ) : (
          devices?.map(device => (
            <div key={device.id} className="glass-card rounded-2xl p-6 relative overflow-hidden group">
              {/* decorative pulse if warning/offline */}
              {device.status !== 'online' && (
                <div className={`absolute top-0 right-0 w-32 h-32 blur-[60px] opacity-20 -translate-y-1/2 translate-x-1/2 rounded-full ${device.status === 'offline' ? 'bg-destructive' : 'bg-warning'}`} />
              )}
              
              <div className="flex justify-between items-start mb-6">
                <div className="p-3 bg-secondary/50 rounded-xl border border-white/5">
                  {getDeviceIcon(device.type)}
                </div>
                <Badge variant={device.status === 'online' ? 'success' : device.status === 'offline' ? 'destructive' : 'warning'}>
                  {device.status}
                </Badge>
              </div>
              
              <h3 className="text-xl font-bold text-foreground mb-1">{device.name}</h3>
              <p className="font-mono text-sm text-muted-foreground mb-4">{device.ipAddress}</p>
              
              <div className="grid grid-cols-2 gap-4 mt-6 pt-4 border-t border-white/5">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Пропускная сп.</p>
                  <p className="font-semibold text-foreground flex items-center gap-1">
                    <ArrowUpRight className="w-3 h-3 text-success" />
                    {device.bandwidth} Gbps
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Подключений</p>
                  <p className="font-semibold text-foreground">{device.connectedDevices}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

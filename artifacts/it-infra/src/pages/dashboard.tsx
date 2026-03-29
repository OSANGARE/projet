import { 
  useGetDashboardSummary, 
  useListServers, 
  useListMetrics 
} from "@workspace/api-client-react";
import { 
  Server, 
  Activity, 
  AlertTriangle, 
  Cpu, 
  HardDrive, 
  MemoryStick,
  CheckCircle2,
  XCircle,
  Zap
} from "lucide-react";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';

export default function Dashboard() {
  const { data: summary, isLoading: isLoadingSummary } = useGetDashboardSummary();
  const { data: metrics, isLoading: isLoadingMetrics } = useListMetrics();

  if (isLoadingSummary || isLoadingMetrics) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!summary) return <div>Ошибка загрузки дашборда</div>;

  const statCards = [
    { 
      title: "Всего серверов", 
      value: summary.totalServers, 
      icon: Server, 
      color: "text-blue-500",
      bg: "bg-blue-500/10",
      border: "border-blue-500/20",
      subtext: `${summary.onlineServers} онлайн`
    },
    { 
      title: "Критические сбои", 
      value: summary.criticalAlerts, 
      icon: AlertTriangle, 
      color: "text-destructive",
      bg: "bg-destructive/10",
      border: "border-destructive/20",
      subtext: `${summary.activeAlerts} всего активных`
    },
    { 
      title: "ИИ Рекомендации", 
      value: summary.pendingRecommendations, 
      icon: Zap, 
      color: "text-accent",
      bg: "bg-accent/10",
      border: "border-accent/20",
      subtext: "Требуют внимания"
    },
    { 
      title: "Автоматизация", 
      value: summary.automationTasksToday, 
      icon: Activity, 
      color: "text-success",
      bg: "bg-success/10",
      border: "border-success/20",
      subtext: "Задач выполнено"
    }
  ];

  // Mock historical data for charts since API only provides current snapshot
  const mockHistoricalData = Array.from({ length: 12 }).map((_, i) => ({
    time: `${i * 2}:00`,
    cpu: Math.max(20, Math.min(100, (summary.avgCpuUsage || 45) + (Math.random() * 30 - 15))),
    mem: Math.max(30, Math.min(100, (summary.avgMemoryUsage || 60) + (Math.random() * 20 - 10)))
  }));

  const topCpuMetrics = metrics?.slice(0, 5).map(m => ({
    name: m.serverName,
    cpu: m.cpuUsage
  })) || [];

  return (
    <div className="space-y-8 pb-12">
      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, i) => (
          <div key={i} className={`glass-card p-6 rounded-2xl flex flex-col relative overflow-hidden group`}>
            <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full blur-2xl ${stat.bg} group-hover:scale-150 transition-transform duration-700`} />
            <div className="flex justify-between items-start mb-4 relative z-10">
              <div className={`p-3 rounded-xl ${stat.bg} ${stat.border} border`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
            </div>
            <div className="relative z-10">
              <h3 className="text-muted-foreground text-sm font-medium">{stat.title}</h3>
              <p className="text-4xl font-display font-bold mt-1 text-foreground">{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-2">{stat.subtext}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Resource Averages */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <ResourceCard title="Средняя нагрузка CPU" value={summary.avgCpuUsage} icon={Cpu} color="#0ea5e9" />
        <ResourceCard title="Использование ОЗУ" value={summary.avgMemoryUsage} icon={MemoryStick} color="#8b5cf6" />
        <ResourceCard title="Хранилище" value={summary.avgDiskUsage} icon={HardDrive} color="#10b981" />
      </div>

      {/* Charts Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card p-6 rounded-2xl border border-white/5">
          <h3 className="text-lg font-display font-semibold mb-6">Динамика нагрузки (Симуляция)</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockHistoricalData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorMem" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                  itemStyle={{ color: 'hsl(var(--foreground))' }}
                />
                <Area type="monotone" dataKey="cpu" name="CPU" stroke="hsl(var(--primary))" strokeWidth={2} fillOpacity={1} fill="url(#colorCpu)" />
                <Area type="monotone" dataKey="mem" name="RAM" stroke="hsl(var(--accent))" strokeWidth={2} fillOpacity={1} fill="url(#colorMem)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl border border-white/5">
          <h3 className="text-lg font-display font-semibold mb-6">Топ по нагрузке CPU</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topCpuMetrics} layout="vertical" margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={true} vertical={false} />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} width={80} />
                <Tooltip 
                  cursor={{fill: 'hsl(var(--secondary))'}}
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                />
                <Bar dataKey="cpu" name="CPU %" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

function ResourceCard({ title, value, icon: Icon, color }: { title: string, value: number, icon: any, color: string }) {
  return (
    <div className="glass-card p-5 rounded-2xl flex items-center gap-4">
      <div className="w-14 h-14 rounded-full flex items-center justify-center border" style={{ backgroundColor: `${color}15`, borderColor: `${color}30` }}>
        <Icon className="w-6 h-6" style={{ color }} />
      </div>
      <div className="flex-1">
        <h4 className="text-sm text-muted-foreground">{title}</h4>
        <div className="flex items-baseline gap-2 mt-1">
          <span className="text-2xl font-bold text-foreground">{value ? value.toFixed(1) : 0}%</span>
        </div>
        <div className="w-full bg-secondary h-1.5 rounded-full mt-3 overflow-hidden">
          <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${value}%`, backgroundColor: color }} />
        </div>
      </div>
    </div>
  )
}

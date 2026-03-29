import { useState } from "react";
import { useListServers, useCreateServer, useDeleteServer } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Server, Plus, MoreVertical, Trash2, Cpu, HardDrive } from "lucide-react";
import { CreateServerRequestRole, CreateServerRequestStatus } from "@workspace/api-client-react";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { useQueryClient } from "@tanstack/react-query";

export default function Servers() {
  const queryClient = useQueryClient();
  const { data: servers, isLoading } = useListServers();
  const deleteServer = useDeleteServer({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/servers'] });
      }
    }
  });

  const [isAddOpen, setIsAddOpen] = useState(false);

  if (isLoading) {
    return <div className="animate-pulse flex flex-col gap-4">
      {[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-white/5 rounded-xl"></div>)}
    </div>;
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'online': return <Badge variant="success">Онлайн</Badge>;
      case 'offline': return <Badge variant="destructive">Офлайн</Badge>;
      case 'warning': return <Badge variant="warning">Внимание</Badge>;
      case 'maintenance': return <Badge variant="secondary">Обслуживание</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getRoleIcon = (role: string) => {
    switch(role) {
      case 'database': return <HardDrive className="w-4 h-4 text-accent" />;
      case 'web': return <Server className="w-4 h-4 text-primary" />;
      default: return <Cpu className="w-4 h-4 text-muted-foreground" />;
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-display font-bold">Серверы</h1>
          <p className="text-muted-foreground mt-1">Управление парком серверов инфраструктуры</p>
        </div>
        <button 
          onClick={() => setIsAddOpen(true)}
          className="bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium flex items-center gap-2 hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20"
        >
          <Plus className="w-5 h-5" />
          Добавить сервер
        </button>
      </div>

      <div className="glass-card rounded-2xl overflow-hidden border border-white/5">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 border-b border-white/10 text-sm font-medium text-muted-foreground">
                <th className="px-6 py-4 font-medium">Имя / Хост</th>
                <th className="px-6 py-4 font-medium">IP Адрес</th>
                <th className="px-6 py-4 font-medium">Роль</th>
                <th className="px-6 py-4 font-medium">Локация</th>
                <th className="px-6 py-4 font-medium">Статус</th>
                <th className="px-6 py-4 font-medium text-right">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {servers?.map((server) => (
                <tr key={server.id} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-secondary/50 border border-white/5 flex items-center justify-center">
                        {getRoleIcon(server.role)}
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">{server.name}</p>
                        <p className="text-xs text-muted-foreground">{server.hostname}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-mono text-sm bg-white/5 px-2 py-1 rounded border border-white/10 text-muted-foreground">{server.ipAddress}</span>
                  </td>
                  <td className="px-6 py-4 capitalize text-sm">{server.role}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{server.location}</td>
                  <td className="px-6 py-4">{getStatusBadge(server.status)}</td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => {
                        if(confirm('Точно удалить сервер?')) {
                          deleteServer.mutate({ id: server.id });
                        }
                      }}
                      className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {!servers?.length && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">
                    Серверы не найдены
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isAddOpen && <AddServerModal onClose={() => setIsAddOpen(false)} />}
    </div>
  );
}

function AddServerModal({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient();
  const createServer = useCreateServer({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/servers'] });
        onClose();
      }
    }
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    createServer.mutate({
      data: {
        name: fd.get('name') as string,
        hostname: fd.get('hostname') as string,
        ipAddress: fd.get('ipAddress') as string,
        os: fd.get('os') as string,
        role: fd.get('role') as CreateServerRequestRole,
        status: fd.get('status') as CreateServerRequestStatus,
        location: fd.get('location') as string,
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
      <div className="glass-panel w-full max-w-md p-6 rounded-2xl animate-in zoom-in-95 duration-200">
        <h2 className="text-xl font-display font-bold mb-4">Добавить новый сервер</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">Имя сервера</label>
            <input required name="name" className="w-full bg-secondary/50 border border-white/10 rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary/50 outline-none" placeholder="web-prod-01" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Hostname</label>
              <input required name="hostname" className="w-full bg-secondary/50 border border-white/10 rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary/50 outline-none" placeholder="host.internal" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">IP Адрес</label>
              <input required name="ipAddress" className="w-full bg-secondary/50 border border-white/10 rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary/50 outline-none" placeholder="192.168.1.100" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">ОС</label>
              <input required name="os" className="w-full bg-secondary/50 border border-white/10 rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary/50 outline-none" placeholder="Ubuntu 22.04" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Локация</label>
              <input required name="location" className="w-full bg-secondary/50 border border-white/10 rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary/50 outline-none" placeholder="DC-Alpha" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Роль</label>
              <select name="role" className="w-full bg-secondary/50 border border-white/10 rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary/50 outline-none appearance-none">
                {Object.values(CreateServerRequestRole).map(r => <option key={r} value={r} className="bg-card">{r}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Начальный Статус</label>
              <select name="status" className="w-full bg-secondary/50 border border-white/10 rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary/50 outline-none appearance-none">
                {Object.values(CreateServerRequestStatus).map(s => <option key={s} value={s} className="bg-card">{s}</option>)}
              </select>
            </div>
          </div>
          
          <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-white/10">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg text-muted-foreground hover:bg-white/5 transition-colors">Отмена</button>
            <button disabled={createServer.isPending} type="submit" className="bg-primary text-primary-foreground px-6 py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors disabled:opacity-50">
              {createServer.isPending ? 'Сохранение...' : 'Создать'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

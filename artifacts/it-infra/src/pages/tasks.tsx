import { useState } from "react";
import { useListTasks, useCreateTask, useRunTask, useListServers } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Bot, Plus, Play, Calendar, CheckCircle2, Clock, AlertCircle } from "lucide-react";
import { CreateTaskRequestType } from "@workspace/api-client-react";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { useQueryClient } from "@tanstack/react-query";

export default function Tasks() {
  const { data: tasks, isLoading } = useListTasks();
  const queryClient = useQueryClient();
  const [isAddOpen, setIsAddOpen] = useState(false);

  const runMutation = useRunTask({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ['/api/tasks'] })
    }
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle2 className="w-5 h-5 text-success" />;
      case 'running': return <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />;
      case 'failed': return <AlertCircle className="w-5 h-5 text-destructive" />;
      case 'scheduled': return <Clock className="w-5 h-5 text-warning" />;
      default: return <Clock className="w-5 h-5 text-muted-foreground" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-display font-bold">Автоматизация задач</h1>
          <p className="text-muted-foreground mt-1">Регламентные работы и скрипты</p>
        </div>
        <button 
          onClick={() => setIsAddOpen(true)}
          className="bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium flex items-center gap-2 hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20"
        >
          <Plus className="w-5 h-5" />
          Новая задача
        </button>
      </div>

      <div className="grid gap-4">
        {isLoading ? (
          <div className="animate-pulse space-y-4">
            {[...Array(4)].map((_, i) => <div key={i} className="h-20 bg-white/5 rounded-xl"></div>)}
          </div>
        ) : tasks?.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">Задач не найдено</div>
        ) : (
          tasks?.map((task) => (
            <div key={task.id} className="glass-card p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 border border-white/5 group">
              <div className="flex items-start md:items-center gap-4">
                <div className="p-3 bg-secondary/50 rounded-xl border border-white/5">
                  <Bot className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="font-bold text-lg">{task.name}</h3>
                    <Badge variant="outline" className="capitalize">{task.type}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{task.description}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-6 ml-14 md:ml-0">
                <div className="text-sm text-muted-foreground flex flex-col gap-1">
                  {task.schedule && (
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4" />
                      <span>{task.schedule}</span>
                    </div>
                  )}
                  {task.lastRun && (
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4" />
                      <span>Пред: {format(new Date(task.lastRun), "d MMM, HH:mm", { locale: ru })}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 w-32 justify-end">
                  {getStatusIcon(task.status)}
                  <span className="text-sm capitalize font-medium">{task.status}</span>
                </div>

                <button
                  onClick={() => runMutation.mutate({ id: task.id })}
                  disabled={runMutation.isPending || task.status === 'running'}
                  className="w-10 h-10 rounded-full bg-primary/10 text-primary border border-primary/20 flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-all disabled:opacity-50"
                  title="Запустить сейчас"
                >
                  <Play className="w-4 h-4 ml-0.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {isAddOpen && <AddTaskModal onClose={() => setIsAddOpen(false)} />}
    </div>
  );
}

function AddTaskModal({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient();
  const { data: servers } = useListServers();
  const [selectedServers, setSelectedServers] = useState<number[]>([]);
  
  const createTask = useCreateTask({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
        onClose();
      }
    }
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    createTask.mutate({
      data: {
        name: fd.get('name') as string,
        description: fd.get('description') as string,
        type: fd.get('type') as CreateTaskRequestType,
        schedule: (fd.get('schedule') as string) || null,
        targetServers: selectedServers,
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
      <div className="glass-panel w-full max-w-lg p-6 rounded-2xl animate-in zoom-in-95 duration-200">
        <h2 className="text-xl font-display font-bold mb-4">Создать задачу автоматизации</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">Название задачи</label>
            <input required name="name" className="w-full bg-secondary/50 border border-white/10 rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary/50 outline-none" placeholder="Ежедневный бэкап БД" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">Описание</label>
            <textarea required name="description" className="w-full bg-secondary/50 border border-white/10 rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary/50 outline-none h-20 resize-none" placeholder="Делает дамп базы и отправляет в s3..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Тип</label>
              <select name="type" className="w-full bg-secondary/50 border border-white/10 rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary/50 outline-none appearance-none capitalize">
                {Object.values(CreateTaskRequestType).map(t => <option key={t} value={t} className="bg-card">{t}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Расписание (Cron)</label>
              <input name="schedule" className="w-full bg-secondary/50 border border-white/10 rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary/50 outline-none font-mono text-sm" placeholder="0 2 * * *" />
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">Целевые Серверы (выберите несколько)</label>
            <div className="max-h-40 overflow-y-auto border border-white/10 rounded-lg bg-secondary/30 p-2 space-y-1">
              {servers?.map(s => (
                <label key={s.id} className="flex items-center gap-3 p-2 hover:bg-white/5 rounded-md cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={selectedServers.includes(s.id)}
                    onChange={(e) => {
                      if (e.target.checked) setSelectedServers([...selectedServers, s.id]);
                      else setSelectedServers(selectedServers.filter(id => id !== s.id));
                    }}
                    className="rounded border-white/20 bg-background accent-primary"
                  />
                  <span className="text-sm text-foreground font-medium">{s.name} <span className="text-muted-foreground font-normal">({s.ipAddress})</span></span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-white/10">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg text-muted-foreground hover:bg-white/5 transition-colors">Отмена</button>
            <button disabled={createTask.isPending || selectedServers.length === 0} type="submit" className="bg-primary text-primary-foreground px-6 py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors disabled:opacity-50">
              {createTask.isPending ? 'Сохранение...' : 'Создать задачу'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

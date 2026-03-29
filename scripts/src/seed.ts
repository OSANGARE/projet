import {
  db,
  serversTable,
  metricsTable,
  alertsTable,
  recommendationsTable,
  tasksTable,
  networkDevicesTable,
} from "@workspace/db";

async function seed() {
  console.log("Seeding database...");

  const servers = await db
    .insert(serversTable)
    .values([
      {
        name: "web-prod-01",
        hostname: "web-prod-01.company.local",
        ipAddress: "192.168.1.10",
        os: "Ubuntu 22.04 LTS",
        role: "web",
        status: "online",
        location: "Москва, ЦОД-1",
      },
      {
        name: "web-prod-02",
        hostname: "web-prod-02.company.local",
        ipAddress: "192.168.1.11",
        os: "Ubuntu 22.04 LTS",
        role: "web",
        status: "online",
        location: "Москва, ЦОД-1",
      },
      {
        name: "db-master-01",
        hostname: "db-master-01.company.local",
        ipAddress: "192.168.2.10",
        os: "CentOS 8 Stream",
        role: "database",
        status: "online",
        location: "Москва, ЦОД-1",
      },
      {
        name: "db-replica-01",
        hostname: "db-replica-01.company.local",
        ipAddress: "192.168.2.11",
        os: "CentOS 8 Stream",
        role: "database",
        status: "warning",
        location: "Санкт-Петербург, ЦОД-2",
      },
      {
        name: "cache-01",
        hostname: "cache-01.company.local",
        ipAddress: "192.168.3.10",
        os: "Debian 11",
        role: "cache",
        status: "online",
        location: "Москва, ЦОД-1",
      },
      {
        name: "storage-nas-01",
        hostname: "storage-nas-01.company.local",
        ipAddress: "192.168.4.10",
        os: "FreeNAS 12",
        role: "storage",
        status: "online",
        location: "Москва, ЦОД-1",
      },
      {
        name: "monitor-01",
        hostname: "monitor-01.company.local",
        ipAddress: "192.168.5.10",
        os: "Ubuntu 20.04 LTS",
        role: "monitoring",
        status: "offline",
        location: "Казань, ЦОД-3",
      },
    ])
    .returning();

  console.log(`Inserted ${servers.length} servers`);

  const now = new Date();
  const metricsData = [];

  for (const server of servers) {
    for (let h = 0; h < 24; h++) {
      const ts = new Date(now.getTime() - h * 3600 * 1000);
      const isCritical = server.status === "warning" || server.status === "offline";
      metricsData.push({
        serverId: server.id,
        cpuUsage: isCritical
          ? 75 + Math.random() * 20
          : 20 + Math.random() * 40,
        memoryUsage: isCritical
          ? 80 + Math.random() * 15
          : 30 + Math.random() * 35,
        diskUsage: server.role === "storage"
          ? 60 + Math.random() * 30
          : 20 + Math.random() * 40,
        networkIn: Math.random() * 500,
        networkOut: Math.random() * 300,
        uptime: server.status === "offline" ? 0 : 99.5 + Math.random() * 0.5,
        timestamp: ts,
      });
    }
  }

  await db.insert(metricsTable).values(metricsData);
  console.log(`Inserted ${metricsData.length} metrics`);

  const alerts = await db
    .insert(alertsTable)
    .values([
      {
        serverId: servers[3].id,
        severity: "high",
        type: "CPU",
        message: "Загрузка CPU превышает 90% на протяжении 30 минут",
        status: "active",
      },
      {
        serverId: servers[3].id,
        severity: "medium",
        type: "Memory",
        message: "Использование памяти достигло 85%",
        status: "active",
      },
      {
        serverId: servers[6].id,
        severity: "critical",
        type: "Availability",
        message: "Сервер недоступен более 15 минут",
        status: "active",
      },
      {
        serverId: servers[5].id,
        severity: "high",
        type: "Disk",
        message: "Заполнение дискового пространства превысило 80%",
        status: "active",
      },
      {
        serverId: servers[0].id,
        severity: "low",
        type: "Network",
        message: "Нестабильность сетевого соединения",
        status: "resolved",
        resolvedAt: new Date(now.getTime() - 2 * 3600 * 1000),
      },
    ])
    .returning();

  console.log(`Inserted ${alerts.length} alerts`);

  await db.insert(recommendationsTable).values([
    {
      serverId: servers[3].id,
      category: "performance",
      priority: "high",
      title: "Оптимизация производительности db-replica-01",
      description:
        "Анализ метрик показывает постоянную высокую загрузку CPU и памяти на реплике БД.",
      impact: "Замедление репликации и запросов чтения",
      action:
        "Оптимизировать медленные запросы, добавить индексы, рассмотреть вертикальное масштабирование",
      status: "pending",
    },
    {
      serverId: servers[5].id,
      category: "availability",
      priority: "high",
      title: "Расширение дискового пространства на storage-nas-01",
      description:
        "Дисковое пространство заполнено более чем на 80%. При текущих темпах роста данных через 2 недели возможно переполнение.",
      impact: "Потеря данных и сбои в работе сервисов при переполнении диска",
      action:
        "Добавить дисковое пространство или настроить политику архивирования",
      status: "pending",
    },
    {
      serverId: null,
      category: "cost",
      priority: "medium",
      title: "Оптимизация использования ресурсов",
      description:
        "Несколько серверов имеют низкий уровень загрузки (менее 20%). Возможна консолидация.",
      impact: "Потенциальная экономия 25-30% операционных расходов",
      action:
        "Рассмотреть консолидацию слабонагруженных серверов с использованием виртуализации",
      status: "pending",
    },
    {
      serverId: servers[6].id,
      category: "availability",
      priority: "critical",
      title: "Восстановление сервера мониторинга",
      description:
        "Сервер monitor-01 недоступен. Система мониторинга не фиксирует инциденты.",
      impact: "Отсутствие мониторинга — критические инциденты могут остаться незамеченными",
      action:
        "Немедленно проверить физическое состояние сервера, восстановить работу или переключить на резервный",
      status: "pending",
    },
    {
      serverId: null,
      category: "security",
      priority: "medium",
      title: "Обновление SSL-сертификатов",
      description:
        "SSL-сертификаты для 3 веб-серверов истекают через 30 дней.",
      impact: "После истечения сертификатов пользователи получат предупреждения безопасности",
      action:
        "Обновить SSL-сертификаты, настроить автоматическое обновление через Let's Encrypt",
      status: "pending",
    },
  ]);

  console.log("Inserted recommendations");

  await db.insert(tasksTable).values([
    {
      name: "Резервное копирование БД",
      description: "Ежедневное полное резервное копирование всех баз данных",
      type: "backup",
      schedule: "0 2 * * *",
      status: "scheduled",
      targetServers: JSON.stringify([servers[2].id, servers[3].id]),
    },
    {
      name: "Очистка временных файлов",
      description: "Удаление временных файлов и старых логов",
      type: "cleanup",
      schedule: "0 3 * * 0",
      status: "completed",
      lastRun: new Date(now.getTime() - 3 * 24 * 3600 * 1000),
      result: "Очищено 15.3 GB временных файлов",
      targetServers: JSON.stringify(servers.map((s) => s.id)),
    },
    {
      name: "Проверка доступности сервисов",
      description: "Мониторинг доступности всех HTTP-эндпоинтов",
      type: "monitor",
      schedule: "*/5 * * * *",
      status: "idle",
      lastRun: new Date(now.getTime() - 5 * 60 * 1000),
      targetServers: JSON.stringify([servers[0].id, servers[1].id]),
    },
    {
      name: "Обновление системных пакетов",
      description: "Установка обновлений безопасности для всех серверов",
      type: "update",
      schedule: "0 4 * * 6",
      status: "idle",
      targetServers: JSON.stringify(servers.map((s) => s.id)),
    },
  ]);

  console.log("Inserted automation tasks");

  await db.insert(networkDevicesTable).values([
    {
      name: "Core Router",
      type: "router",
      ipAddress: "10.0.0.1",
      status: "online",
      location: "Москва, ЦОД-1",
      bandwidth: 10000,
      connectedDevices: 47,
    },
    {
      name: "Access Switch L1",
      type: "switch",
      ipAddress: "10.0.1.1",
      status: "online",
      location: "Москва, ЦОД-1",
      bandwidth: 1000,
      connectedDevices: 24,
    },
    {
      name: "Firewall Primary",
      type: "firewall",
      ipAddress: "10.0.0.2",
      status: "online",
      location: "Москва, ЦОД-1",
      bandwidth: 10000,
      connectedDevices: 2,
    },
    {
      name: "Load Balancer",
      type: "loadbalancer",
      ipAddress: "192.168.0.254",
      status: "online",
      location: "Москва, ЦОД-1",
      bandwidth: 5000,
      connectedDevices: 4,
    },
    {
      name: "VPN Gateway",
      type: "vpn",
      ipAddress: "10.0.0.5",
      status: "warning",
      location: "Санкт-Петербург, ЦОД-2",
      bandwidth: 500,
      connectedDevices: 15,
    },
  ]);

  console.log("Inserted network devices");
  console.log("Seed complete!");
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});

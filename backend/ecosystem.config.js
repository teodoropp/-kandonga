module.exports = {
  apps: [
    {
      name: "meustock-api",
      script: "./dist/server.js",
      instances: "max", // Utiliza todos os núcleos de CPU disponíveis no VPS EGATE CLOUD
      exec_mode: "cluster",
      autorestart: true,
      watch: false,
      max_memory_restart: "1G",
      env_production: {
        NODE_ENV: "production",
        PORT: 3000
      },
      // Configuração avançada de Logs
      error_file: "/var/log/meustock/err.log",
      out_file: "/var/log/meustock/out.log",
      log_file: "/var/log/meustock/combined.log",
      time: true,
      // Estratégia de reinício rápido em caso de exceção não tratada
      exp_backoff_restart_delay: 100
    }
  ]
};

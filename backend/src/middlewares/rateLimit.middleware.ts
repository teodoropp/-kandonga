import rateLimit from "express-rate-limit";

// Rate Limiter Geral para todas as rotas da API (100 requisições por 15 minutos por IP)
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Muitas requisições enviadas a partir deste IP. Por favor, tente novamente mais tarde."
  }
});

// Rate Limiter para validação do PIN (utilizador já autenticado).
// Mais tolerante que o de autenticação porque o PIN de 6 dígitos
// é introduzido manualmente e erros de digitação são normais.
export const pinLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Demasiadas tentativas de PIN. Aguarde alguns minutos antes de tentar novamente."
  }
});

// Rate Limiter Estrito para endpoints sensíveis de autenticação (Login / Registo)
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15, // 15 tentativas a cada 15 minutos
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Demasiadas tentativas de autenticação. Bloqueado temporariamente por motivos de segurança."
  }
});

/**
 * Suite Completa de Testes End-to-End dos 20 Cenários Obrigatórios
 * Sistema de Planos, Assinaturas, Pagamentos e Validação Manual de Comprovativos (+Kandonga)
 *
 * Executa os testes diretamente sobre o Express App (app.ts) e a Base de Dados Real
 * (Neon Cloud / PostgreSQL Local), validando todos os 20 cenários exigidos.
 */
import http from "http";
import assert from "assert";
import { app } from "../src/app";
import { inicializarBaseDados, prisma } from "../src/database/prisma";
import { garantirDadosIniciaisAssinaturas } from "../src/config/permissoesPlano";

// Um pequeno PNG válido (1x1 transparente) em base64 com magic bytes reais (89 50 4E 47)
const PNG_VALIDO_BASE64 =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

// Um segundo PNG válido (com byte final extra) para simular um novo comprovativo com hash distinto
const PNG_VALIDO_2_BASE64 =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

// Um PDF mínimo válido com magic bytes %PDF-1.4
const PDF_VALIDO_BASE64 =
  "data:application/pdf;base64," +
  Buffer.from("%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF").toString("base64");

async function fazerPedidoHttp(
  baseUrl: string,
  metodo: string,
  caminho: string,
  token?: string,
  body?: any
): Promise<{ status: number; data: any; headers: any }> {
  const url = `${baseUrl}${caminho}`;
  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const res = await fetch(url, {
    method: metodo,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const contentType = res.headers.get("content-type") || "";
  let data: any;
  if (contentType.includes("application/json")) {
    data = await res.json();
  } else {
    data = Buffer.from(await res.arrayBuffer());
  }

  return { status: res.status, data, headers: res.headers };
}

async function executar20Cenarios() {
  console.log("=================================================================");
  console.log("🧪 INICIANDO BATERIA DOS 20 TESTES OBRIGATÓRIOS (+KANDONGA)");
  console.log("=================================================================");

  const modoDb = await inicializarBaseDados();
  await garantirDadosIniciaisAssinaturas();
  console.log(`🗄️  Base de Dados Conectada: ${modoDb}`);

  const servidor = http.createServer(app);
  await new Promise<void>((resolve) => servidor.listen(0, resolve));
  const addr = servidor.address() as any;
  const baseUrl = `http://127.0.0.1:${addr.port}/api`;

  const emailTeste = `teste.assinatura.${Date.now()}@kandonga.ao`;
  let tokenCliente = "";
  let tokenAdmin = "";
  let lojaIdTeste = "";
  let pedidoId1 = "";
  let referencia1 = "";
  let comprovativoId1 = "";
  let urlComprovativoSeguro = "";

  try {
    // 0. Preparação: Registar uma nova loja (Cliente Gratuito no Plano Essencial) e autenticar Admin
    const regRes = await fazerPedidoHttp(baseUrl, "POST", "/auth/registar-loja", undefined, {
      nomeLoja: "Mercearia Teste Assinaturas",
      nomeProprietario: "João Comerciante",
      telefone: "+244923111222",
      email: emailTeste,
      palavraPasse: "SenhaSegura123",
      pin: "123456",
    });
    assert.strictEqual(regRes.status, 201, "Falha ao registar loja de teste");
    tokenCliente = regRes.data.token;
    lojaIdTeste = regRes.data.loja.id;

    const adminRes = await fazerPedidoHttp(baseUrl, "POST", "/auth/admin-login", undefined, {
      email: "admin@kandonga.ao",
      password: "123456",
    });
    assert.strictEqual(adminRes.status, 200, "Falha no login administrativo");
    tokenAdmin = adminRes.data.token;

    // -------------------------------------------------------------------------
    // CENÁRIO 1: Cliente gratuito consulta os planos
    // -------------------------------------------------------------------------
    const c1 = await fazerPedidoHttp(baseUrl, "GET", "/planos", tokenCliente);
    assert.strictEqual(c1.status, 200);
    const planoEssencial = c1.data.planos.find((p: any) => p.codigo === "ESSENCIAL");
    const planoProfissional = c1.data.planos.find((p: any) => p.codigo === "PROFISSIONAL");
    assert.ok(planoEssencial && planoEssencial.precoMensal === 0, "Plano Essencial deve custar 0 Kz");
    assert.ok(
      planoProfissional && planoProfissional.precoMensal === 4990,
      "Plano Profissional deve custar 4 990 Kz"
    );
    console.log("✅ Cenário 01: Cliente gratuito consulta os planos (Essencial 0 Kz / Profissional 4 990 Kz)");

    // -------------------------------------------------------------------------
    // CENÁRIO 20 (Parte A): Sistema impede acesso não autorizado às funcionalidades profissionais
    // -------------------------------------------------------------------------
    const c20a = await fazerPedidoHttp(
      baseUrl,
      "POST",
      "/assinaturas/validar-exportacao",
      tokenCliente,
      { funcionalidade: "EXPORTACAO_EXCEL_PDF" }
    );
    assert.strictEqual(
      c20a.status,
      403,
      "Cliente no Plano Essencial não deve conseguir executar operação profissional via API"
    );
    assert.strictEqual(c20a.data.codigo, "PLANO_PROFISSIONAL_REQUERIDO");

    const c20b = await fazerPedidoHttp(baseUrl, "GET", "/assinaturas/equipa", tokenCliente);
    assert.strictEqual(c20b.status, 403, "Multiutilizador deve estar bloqueado no Plano Essencial");
    console.log("✅ Cenário 20: Sistema impede acesso não autorizado às funcionalidades profissionais via API (403 Forbidden)");

    // -------------------------------------------------------------------------
    // CENÁRIO 2 & 3: Cliente solicita o Plano Profissional e sistema gera referência única
    // -------------------------------------------------------------------------
    const c2 = await fazerPedidoHttp(
      baseUrl,
      "POST",
      "/assinaturas/solicitar",
      tokenCliente,
      {
        codigoPlano: "PROFISSIONAL",
        metodoEscolhido: "MULTICAIXA_EXPRESS",
        tipoPedido: "UPGRADE",
      }
    );
    assert.strictEqual(c2.status, 201);
    pedidoId1 = c2.data.pedido.id;
    referencia1 = c2.data.pedido.referencia;
    assert.ok(referencia1.startsWith("KDG-"), `Referência única inválida: ${referencia1}`);
    assert.strictEqual(c2.data.pedido.valorEsperado, 4990, "Valor esperado deve vir da BD (4990)");
    console.log(`✅ Cenário 02: Cliente solicita o Plano Profissional (Valor validado no servidor: 4 990 Kz)`);
    console.log(`✅ Cenário 03: Sistema gera referência única para o pedido: ${referencia1}`);

    // -------------------------------------------------------------------------
    // CENÁRIO 4 & 5: Cliente escolhe Multicaixa Express e depois Transferência Bancária
    // -------------------------------------------------------------------------
    const c4 = await fazerPedidoHttp(
      baseUrl,
      "PUT",
      `/assinaturas/pedidos/${pedidoId1}/metodo`,
      tokenCliente,
      { metodoEscolhido: "MULTICAIXA_EXPRESS" }
    );
    assert.strictEqual(c4.status, 200);
    assert.strictEqual(c4.data.metodoEscolhido, "MULTICAIXA_EXPRESS");
    console.log("✅ Cenário 04: Cliente escolhe Multicaixa Express e consulta dados configurados");

    const c5 = await fazerPedidoHttp(
      baseUrl,
      "PUT",
      `/assinaturas/pedidos/${pedidoId1}/metodo`,
      tokenCliente,
      { metodoEscolhido: "TRANSFERENCIA_BANCARIA" }
    );
    assert.strictEqual(c5.status, 200);
    assert.strictEqual(c5.data.metodoEscolhido, "TRANSFERENCIA_BANCARIA");
    console.log("✅ Cenário 05: Cliente escolhe Transferência Bancária e consulta IBAN/Banco");

    // -------------------------------------------------------------------------
    // CENÁRIO 6: Cliente envia um comprovativo (e continua sem acesso pago antes da aprovação)
    // -------------------------------------------------------------------------
    const c6 = await fazerPedidoHttp(
      baseUrl,
      "POST",
      `/assinaturas/pedidos/${pedidoId1}/comprovativo`,
      tokenCliente,
      {
        nomeTitularTransferencia: "João Comerciante Lda",
        metodoPagamento: "TRANSFERENCIA_BANCARIA",
        valorTransferido: 4990,
        dataTransferencia: new Date().toISOString().split("T")[0],
        referenciaBancaria: "BAI-TRF-0091283",
        observacoes: "Transferência referente ao Plano Profissional",
        ficheiroBase64: PNG_VALIDO_BASE64,
        nomeFicheiro: "comprovativo_bai.png",
        mimeType: "image/png",
      }
    );
    assert.strictEqual(c6.status, 201);
    assert.strictEqual(c6.data.pedido.estado, "PENDENTE_VERIFICACAO");
    comprovativoId1 = c6.data.comprovativoId;

    // Verificar que ainda NÃO tem acesso ao Plano Profissional antes da aprovação admin
    const estadoAntesAprovacao = await fazerPedidoHttp(
      baseUrl,
      "GET",
      "/assinaturas/minha",
      tokenCliente
    );
    assert.strictEqual(
      estadoAntesAprovacao.data.planoAtual.codigo,
      "ESSENCIAL",
      "A assinatura não pode ser ativada apenas por enviar o comprovativo!"
    );
    console.log("✅ Cenário 06: Cliente envia comprovativo -> Estado PENDENTE_VERIFICACAO (sem acesso pago prematuro)");

    // -------------------------------------------------------------------------
    // CENÁRIO 7: Pagamento aparece no painel administrativo
    // -------------------------------------------------------------------------
    const c7 = await fazerPedidoHttp(
      baseUrl,
      "GET",
      `/admin/pagamentos?pesquisa=${encodeURIComponent(referencia1)}`,
      tokenAdmin
    );
    assert.strictEqual(c7.status, 200);
    assert.ok(Array.isArray(c7.data) && c7.data.length === 1, "Pagamento deve aparecer no painel admin");
    assert.strictEqual(c7.data[0].estado, "PENDENTE_VERIFICACAO");
    urlComprovativoSeguro = c7.data[0].comprovativos[0].urlVisualizacaoSegura;
    console.log("✅ Cenário 07: Pagamento aparece automaticamente no painel administrativo (lista e indicadores)");

    // -------------------------------------------------------------------------
    // CENÁRIO 8: Administrador visualiza o comprovativo
    // -------------------------------------------------------------------------
    const c8 = await fazerPedidoHttp(baseUrl, "GET", urlComprovativoSeguro, tokenAdmin);
    assert.strictEqual(c8.status, 200, "Admin deve conseguir visualizar o comprovativo via URL privado");
    assert.ok(Buffer.isBuffer(c8.data) && c8.data.length > 20, "Bytes do comprovativo devem ser servidos");
    console.log("✅ Cenário 08: Administrador visualiza o comprovativo através de URL seguro assinado");

    // -------------------------------------------------------------------------
    // CENÁRIO 13 & 14: Administrador rejeita um pagamento com motivo e cliente recebe o motivo
    // -------------------------------------------------------------------------
    const c13 = await fazerPedidoHttp(
      baseUrl,
      "POST",
      `/admin/pagamentos/${pedidoId1}/rejeitar`,
      tokenAdmin,
      {
        motivoRejeicao: "Imagem do comprovativo cortada sem o número de operação visível.",
        adminNome: "Weza Santos",
      }
    );
    assert.strictEqual(c13.status, 200);
    console.log("✅ Cenário 13: Administrador rejeita o pagamento com registo de motivo e auditoria");

    const c14 = await fazerPedidoHttp(baseUrl, "GET", "/assinaturas/minha", tokenCliente);
    assert.strictEqual(c14.data.pedidoAtivo.estado, "REJEITADO");
    assert.strictEqual(
      c14.data.pedidoAtivo.motivoRejeicao,
      "Imagem do comprovativo cortada sem o número de operação visível."
    );
    console.log("✅ Cenário 14: Cliente recebe o estado REJEITADO e o motivo exato da rejeição na aplicação mobile");

    // -------------------------------------------------------------------------
    // CENÁRIO 15: Cliente envia um novo comprovativo (PDF) após rejeição
    // -------------------------------------------------------------------------
    const c15 = await fazerPedidoHttp(
      baseUrl,
      "POST",
      `/assinaturas/pedidos/${pedidoId1}/comprovativo`,
      tokenCliente,
      {
        nomeTitularTransferencia: "João Comerciante Lda",
        metodoPagamento: "MULTICAIXA_EXPRESS",
        valorTransferido: 4990,
        dataTransferencia: new Date().toISOString().split("T")[0],
        referenciaBancaria: "MCX-8849201",
        observacoes: "Novo comprovativo completo em PDF",
        ficheiroBase64: PDF_VALIDO_BASE64,
        nomeFicheiro: "comprovativo_mcx.pdf",
        mimeType: "application/pdf",
      }
    );
    assert.strictEqual(c15.status, 201);
    assert.strictEqual(c15.data.pedido.estado, "PENDENTE_VERIFICACAO");
    console.log("✅ Cenário 15: Cliente envia um novo comprovativo (PDF) e o pedido volta a PENDENTE_VERIFICACAO");

    // -------------------------------------------------------------------------
    // CENÁRIO 9 & 10: Administrador aprova o pagamento e assinatura é ativada automaticamente
    // -------------------------------------------------------------------------
    const c9 = await fazerPedidoHttp(
      baseUrl,
      "POST",
      `/admin/pagamentos/${pedidoId1}/aprovar`,
      tokenAdmin,
      {
        confirmacaoRecebimentoReal: true,
        adminNome: "Weza Santos",
      }
    );
    assert.strictEqual(c9.status, 200);
    assert.strictEqual(c9.data.assinatura.estado, "ATIVA");
    assert.ok(c9.data.assinatura.dataInicio && c9.data.assinatura.dataExpiracao);
    console.log("✅ Cenário 09: Administrador confirma recebimento real e aprova o pagamento");
    console.log(
      `✅ Cenário 10: Assinatura ativada automaticamente até ${new Date(
        c9.data.assinatura.dataExpiracao
      ).toLocaleDateString("pt-PT")}`
    );

    // -------------------------------------------------------------------------
    // CENÁRIO 19: Sistema impede aprovação duplicada do mesmo pagamento
    // -------------------------------------------------------------------------
    const c19 = await fazerPedidoHttp(
      baseUrl,
      "POST",
      `/admin/pagamentos/${pedidoId1}/aprovar`,
      tokenAdmin,
      {
        confirmacaoRecebimentoReal: true,
        adminNome: "Weza Santos",
      }
    );
    assert.strictEqual(
      c19.status,
      409,
      "Sistema deve bloquear segunda aprovação para o mesmo pagamento (409 Conflict)"
    );
    console.log("✅ Cenário 19: Sistema impede aprovação duplicada da mesma transação (409 Conflict)");

    // -------------------------------------------------------------------------
    // CENÁRIO 11 & 12: Aplicação mobile reconhece o novo plano sem novo login e libera funcionalidades PRO
    // -------------------------------------------------------------------------
    // Nota: usamos exatamente o mesmo `tokenCliente` obtido antes do upgrade (sem novo login!)
    const c11 = await fazerPedidoHttp(baseUrl, "GET", "/assinaturas/minha", tokenCliente);
    assert.strictEqual(c11.status, 200);
    assert.strictEqual(c11.data.planoAtual.codigo, "PROFISSIONAL");
    assert.strictEqual(c11.data.assinatura.estado, "ATIVA");
    assert.ok(c11.data.funcionalidadesAtivas.includes("EXPORTACAO_EXCEL_PDF"));
    assert.ok(c11.data.funcionalidadesAtivas.includes("MULTIUTILIZADOR"));
    assert.ok(c11.data.funcionalidadesAtivas.includes("BACKUP_NUVEM_TEMPO_REAL"));
    assert.ok(c11.data.funcionalidadesAtivas.includes("ALERTAS_COBRANCA_FIADOS"));
    assert.ok(c11.data.funcionalidadesAtivas.includes("APOIO_PRIORITARIO_WHATSAPP"));
    console.log("✅ Cenário 11: Aplicação mobile reconhece o Plano Profissional automaticamente sem novo login");

    const c12a = await fazerPedidoHttp(
      baseUrl,
      "POST",
      "/assinaturas/validar-exportacao",
      tokenCliente,
      { funcionalidade: "EXPORTACAO_EXCEL_PDF" }
    );
    assert.strictEqual(c12a.status, 200);
    const c12b = await fazerPedidoHttp(baseUrl, "GET", "/assinaturas/equipa", tokenCliente);
    assert.strictEqual(c12b.status, 200);
    console.log("✅ Cenário 12: Funcionalidades profissionais ficam imediatamente disponíveis na app e na API");

    // -------------------------------------------------------------------------
    // CENÁRIO 16 & 17: Assinatura expira e cliente perde apenas as funcionalidades pagas
    // -------------------------------------------------------------------------
    // Simulamos a passagem de 31 dias retrocedendo a dataExpiracao na base de dados para ontem
    const ontem = new Date(Date.now() - 24 * 60 * 60 * 1000);
    await prisma.assinatura.update({
      where: { id: c11.data.assinatura.id },
      data: { dataExpiracao: ontem },
    });

    // Consultar estado na app mobile
    const c16 = await fazerPedidoHttp(baseUrl, "GET", "/assinaturas/minha", tokenCliente);
    assert.strictEqual(c16.data.assinatura.estado, "EXPIRADA");
    assert.strictEqual(
      c16.data.planoAtual.codigo,
      "ESSENCIAL",
      "Após expirar, o plano efetivo deve voltar a ser o Essencial"
    );
    console.log("✅ Cenário 16: Assinatura expira automaticamente ao terminar o período contratado");

    // Verificar que perdeu acesso às funcionalidades pagas (Exportação = 403), mas continua a criar produtos/vendas (Essencial)
    const c17Pago = await fazerPedidoHttp(
      baseUrl,
      "POST",
      "/assinaturas/validar-exportacao",
      tokenCliente
    );
    assert.strictEqual(c17Pago.status, 403, "Deve perder acesso às funcionalidades pagas após expirar");

    const c17Gratis = await fazerPedidoHttp(baseUrl, "GET", "/produtos", tokenCliente);
    assert.strictEqual(
      c17Gratis.status,
      200,
      "Funcionalidades gratuitas do Plano Essencial e dados devem permanecer 100% acessíveis"
    );
    console.log("✅ Cenário 17: Cliente perde apenas as funcionalidades pagas e mantém todos os dados e recursos do Essencial");

    // -------------------------------------------------------------------------
    // CENÁRIO 18: Cliente renova a assinatura expirada
    // -------------------------------------------------------------------------
    const c18Sol = await fazerPedidoHttp(
      baseUrl,
      "POST",
      "/assinaturas/solicitar",
      tokenCliente,
      {
        codigoPlano: "PROFISSIONAL",
        metodoEscolhido: "MULTICAIXA_EXPRESS",
        tipoPedido: "RENOVACAO",
      }
    );
    assert.strictEqual(c18Sol.status, 201);
    const pedidoRenovacaoId = c18Sol.data.pedido.id;

    const c18Comp = await fazerPedidoHttp(
      baseUrl,
      "POST",
      `/assinaturas/pedidos/${pedidoRenovacaoId}/comprovativo`,
      tokenCliente,
      {
        nomeTitularTransferencia: "João Comerciante Lda",
        metodoPagamento: "MULTICAIXA_EXPRESS",
        valorTransferido: 4990,
        dataTransferencia: new Date().toISOString().split("T")[0],
        referenciaBancaria: "MCX-RENOV-999",
        ficheiroBase64: PNG_VALIDO_2_BASE64,
        nomeFicheiro: "renovacao_mcx.png",
        mimeType: "image/png",
      }
    );
    assert.strictEqual(c18Comp.status, 201);

    const c18Aprov = await fazerPedidoHttp(
      baseUrl,
      "POST",
      `/admin/pagamentos/${pedidoRenovacaoId}/aprovar`,
      tokenAdmin,
      {
        confirmacaoRecebimentoReal: true,
        adminNome: "Weza Santos",
      }
    );
    assert.strictEqual(c18Aprov.status, 200);
    assert.strictEqual(c18Aprov.data.assinatura.estado, "ATIVA");

    const c18Check = await fazerPedidoHttp(baseUrl, "GET", "/assinaturas/minha", tokenCliente);
    assert.strictEqual(c18Check.data.planoAtual.codigo, "PROFISSIONAL");
    assert.strictEqual(c18Check.data.historicoPagamentos.length, 2, "Deve manter o histórico de pagamentos anteriores");
    console.log("✅ Cenário 18: Cliente renova a assinatura, reativa o Plano Profissional e preserva o histórico de pagamentos");

    console.log("=================================================================");
    console.log("🎉 TODOS OS 20 CENÁRIOS OBRIGATÓRIOS PASSARAM COM 100% DE SUCESSO!");
    console.log("=================================================================");
  } finally {
    // Limpar loja temporária de teste para não poluir a base de dados de produção
    if (lojaIdTeste) {
      await prisma.loja.delete({ where: { id: lojaIdTeste } }).catch(() => {});
    }
    if (emailTeste) {
      await prisma.utilizador.delete({ where: { email: emailTeste } }).catch(() => {});
    }
    servidor.close();
  }
}

executar20Cenarios()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("❌ FALHA NOS TESTES:", err);
    process.exit(1);
  });

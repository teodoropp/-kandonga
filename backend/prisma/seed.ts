import { PrismaClient, Cargo, EstadoLoja, PlanoLoja } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('--- A Iniciar Povoamento Expandido da Base de Dados ---');

  // 1. Criar Utilizador Administrador e Proprietários
  const senhaHash = await bcrypt.hash('admin123', 10);
  const admin = await prisma.utilizador.upsert({
    where: { email: 'admin@meustock.ao' },
    update: {},
    create: {
      email: 'admin@meustock.ao',
      nome: 'Administrador +Kandonga',
      palavraPasse: senhaHash,
      cargo: Cargo.ADMINISTRADOR,
      telefone: '+244 923 000 001',
    },
  });

  const proprietario1 = await prisma.utilizador.upsert({
    where: { email: 'weza@kandonga.ao' },
    update: {},
    create: {
      email: 'weza@kandonga.ao',
      nome: 'Weza Santos',
      palavraPasse: senhaHash,
      cargo: Cargo.OPERADOR,
      telefone: '+244 912 888 777',
    },
  });

  const proprietario2 = await prisma.utilizador.upsert({
    where: { email: 'manuel.silva@kandonga.ao' },
    update: {},
    create: {
      email: 'manuel.silva@kandonga.ao',
      nome: 'Manuel Silva',
      palavraPasse: senhaHash,
      cargo: Cargo.OPERADOR,
      telefone: '+244 934 111 222',
    },
  });

  const proprietario3 = await prisma.utilizador.upsert({
    where: { email: 'fatima.lopes@kandonga.ao' },
    update: {},
    create: {
      email: 'fatima.lopes@kandonga.ao',
      nome: 'Fátima Lopes',
      palavraPasse: senhaHash,
      cargo: Cargo.OPERADOR,
      telefone: '+244 945 333 444',
    },
  });

  console.log('Utilizadores e Proprietários configurados.');

  // 2. Criar Lojas
  const lojaPrincipal = await prisma.loja.upsert({
    where: { id: 'loja-1' },
    update: {},
    create: {
      id: 'loja-1',
      nomeLoja: 'Meu Stock +Kandonga (Sede Luanda)',
      nif: '5401293847',
      endereco: 'Avenida 4 de Fevereiro, Marginal de Luanda',
      telefone: '+244 923 000 001',
      estado: EstadoLoja.ATIVA,
      plano: PlanoLoja.EMPRESARIAL,
      proprietarioId: proprietario1.id,
    },
  });

  const lojaViana = await prisma.loja.upsert({
    where: { id: 'loja-2' },
    update: {},
    create: {
      id: 'loja-2',
      nomeLoja: 'Mercearia Central de Viana',
      nif: '5418290132',
      endereco: 'Estrada de Catete, Km 14, Viana, Luanda',
      telefone: '+244 934 111 222',
      estado: EstadoLoja.ATIVA,
      plano: PlanoLoja.PRO,
      proprietarioId: proprietario2.id,
    },
  });

  const lojaTalatona = await prisma.loja.upsert({
    where: { id: 'loja-3' },
    update: {},
    create: {
      id: 'loja-3',
      nomeLoja: 'Boutique Gourmet Talatona',
      nif: '5490123841',
      endereco: 'Talatona Park, Rua das Palmeiras, Luanda',
      telefone: '+244 945 333 444',
      estado: EstadoLoja.BLOQUEADA, // Exemplo de loja bloqueada para teste do admin!
      plano: PlanoLoja.GRATIS,
      proprietarioId: proprietario3.id,
    },
  });

  console.log('Lojas criadas (ativas e de teste bloqueadas).');

  // 3. Vincular Produtos à Loja Principal
  const produtos = [
    {
      id: 'prod-1',
      lojaId: lojaPrincipal.id,
      nome: 'Vinho Tinto Reserva',
      categoria: 'Bebidas',
      precoVenda: 2500,
      precoCusto: 2000,
      quantidadeStock: 48,
      limiteMinimoStock: 10,
      unidade: 'garrafa',
    },
    {
      id: 'prod-2',
      lojaId: lojaPrincipal.id,
      nome: 'Champanhe Brut',
      categoria: 'Bebidas',
      precoVenda: 11625,
      precoCusto: 8050,
      quantidadeStock: 14,
      limiteMinimoStock: 5,
      unidade: 'garrafa',
    },
    {
      id: 'prod-3',
      lojaId: lojaPrincipal.id,
      nome: 'Leite Condensado Nestlé',
      categoria: 'Laticínios',
      precoVenda: 1200,
      precoCusto: 900,
      quantidadeStock: 35,
      limiteMinimoStock: 8,
      unidade: 'lata',
    },
    {
      id: 'prod-4',
      lojaId: lojaPrincipal.id,
      nome: 'Molho Inglês 150ml',
      categoria: 'Temperos',
      precoVenda: 1500,
      precoCusto: 1100,
      quantidadeStock: 3,
      limiteMinimoStock: 6,
      unidade: 'frasco',
    },
    {
      id: 'prod-5',
      lojaId: lojaPrincipal.id,
      nome: 'Água Mineral 500ml',
      categoria: 'Bebidas',
      precoVenda: 300,
      precoCusto: 180,
      quantidadeStock: 120,
      limiteMinimoStock: 24,
      unidade: 'garrafa',
    },
  ];

  for (const prod of produtos) {
    await prisma.produto.upsert({
      where: { id: prod.id },
      update: prod,
      create: prod,
    });
  }
  console.log(`${produtos.length} produtos atualizados com vínculo de loja.`);

  // 4. Banners de Publicidade para o Carrossel (com tempo em segundos)
  const banners = [
    {
      id: 'banner-1',
      titulo: 'Frescos de Angola',
      subtitulo: 'Mangas, abacates e limões frescos colhidos no dia sob luz natural.',
      textoBotao: 'Comprar Agora ➔',
      etiquetaBadge: 'Patrocinado',
      imagemUrl: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?q=80&w=800&auto=format&fit=crop',
      ativo: true,
      tempoExibicaoSegundos: 5,
      ordem: 1,
    },
    {
      id: 'banner-2',
      titulo: 'Mercearia Premium',
      subtitulo: 'Seleção exclusiva de grãos, massas e azeites finos na prateleira.',
      textoBotao: 'Saber Mais ➔',
      etiquetaBadge: 'Especiais do Dia',
      imagemUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=800&auto=format&fit=crop',
      ativo: true,
      tempoExibicaoSegundos: 6,
      ordem: 2,
    },
    {
      id: 'banner-3',
      titulo: 'Pagamentos por TPA & Multicaixa',
      subtitulo: 'Aproxime o seu smartphone e pague por Multicaixa Express com segurança.',
      textoBotao: 'Ativar TPA ➔',
      etiquetaBadge: 'Tecnologia',
      imagemUrl: 'https://images.unsplash.com/photo-1556742049-0a67e557224f?q=80&w=800&auto=format&fit=crop',
      ativo: true,
      tempoExibicaoSegundos: 7,
      ordem: 3,
    },
  ];

  for (const b of banners) {
    await prisma.bannerPublicidade.upsert({
      where: { id: b.id },
      update: b,
      create: b,
    });
  }
  console.log(`${banners.length} banners publicitários inseridos.`);

  // 5. Alertas Globais aos Usuários
  const alertas = [
    {
      id: 'alerta-1',
      titulo: 'Manutenção Preventiva de Servidores',
      mensagem: 'A plataforma +Kandonga passará por uma atualização de desempenho no domingo às 02h00. Todas as operações offline continuarão seguras.',
      tipo: 'MANUTENCAO',
      ativo: true,
    },
    {
      id: 'alerta-2',
      titulo: 'Nova Funcionalidade: Gestão de Fiados por QR Code',
      mensagem: 'Agora os seus clientes podem consultar faturas e fiados diretamente pelo smartphone.',
      tipo: 'INFO',
      ativo: true,
    },
  ];

  for (const a of alertas) {
    await prisma.alertaGlobal.upsert({
      where: { id: a.id },
      update: a,
      create: a,
    });
  }
  console.log(`${alertas.length} alertas globais inseridos.`);

  // 6. Registos de Auditoria Iniciais
  await prisma.registoAuditoria.createMany({
    data: [
      {
        acao: 'SISTEMA_INICIADO',
        detalhes: 'Migração do banco de dados e ativação do painel administrativo.',
        adminNome: 'Administrador +Kandonga',
      },
      {
        acao: 'LOJA_BLOQUEADA',
        detalhes: 'Loja "Boutique Gourmet Talatona" bloqueada temporariamente por pendência de faturação.',
        adminNome: 'Administrador +Kandonga',
      },
    ],
  });
  console.log('Registos de auditoria inseridos.');

  console.log('--- Povoamento Concluído com Sucesso! ---');
}

main()
  .catch((e) => {
    console.error('Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

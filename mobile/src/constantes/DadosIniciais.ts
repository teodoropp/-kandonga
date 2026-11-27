import { ItemCarrosselPromocao, Produto, Venda, Fiado, Fornecedor } from '../tipos/Modelos';

export const BANNERS_INICIAIS: ItemCarrosselPromocao[] = [
  {
    id: 'banner-1',
    titulo: 'Frescos de Angola',
    subtitulo: 'Mangas, abacates e limões frescos colhidos no dia sob luz natural.',
    textoBotao: 'Comprar Agora ➔',
    etiquetaBadge: 'Patrocinado',
    imagem: require('../../assets/img_frescos_angola_1784264165300.jpg')
  },
  {
    id: 'banner-2',
    titulo: 'Mercearia Premium',
    subtitulo: 'Seleção exclusiva de grãos, massas e azeites finos na prateleira.',
    textoBotao: 'Saber Mais ➔',
    etiquetaBadge: 'Especiais do Dia',
    imagem: require('../../assets/img_mercearia_premium_1784264176635.jpg')
  },
  {
    id: 'banner-3',
    titulo: 'Pagamentos por TPA',
    subtitulo: 'Aproxime o seu smartphone e pague por Multicaixa Express com segurança.',
    textoBotao: 'Saber Mais ➔',
    etiquetaBadge: 'Tecnologia',
    imagem: require('../../assets/img_pagamentos_tecnologia_1784264187463.jpg')
  }
];

export const FORNECEDORES_INICIAIS: Fornecedor[] = [
  {
    id: 'forn-1',
    nomeEmpresa: 'Agro Kwanza Lda',
    categoriaFornecida: 'Alimentos',
    descricao: 'Cereais, leguminosas e farinhas a granel para retalho.',
    localizacao: 'Estrada de Catete, Km 25, Luanda',
    contacto: '+244 912 100 201',
    horarioFuncionamento: 'Seg–Sáb · 07h00–17h00'
  },
  {
    id: 'forn-2',
    nomeEmpresa: 'Distribuidora Cuca',
    categoriaFornecida: 'Bebidas',
    descricao: 'Distribuidora oficial de bebidas frescas, sumos, águas e cervejas para o seu negócio.',
    localizacao: 'Via Expressa, Km 12, Luanda',
    contacto: '+244 912 333 444',
    horarioFuncionamento: 'Seg–Sáb · 08h00–18h00'
  },
  {
    id: 'forn-3',
    nomeEmpresa: 'AngoAlimentos Lda',
    categoriaFornecida: 'Alimentos',
    descricao: 'Produtos alimentares básicos de alta qualidade para comércio geral.',
    localizacao: 'Bairro Palanca, Luanda',
    contacto: '+244 923 111 222',
    horarioFuncionamento: 'Seg–Sáb · 08h00–16h00'
  },
  {
    id: 'forn-4',
    nomeEmpresa: 'Peixaria do Porto',
    categoriaFornecida: 'Outros',
    descricao: 'Peixe fresco de qualidade e mariscos congelados de várias espécies.',
    localizacao: 'Porto de Pesca, Cacuaco, Luanda',
    contacto: '+244 931 555 666',
    horarioFuncionamento: 'Ter–Sáb · 05h00–14h00'
  },
  {
    id: 'forn-5',
    nomeEmpresa: 'Cervejas & Cia',
    categoriaFornecida: 'Bebidas',
    descricao: 'Cervejas nacionais e importadas, refrigerantes e águas em fardos para revenda.',
    localizacao: 'Viana Park, Armazém 14, Luanda',
    contacto: '+244 924 101 001',
    horarioFuncionamento: 'Seg–Sáb · 08h00–18h00'
  },
  {
    id: 'forn-6',
    nomeEmpresa: 'Distribuidora Gelada',
    categoriaFornecida: 'Bebidas',
    descricao: 'Bebidas geladas, energéticos e sucos naturais com entrega rápida no comércio.',
    localizacao: 'Rua Direita do Gamek, Luanda',
    contacto: '+244 924 101 002',
    horarioFuncionamento: 'Seg–Dom · 07h30–19h00'
  },
  {
    id: 'forn-7',
    nomeEmpresa: 'Vinhedos do Vale',
    categoriaFornecida: 'Bebidas',
    descricao: 'Seleção de vinhos finos, espumantes e licores artesanais para garrafeiras.',
    localizacao: 'Talatona Corporate Center, Bloco C, Luanda',
    contacto: '+244 924 101 003',
    horarioFuncionamento: 'Seg–Sex · 09h00–18h00'
  },
  {
    id: 'forn-8',
    nomeEmpresa: 'Adega Central',
    categoriaFornecida: 'Bebidas',
    descricao: 'Vinhos de mesa, destilados e bebidas espirituosas para restaurantes e minimercados.',
    localizacao: 'Avenida Deolinda Rodrigues, Maianga, Luanda',
    contacto: '+244 924 101 004',
    horarioFuncionamento: 'Seg–Sáb · 08h30–18h30'
  },
  {
    id: 'forn-9',
    nomeEmpresa: 'Bebidas Primavera',
    categoriaFornecida: 'Bebidas',
    descricao: 'Águas minerais com e sem gás, néctares de fruta e chás prontos para consumo.',
    localizacao: 'Morro Bento, Zona Comercial, Luanda',
    contacto: '+244 924 101 005',
    horarioFuncionamento: 'Seg–Sáb · 08h00–17h30'
  },
  {
    id: 'forn-10',
    nomeEmpresa: 'Néctar Distribuição',
    categoriaFornecida: 'Bebidas',
    descricao: 'Sucos concentrados, polpas de fruta tropicais e refrigerantes gaseificados.',
    localizacao: 'Km 9, Cazenga Industrial, Luanda',
    contacto: '+244 924 101 006',
    horarioFuncionamento: 'Seg–Sáb · 07h00–16h30'
  },
  {
    id: 'forn-11',
    nomeEmpresa: 'Armazém Grandão',
    categoriaFornecida: 'Armazéns',
    descricao: 'Armazenamento e atacado de mercadorias secas com grande capacidade logística.',
    localizacao: 'Polo Industrial de Viana, Luanda',
    contacto: '+244 925 202 001',
    horarioFuncionamento: 'Seg–Sex · 07h00–17h00'
  },
  {
    id: 'forn-12',
    nomeEmpresa: 'Depósito Central',
    categoriaFornecida: 'Armazéns',
    descricao: 'Centro de distribuição integrado para pequenas e médias mercearias.',
    localizacao: 'Estrada Principal do Cacuaco, Luanda',
    contacto: '+244 925 202 002',
    horarioFuncionamento: 'Seg–Sáb · 07h30–16h30'
  },
  {
    id: 'forn-13',
    nomeEmpresa: 'Logística & Carga',
    categoriaFornecida: 'Armazéns',
    descricao: 'Serviço de fornecimento e consolidação de cargas pesadas e fardos comerciais.',
    localizacao: 'Porto Seco de Viana, Luanda',
    contacto: '+244 925 202 003',
    horarioFuncionamento: 'Seg–Sáb · 06h00–18h00'
  },
  {
    id: 'forn-14',
    nomeEmpresa: 'Armazém do Povo',
    categoriaFornecida: 'Armazéns',
    descricao: 'Preços imbatíveis em bens essenciais para cantinas, bancadas e revendedores.',
    localizacao: 'Mercado do Trinta, Viana, Luanda',
    contacto: '+244 925 202 004',
    horarioFuncionamento: 'Seg–Dom · 06h30–17h30'
  },
  {
    id: 'forn-15',
    nomeEmpresa: 'Estocagem Segura',
    categoriaFornecida: 'Armazéns',
    descricao: 'Instalações climatizadas e controle rigoroso de estoque para distribuição.',
    localizacao: 'Via Expressa Cabolombo, Luanda',
    contacto: '+244 925 202 005',
    horarioFuncionamento: 'Seg–Sex · 08h00–17h00'
  },
  {
    id: 'forn-16',
    nomeEmpresa: 'Distribuidora Mega',
    categoriaFornecida: 'Armazéns',
    descricao: 'Fornecimento em larga escala de produtos nacionais e importados de alto giro.',
    localizacao: 'Zona Económica Especial (ZEE), Luanda',
    contacto: '+244 925 202 006',
    horarioFuncionamento: 'Seg–Sáb · 07h00–18h00'
  },
  {
    id: 'forn-17',
    nomeEmpresa: 'Atacado Hortifrúti',
    categoriaFornecida: 'Alimentos',
    descricao: 'Legumes, hortaliças e frutas frescas entregues diariamente das fazendas locais.',
    localizacao: 'Mercado do Kwanza, Luanda',
    contacto: '+244 926 303 001',
    horarioFuncionamento: 'Seg–Sáb · 05h30–15h00'
  },
  {
    id: 'forn-18',
    nomeEmpresa: 'Frescos & Cia',
    categoriaFornecida: 'Alimentos',
    descricao: 'Produtos frescos selecionados, verduras higienizadas e raízes de primeira.',
    localizacao: 'Estrada da Samba, Luanda',
    contacto: '+244 926 303 002',
    horarioFuncionamento: 'Seg–Sáb · 06h00–16h00'
  },
  {
    id: 'forn-19',
    nomeEmpresa: 'Grãos do Campo',
    categoriaFornecida: 'Alimentos',
    descricao: 'Arroz agulha, feijão manteiga, milho e farinhas empacotadas de alta qualidade.',
    localizacao: 'Bairro Rocha Pinto, Luanda',
    contacto: '+244 926 303 003',
    horarioFuncionamento: 'Seg–Sáb · 07h30–17h00'
  },
  {
    id: 'forn-20',
    nomeEmpresa: 'Lacticínios Alvorada',
    categoriaFornecida: 'Alimentos',
    descricao: 'Leite integral, iogurtes, queijos frescos, manteigas e derivados lácteos.',
    localizacao: 'Quanza Sul Direct / Talatona, Luanda',
    contacto: '+244 926 303 004',
    horarioFuncionamento: 'Seg–Sáb · 07h00–16h00'
  },
  {
    id: 'forn-21',
    nomeEmpresa: 'Carnes & Cortes',
    categoriaFornecida: 'Alimentos',
    descricao: 'Cortes bovinos, suínos e aves congeladas com certificação de qualidade sanitária.',
    localizacao: 'Zona Frigorífica de Belas, Luanda',
    contacto: '+244 926 303 005',
    horarioFuncionamento: 'Seg–Sáb · 06h00–15h30'
  },
  {
    id: 'forn-22',
    nomeEmpresa: 'Panificadora Distribuição',
    categoriaFornecida: 'Alimentos',
    descricao: 'Pães embalados, farinha de trigo, leveduras e suprimentos para padaria.',
    localizacao: 'Rangel, Rua Direita, Luanda',
    contacto: '+244 926 303 006',
    horarioFuncionamento: 'Seg–Dom · 05h00–14h00'
  },
  {
    id: 'forn-23',
    nomeEmpresa: 'Super Atacado Bairro',
    categoriaFornecida: 'Supermercados',
    descricao: 'Linha completa de supermercado no atacado com faturamento rápido e descontos.',
    localizacao: 'Avenida Comandante Valódia, Luanda',
    contacto: '+244 927 404 001',
    horarioFuncionamento: 'Seg–Dom · 08h00–20h00'
  },
  {
    id: 'forn-24',
    nomeEmpresa: 'Hiper Distribuição',
    categoriaFornecida: 'Supermercados',
    descricao: 'Mix amplo de mercearia, higiene pessoal, limpeza e perfumaria de grande marca.',
    localizacao: 'Camama, Rotunda do Talatona, Luanda',
    contacto: '+244 927 404 002',
    horarioFuncionamento: 'Seg–Dom · 08h00–21h00'
  },
  {
    id: 'forn-25',
    nomeEmpresa: 'Rede Econômica',
    categoriaFornecida: 'Supermercados',
    descricao: 'Preços econômicos no atacarejo com atendimento especializado a pequenos lojistas.',
    localizacao: 'Palanca, Estrada do Aeroporto, Luanda',
    contacto: '+244 927 404 003',
    horarioFuncionamento: 'Seg–Sáb · 08h00–19h00'
  },
  {
    id: 'forn-26',
    nomeEmpresa: 'Supermercado União',
    categoriaFornecida: 'Supermercados',
    descricao: 'Parceria atacadista para revenda de produtos de despensa familiar e mercearia.',
    localizacao: 'Morro Bento II, Luanda',
    contacto: '+244 927 404 004',
    horarioFuncionamento: 'Seg–Sáb · 08h00–19h30'
  },
  {
    id: 'forn-27',
    nomeEmpresa: 'Express Mercados',
    categoriaFornecida: 'Supermercados',
    descricao: 'Reposição ágil de mercadorias para lojas de proximidade e mercearias modernas.',
    localizacao: 'Maculusso, Ingombota, Luanda',
    contacto: '+244 927 404 005',
    horarioFuncionamento: 'Seg–Sáb · 07h30–18h30'
  },
  {
    id: 'forn-28',
    nomeEmpresa: 'TodoDia Distribuição',
    categoriaFornecida: 'Supermercados',
    descricao: 'Suprimento diário garantido com frota própria para entrega de compras atacadistas.',
    localizacao: 'Nova Vida, Bloco 4, Luanda',
    contacto: '+244 927 404 006',
    horarioFuncionamento: 'Seg–Dom · 08h00–19h00'
  },
  {
    id: 'forn-29',
    nomeEmpresa: 'Conveniência 24h',
    categoriaFornecida: 'Lojas de Conveniência',
    descricao: 'Snacks, chocolates, bebidas energéticas, tabacos e artigos de compra por impulso.',
    localizacao: 'Posto Sonangol Mutamba, Luanda',
    contacto: '+244 928 505 001',
    horarioFuncionamento: 'Aberto 24 Horas'
  },
  {
    id: 'forn-30',
    nomeEmpresa: 'Stop & Go Distribuidora',
    categoriaFornecida: 'Lojas de Conveniência',
    descricao: 'Produtos rápidos, sanduíches prontos, biscoitos e cafés para lojas de conveniência.',
    localizacao: 'Autoestrada Luanda-Viana, Km 10',
    contacto: '+244 928 505 002',
    horarioFuncionamento: 'Seg–Dom · 06h00–22h00'
  },
  {
    id: 'forn-31',
    nomeEmpresa: 'Express Point',
    categoriaFornecida: 'Lojas de Conveniência',
    descricao: 'Distribuição ágil de guloseimas, chicletes, pilhas, recargas e suprimentos de balcão.',
    localizacao: 'Kinaxixi Mall, Piso Térreo, Luanda',
    contacto: '+244 928 505 003',
    horarioFuncionamento: 'Seg–Sáb · 07h00–21h00'
  },
  {
    id: 'forn-32',
    nomeEmpresa: 'Rota Certa Conveniência',
    categoriaFornecida: 'Lojas de Conveniência',
    descricao: 'Especialista em atendimento de lojas de postos de combustível e pontos rodoviários.',
    localizacao: 'Benfica, Entrada do Patriota, Luanda',
    contacto: '+244 928 505 004',
    horarioFuncionamento: 'Seg–Dom · 06h00–23h00'
  },
  {
    id: 'forn-33',
    nomeEmpresa: 'Mini Market Supplies',
    categoriaFornecida: 'Lojas de Conveniência',
    descricao: 'Pacotes fracionados de conveniência e utilidades de caixa para pequenos negócios.',
    localizacao: 'Miramar, Avenida Lenine, Luanda',
    contacto: '+244 928 505 005',
    horarioFuncionamento: 'Seg–Sáb · 08h00–20h00'
  },
  {
    id: 'forn-34',
    nomeEmpresa: 'Ponto Certo Atacado',
    categoriaFornecida: 'Lojas de Conveniência',
    descricao: 'Artigos rápidos de conveniência, cafés em cápsula, aperitivos e doces importados.',
    localizacao: 'Ilha do Cabo, Avenida Murtala Mohamed, Luanda',
    contacto: '+244 928 505 006',
    horarioFuncionamento: 'Seg–Dom · 08h00–22h00'
  }
];


export const PRODUTOS_INICIAIS: Produto[] = [
  {
    id: 'prod-1',
    nome: 'Vinho Tinto Reserva',
    categoria: 'Bebidas',
    precoVenda: 2500,
    precoCusto: 2000,
    quantidadeStock: 48,
    limiteMinimoStock: 10,
    unidade: 'garrafa'
  },
  {
    id: 'prod-2',
    nome: 'Champanhe Brut',
    categoria: 'Bebidas',
    precoVenda: 11625,
    precoCusto: 8050,
    quantidadeStock: 14,
    limiteMinimoStock: 5,
    unidade: 'garrafa'
  },
  {
    id: 'prod-3',
    nome: 'Leite Condensado Nestlé',
    categoria: 'Laticínios',
    precoVenda: 1200,
    precoCusto: 900,
    quantidadeStock: 35,
    limiteMinimoStock: 8,
    unidade: 'lata'
  },
  {
    id: 'prod-4',
    nome: 'Molho Inglês 150ml',
    categoria: 'Temperos',
    precoVenda: 1500,
    precoCusto: 1100,
    quantidadeStock: 3, // Crítico!
    limiteMinimoStock: 6,
    unidade: 'frasco'
  },
  {
    id: 'prod-5',
    nome: 'Água Mineral 500ml',
    categoria: 'Bebidas',
    precoVenda: 300,
    precoCusto: 180,
    quantidadeStock: 120,
    limiteMinimoStock: 24,
    unidade: 'garrafa'
  }
];

const hojeTimestamp = Date.now();
const umDiaEmMs = 86400000;

export const VENDAS_INICIAIS: Venda[] = [
  {
    id: 'venda-1',
    numeroFatura: 'FAC-2026-001',
    dataHora: hojeTimestamp - 1000 * 60 * 30, // Há 30 minutos
    nomeCliente: 'Consumidor Geral',
    metodoPagamento: 'DINHEIRO',
    valorTotal: 12500,
    lucroTotal: 2500,
    itens: [
      { id: 'i1', produtoId: 'prod-1', nomeProduto: 'Vinho Tinto Reserva', quantidade: 5, precoUnitario: 2500, subtotal: 12500, lucroItem: 2500 }
    ]
  },
  {
    id: 'venda-2',
    numeroFatura: 'FAC-2026-002',
    dataHora: hojeTimestamp - 1000 * 60 * 120, // Há 2 horas
    nomeCliente: 'Consumidor Geral',
    metodoPagamento: 'MULTICAIXA',
    valorTotal: 35750,
    lucroTotal: 7150,
    itens: [
      { id: 'i2', produtoId: 'prod-2', nomeProduto: 'Champanhe Brut', quantidade: 2, precoUnitario: 11625, subtotal: 23250, lucroItem: 4500 },
      { id: 'i3', produtoId: 'prod-1', nomeProduto: 'Vinho Tinto Reserva', quantidade: 5, precoUnitario: 2500, subtotal: 12500, lucroItem: 2650 }
    ]
  },
  {
    id: 'venda-3',
    numeroFatura: 'FAC-2026-003',
    dataHora: hojeTimestamp - umDiaEmMs, // Ontem
    nomeCliente: 'Manuel Gaspar',
    metodoPagamento: 'MULTICAIXA',
    valorTotal: 4200,
    lucroTotal: 800,
    itens: [
      { id: 'i4', produtoId: 'prod-4', nomeProduto: 'Molho Inglês 150ml', quantidade: 2, precoUnitario: 1500, subtotal: 3000, lucroItem: 600 },
      { id: 'i5', produtoId: 'prod-5', nomeProduto: 'Água Mineral 500ml', quantidade: 4, precoUnitario: 300, subtotal: 1200, lucroItem: 200 }
    ]
  }
];

export const FIADOS_INICIAIS: Fiado[] = [
  {
    id: 'fiado-1',
    nomeCliente: 'João Pereira',
    telefoneCliente: '+244 923 111 222',
    valorOriginal: 18500,
    valorLiquidado: 0,
    valorPendente: 18500,
    dataEmissao: hojeTimestamp - umDiaEmMs * 15,
    dataVencimento: '2026-09-05', // Já ultrapassada
    estaLiquidado: false,
    observacoes: 'Prometeu pagar no fim do mês'
  },
  {
    id: 'fiado-2',
    nomeCliente: 'Maria Antónia',
    telefoneCliente: '+244 934 333 444',
    valorOriginal: 12000,
    valorLiquidado: 4000,
    valorPendente: 8000,
    dataEmissao: hojeTimestamp - umDiaEmMs * 20,
    dataVencimento: '2026-09-08', // Já ultrapassada
    estaLiquidado: false
  },
  {
    id: 'fiado-3',
    nomeCliente: 'Carlos Alberto',
    telefoneCliente: '+244 945 555 666',
    valorOriginal: 25000,
    valorLiquidado: 10000,
    valorPendente: 15000,
    dataEmissao: hojeTimestamp - umDiaEmMs * 12,
    dataVencimento: '2026-09-09', // Já ultrapassada
    estaLiquidado: false
  }
];

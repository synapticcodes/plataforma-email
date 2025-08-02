/**
 * Utilitários para manipulação de datas e geração de dados do dashboard
 */

/**
 * Gera array de datas para um período específico
 * @param {number} days - Número de dias
 * @returns {Array} Array de objetos com datas
 */
export const generateDateRange = (days) => {
  const dates = [];
  const today = new Date();
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    dates.push({
      date: date.toISOString().split('T')[0],
      dateObj: date,
      dayName: date.toLocaleDateString('pt-BR', { weekday: 'short' }),
      dayMonth: date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
    });
  }
  
  return dates;
};

/**
 * Formata data para exibição
 * @param {string|Date} date - Data a ser formatada
 * @returns {string} Data formatada
 */
export const formatDisplayDate = (date) => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return dateObj.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
};

/**
 * Gera dados de métricas realistas baseados na data
 * @param {Array} dateRange - Array de datas
 * @returns {Array} Dados de métricas por período
 */
export const generatePeriodMetrics = (dateRange) => {
  return dateRange.map((dateInfo, index) => {
    // Simular variações realistas baseadas no dia da semana e tendências
    const dayOfWeek = dateInfo.dateObj.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const isMonday = dayOfWeek === 1;
    
    // Base rates com variações
    let baseDeliveryRate = 94 + Math.random() * 4; // 94-98%
    let baseOpenRate = 22 + Math.random() * 8; // 22-30%
    let baseClickRate = 2.5 + Math.random() * 3; // 2.5-5.5%
    let baseConversionRate = 0.8 + Math.random() * 1.5; // 0.8-2.3%
    
    // Ajustes por dia da semana
    if (isWeekend) {
      baseOpenRate *= 0.85; // Menos aberturas no fim de semana
      baseClickRate *= 0.9;
    }
    if (isMonday) {
      baseOpenRate *= 1.15; // Mais aberturas na segunda
      baseClickRate *= 1.1;
    }
    
    // Tendência temporal (melhora ao longo do tempo)
    const trend = (dateRange.length - index) / dateRange.length * 2; // 0-2%
    baseOpenRate += trend;
    baseClickRate += trend * 0.5;
    baseConversionRate += trend * 0.3;
    
    return {
      data: dateInfo.date,
      taxa_entrega: Math.min(100, Math.max(85, baseDeliveryRate)).toFixed(1),
      taxa_abertura: Math.max(15, baseOpenRate).toFixed(1),
      taxa_cliques: Math.max(1, baseClickRate).toFixed(1),
      taxa_conversao: Math.max(0.5, baseConversionRate).toFixed(1),
      emails_enviados: Math.floor(800 + Math.random() * 1500), // 800-2300 emails
      campanhas_enviadas: Math.floor(1 + Math.random() * 4) // 1-4 campanhas
    };
  });
};

/**
 * Gera dados de crescimento da lista baseados na data
 * @param {Array} dateRange - Array de datas
 * @returns {Array} Dados de crescimento
 */
export const generateListGrowthData = (dateRange) => {
  let totalContacts = 1000; // Base inicial
  
  return dateRange.map((dateInfo, index) => {
    const dayOfWeek = dateInfo.dateObj.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    
    // Novos inscritos (mais ativos durante a semana)
    let novosInscritos = isWeekend ? 
      Math.floor(2 + Math.random() * 8) : // 2-10 no fim de semana
      Math.floor(8 + Math.random() * 25); // 8-33 durante a semana
    
    // Cancelamentos (geralmente menores)
    let cancelamentos = Math.floor(Math.random() * 5); // 0-4 cancelamentos
    
    // Evitar cancelamentos maiores que inscritos
    if (cancelamentos > novosInscritos) {
      cancelamentos = Math.max(0, novosInscritos - 1);
    }
    
    const crescimentoLiquido = novosInscritos - cancelamentos;
    totalContacts += crescimentoLiquido;
    
    return {
      data: dateInfo.date,
      novos_inscritos: novosInscritos,
      cancelamentos: cancelamentos,
      crescimento_liquido: crescimentoLiquido,
      total_contatos: totalContacts,
      taxa_crescimento_percentual: index > 0 ? 
        (((totalContacts - (totalContacts - crescimentoLiquido)) / (totalContacts - crescimentoLiquido)) * 100).toFixed(2)
        : "0.00"
    };
  });
};

/**
 * Calcula métricas globais baseadas nos dados do período
 * @param {Array} periodData - Dados do período
 * @param {Array} listGrowthData - Dados de crescimento
 * @returns {Object} Métricas globais
 */
export const calculateGlobalMetrics = (periodData, listGrowthData) => {
  if (!periodData || periodData.length === 0) {
    return {
      emails_enviados: 0,
      emails_entregues: 0,
      emails_abertos: 0,
      emails_clicados: 0,
      emails_rejeitados: 0,
      emails_spam: 0,
      emails_cancelados: 0,
      conversoes_total: 0,
      tempo_engajamento_medio: 0,
      taxa_entrega: 0,
      taxa_abertura: 0,
      taxa_cliques: 0,
      taxa_conversao: 0,
      taxa_rejeicao: 0,
      taxa_cancelamento: 0,
      taxa_spam: 0
    };
  }
  
  // Somar totais do período
  const totalEmailsEnviados = periodData.reduce((sum, day) => sum + day.emails_enviados, 0);
  const totalCampanhas = periodData.reduce((sum, day) => sum + day.campanhas_enviadas, 0);
  
  // Calcular médias ponderadas
  const avgTaxaEntrega = periodData.reduce((sum, day, index) => 
    sum + (parseFloat(day.taxa_entrega) * day.emails_enviados), 0) / totalEmailsEnviados;
  
  const avgTaxaAbertura = periodData.reduce((sum, day) => 
    sum + (parseFloat(day.taxa_abertura) * day.emails_enviados), 0) / totalEmailsEnviados;
    
  const avgTaxaCliques = periodData.reduce((sum, day) => 
    sum + (parseFloat(day.taxa_cliques) * day.emails_enviados), 0) / totalEmailsEnviados;
    
  const avgTaxaConversao = periodData.reduce((sum, day) => 
    sum + (parseFloat(day.taxa_conversao) * day.emails_enviados), 0) / totalEmailsEnviados;
  
  // Calcular totais derivados
  const emailsEntregues = Math.floor(totalEmailsEnviados * (avgTaxaEntrega / 100));
  const emailsAbertos = Math.floor(emailsEntregues * (avgTaxaAbertura / 100));
  const emailsClicados = Math.floor(emailsEntregues * (avgTaxaCliques / 100));
  const conversoes = Math.floor(emailsEntregues * (avgTaxaConversao / 100));
  const emailsRejeitados = totalEmailsEnviados - emailsEntregues;
  
  // Outros valores estimados
  const emailsSpam = Math.floor(emailsEntregues * 0.001); // 0.1% spam rate
  const emailsCancelados = listGrowthData ? 
    listGrowthData.reduce((sum, day) => sum + day.cancelamentos, 0) : 
    Math.floor(emailsEntregues * 0.008); // 0.8% unsubscribe rate
  
  return {
    emails_enviados: totalEmailsEnviados,
    emails_entregues: emailsEntregues,
    emails_abertos: emailsAbertos,
    emails_clicados: emailsClicados,
    emails_rejeitados: emailsRejeitados,
    emails_spam: emailsSpam,
    emails_cancelados: emailsCancelados,
    conversoes_total: conversoes,
    tempo_engajamento_medio: Math.round(45 + Math.random() * 60), // 45-105 segundos
    taxa_entrega: Math.max(0, avgTaxaEntrega),
    taxa_abertura: Math.max(0, avgTaxaAbertura),
    taxa_cliques: Math.max(0, avgTaxaCliques),
    taxa_conversao: Math.max(0, avgTaxaConversao),
    taxa_rejeicao: Math.max(0, (emailsRejeitados / totalEmailsEnviados) * 100),
    taxa_cancelamento: Math.max(0, (emailsCancelados / emailsEntregues) * 100),
    taxa_spam: Math.max(0, (emailsSpam / emailsEntregues) * 100)
  };
};

/**
 * Gera campanhas top baseadas no período
 * @param {number} days - Número de dias
 * @param {number} limit - Limite de campanhas
 * @returns {Array} Top campanhas
 */
export const generateTopCampaigns = (days, limit = 10) => {
  const campaignTemplates = [
    { nome: 'Newsletter Semanal', segmento: 'Geral' },
    { nome: 'Promoção Black Friday', segmento: 'VIP' },
    { nome: 'Lançamento de Produto', segmento: 'Compradores' },
    { nome: 'Recuperação de Carrinho', segmento: 'Abandono' },
    { nome: 'Boas-vindas', segmento: 'Novos' },
    { nome: 'Aniversário da Empresa', segmento: 'Geral' },
    { nome: 'Cyber Monday', segmento: 'VIP' },
    { nome: 'Liquidação de Estoque', segmento: 'Compradores' },
    { nome: 'Pesquisa de Satisfação', segmento: 'Ativos' },
    { nome: 'Webinar Gratuito', segmento: 'Leads' }
  ];
  
  const campaigns = [];
  const dateRange = generateDateRange(days);
  
  for (let i = 0; i < Math.min(limit, campaignTemplates.length); i++) {
    const template = campaignTemplates[i];
    const randomDate = dateRange[Math.floor(Math.random() * dateRange.length)];
    
    // Gerar métricas realistas
    const emailsEnviados = Math.floor(500 + Math.random() * 4500); // 500-5000
    const taxaEntrega = 92 + Math.random() * 6; // 92-98%
    const taxaAbertura = 18 + Math.random() * 20; // 18-38%
    const taxaCliques = 2 + Math.random() * 6; // 2-8%
    const taxaConversao = 0.5 + Math.random() * 3; // 0.5-3.5%
    
    // Score de performance (média das taxas)
    const scorePerformance = (taxaAbertura + taxaCliques + taxaConversao) / 3;
    
    campaigns.push({
      id: `campaign-${i + 1}`,
      nome: template.nome,
      status: 'concluida',
      segmento: template.segmento,
      emails_enviados: emailsEnviados,
      taxa_entrega: taxaEntrega,
      taxa_abertura: taxaAbertura,
      taxa_cliques: taxaCliques,
      taxa_conversao: taxaConversao,
      score_performance: scorePerformance,
      created_at: randomDate.dateObj.toISOString()
    });
  }
  
  // Ordenar por score de performance
  return campaigns.sort((a, b) => b.score_performance - a.score_performance);
};

/**
 * Calcula métricas do período anterior para comparação
 * @param {Object} currentMetrics - Métricas atuais
 * @param {number} variationPercent - Percentual de variação (-20 a +20)
 * @returns {Object} Métricas do período anterior
 */
export const calculatePreviousPeriodMetrics = (currentMetrics, variationPercent = null) => {
  const variation = variationPercent || (-20 + Math.random() * 40); // -20% a +20%
  const factor = 1 - (variation / 100);
  
  return {
    emails_enviados: Math.floor(currentMetrics.emails_enviados * factor),
    taxa_entrega: Math.max(80, currentMetrics.taxa_entrega * factor),
    taxa_abertura: Math.max(10, currentMetrics.taxa_abertura * factor),
    taxa_cliques: Math.max(1, currentMetrics.taxa_cliques * factor),
    taxa_conversao: Math.max(0.5, currentMetrics.taxa_conversao * factor),
    taxa_rejeicao: Math.min(15, currentMetrics.taxa_rejeicao * (2 - factor)), // Inverso
    taxa_cancelamento: Math.min(5, currentMetrics.taxa_cancelamento * (2 - factor)), // Inverso
    tempo_engajamento_medio: Math.max(30, currentMetrics.tempo_engajamento_medio * factor)
  };
};
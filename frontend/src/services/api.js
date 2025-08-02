import axios from 'axios';

// Configuração base do axios
const api = axios.create({
  timeout: 30000, // 30 segundos
  headers: {
    'Content-Type': 'application/json',
  }
});

// Interceptor para requests - adicionar logs em desenvolvimento
api.interceptors.request.use(
  (config) => {
    if (process.env.NODE_ENV === 'development') {
      console.log('🚀 API Request:', {
        method: config.method,
        url: config.url,
        data: config.data
      });
    }
    return config;
  },
  (error) => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

// Interceptor para responses - tratar erros globalmente
api.interceptors.response.use(
  (response) => {
    if (process.env.NODE_ENV === 'development') {
      console.log('✅ API Response:', {
        status: response.status,
        data: response.data
      });
    }
    return response;
  },
  (error) => {
    console.error('❌ Response Error:', {
      status: error.response?.status,
      message: error.response?.data?.error || error.message,
      url: error.config?.url
    });
    return Promise.reject(error);
  }
);

// Função para determinar a URL base da API
const getApiBaseUrl = () => {
  // Em desenvolvimento, usar proxy do Vite (/api)
  if (process.env.NODE_ENV === 'development') {
    return '/api';
  }
  
  // Em produção, usar URL do Netlify Functions
  return '/.netlify/functions';
};

/**
 * Envia email via API do backend
 * @param {Object} emailData - Dados do email
 * @param {string} emailData.subject - Assunto do email
 * @param {string} emailData.message - Conteúdo do email
 * @returns {Promise<Object>} Resposta da API
 */
export const sendEmail = async (emailData) => {
  try {
    // Validação client-side
    if (!emailData.subject || !emailData.message) {
      throw new Error('Assunto e mensagem são obrigatórios');
    }
    
    if (emailData.subject.length > 100) {
      throw new Error('Assunto deve ter no máximo 100 caracteres');
    }
    
    if (emailData.message.length > 5000) {
      throw new Error('Mensagem deve ter no máximo 5000 caracteres');
    }

    const response = await api.post(`${getApiBaseUrl()}/send-email`, {
      subject: emailData.subject.trim(),
      message: emailData.message.trim()
    });

    return response.data;
  } catch (error) {
    // Tratar diferentes tipos de erro
    if (error.response) {
      // Erro da API (4xx, 5xx)
      const apiError = error.response.data?.error || 'Erro desconhecido da API';
      throw new Error(apiError);
    } else if (error.request) {
      // Erro de rede
      throw new Error('Erro de conexão. Verifique sua internet e tente novamente.');
    } else {
      // Erro de validação ou outro
      throw new Error(error.message || 'Erro inesperado');
    }
  }
};

/**
 * Verifica o status da API (health check)
 * @returns {Promise<Object>} Status da API
 */
export const checkApiHealth = async () => {
  try {
    const response = await api.get(`${getApiBaseUrl()}/`);
    return response.data;
  } catch (error) {
    console.error('Health check failed:', error);
    throw new Error('API indisponível');
  }
};

/**
 * Subscreve um email ao tópico SNS (funcionalidade futura)
 * @param {string} email - Email para subscrever
 * @returns {Promise<Object>} Resposta da API
 */
export const subscribeEmail = async (email) => {
  try {
    if (!email || !email.includes('@')) {
      throw new Error('Email inválido');
    }

    const response = await api.post(`${getApiBaseUrl()}/subscribe`, {
      email: email.trim().toLowerCase()
    });

    return response.data;
  } catch (error) {
    if (error.response) {
      const apiError = error.response.data?.error || 'Erro ao processar subscrição';
      throw new Error(apiError);
    } else if (error.request) {
      throw new Error('Erro de conexão. Tente novamente.');
    } else {
      throw new Error(error.message || 'Erro inesperado');
    }
  }
};

/**
 * Utilitário para formatar erros de API para exibição
 * @param {Error} error - Erro capturado
 * @returns {string} Mensagem formatada para o usuário
 */
export const formatApiError = (error) => {
  if (typeof error === 'string') {
    return error;
  }
  
  return error.message || 'Ocorreu um erro inesperado';
};

/**
 * Configurações da API
 */
export const apiConfig = {
  timeout: 30000,
  maxRetries: 3,
  retryDelay: 1000
};

// ============================================
// FUNÇÕES PARA GERENCIAMENTO DE CONTATOS
// ============================================

/**
 * Adiciona um novo contato à lista
 * @param {Object} contactData - Dados do contato
 * @param {string} contactData.email - Email do contato
 * @param {string} contactData.nome - Nome do contato
 * @param {string} contactData.segmento - Segmento do contato
 * @returns {Promise<Object>} Resposta da API
 */
export const addContact = async (contactData) => {
  try {
    if (!contactData.email) {
      throw new Error('Email é obrigatório');
    }

    const response = await api.post(`${getApiBaseUrl()}/add-contact`, {
      email: contactData.email.trim().toLowerCase(),
      nome: contactData.nome?.trim() || '',
      segmento: contactData.segmento?.trim() || 'geral'
    });

    return response.data;
  } catch (error) {
    if (error.response) {
      const apiError = error.response.data?.error || 'Erro ao adicionar contato';
      throw new Error(apiError);
    } else if (error.request) {
      throw new Error('Erro de conexão. Verifique sua internet.');
    } else {
      throw new Error(error.message || 'Erro inesperado');
    }
  }
};

/**
 * Lista todos os contatos
 * @returns {Promise<Object>} Lista de contatos
 */
export const getContacts = async () => {
  try {
    const response = await api.get(`${getApiBaseUrl()}/contacts`);
    return response.data;
  } catch (error) {
    if (error.response) {
      const apiError = error.response.data?.error || 'Erro ao buscar contatos';
      throw new Error(apiError);
    } else {
      throw new Error('Erro de conexão');
    }
  }
};

// ============================================
// FUNÇÕES PARA GERENCIAMENTO DE TEMPLATES
// ============================================

/**
 * Cria um novo template de email
 * @param {Object} templateData - Dados do template
 * @param {string} templateData.nome - Nome do template
 * @param {string} templateData.html_content - Conteúdo HTML do template
 * @returns {Promise<Object>} Template criado
 */
export const createTemplate = async (templateData) => {
  try {
    if (!templateData.nome || !templateData.html_content) {
      throw new Error('Nome e conteúdo HTML são obrigatórios');
    }

    const response = await api.post(`${getApiBaseUrl()}/create-template`, {
      nome: templateData.nome.trim(),
      html_content: templateData.html_content.trim()
    });

    return response.data;
  } catch (error) {
    if (error.response) {
      const apiError = error.response.data?.error || 'Erro ao criar template';
      throw new Error(apiError);
    } else {
      throw new Error('Erro de conexão');
    }
  }
};

/**
 * Lista todos os templates
 * @returns {Promise<Object>} Lista de templates
 */
export const getTemplates = async () => {
  try {
    const response = await api.get(`${getApiBaseUrl()}/templates`);
    return response.data;
  } catch (error) {
    if (error.response) {
      const apiError = error.response.data?.error || 'Erro ao buscar templates';
      throw new Error(apiError);
    } else {
      throw new Error('Erro de conexão');
    }
  }
};

/**
 * Busca um template específico por ID
 * @param {string} templateId - ID do template
 * @returns {Promise<Object>} Template encontrado
 */
export const getTemplate = async (templateId) => {
  try {
    if (!templateId) {
      throw new Error('ID do template é obrigatório');
    }

    const response = await api.get(`${getApiBaseUrl()}/templates/${templateId}`);
    return response.data;
  } catch (error) {
    if (error.response) {
      const apiError = error.response.data?.error || 'Erro ao buscar template';
      throw new Error(apiError);
    } else {
      throw new Error('Erro de conexão');
    }
  }
};

// ============================================
// FUNÇÕES PARA GERENCIAMENTO DE CAMPANHAS
// ============================================

/**
 * Cria uma nova campanha de email
 * @param {Object} campaignData - Dados da campanha
 * @param {string} campaignData.nome - Nome da campanha
 * @param {string} campaignData.template_id - ID do template
 * @param {string} campaignData.segmento - Segmento alvo
 * @param {string} campaignData.scheduled_at - Data de agendamento (opcional)
 * @returns {Promise<Object>} Campanha criada
 */
export const createCampaign = async (campaignData) => {
  try {
    if (!campaignData.nome || !campaignData.template_id || !campaignData.segmento) {
      throw new Error('Nome, template e segmento são obrigatórios');
    }

    const response = await api.post(`${getApiBaseUrl()}/create-campaign`, {
      nome: campaignData.nome.trim(),
      template_id: campaignData.template_id,
      segmento: campaignData.segmento.trim(),
      scheduled_at: campaignData.scheduled_at || null
    });

    return response.data;
  } catch (error) {
    if (error.response) {
      const apiError = error.response.data?.error || 'Erro ao criar campanha';
      throw new Error(apiError);
    } else {
      throw new Error('Erro de conexão');
    }
  }
};

/**
 * Lista todas as campanhas
 * @returns {Promise<Object>} Lista de campanhas
 */
export const getCampaigns = async () => {
  try {
    const response = await api.get(`${getApiBaseUrl()}/campaigns`);
    return response.data;
  } catch (error) {
    if (error.response) {
      const apiError = error.response.data?.error || 'Erro ao buscar campanhas';
      throw new Error(apiError);
    } else {
      throw new Error('Erro de conexão');
    }
  }
};

/**
 * Envia uma campanha para todos os contatos do segmento
 * @param {string} campaignId - ID da campanha
 * @returns {Promise<Object>} Resultado do envio
 */
export const sendCampaign = async (campaignId) => {
  try {
    if (!campaignId) {
      throw new Error('ID da campanha é obrigatório');
    }

    const response = await api.post(`${getApiBaseUrl()}/send-campaign`, {
      campaign_id: campaignId
    });

    return response.data;
  } catch (error) {
    if (error.response) {
      const apiError = error.response.data?.error || 'Erro ao enviar campanha';
      throw new Error(apiError);
    } else {
      throw new Error('Erro de conexão');
    }
  }
};

// ============================================
// UTILITÁRIOS
// ============================================

/**
 * Obtém lista de segmentos únicos dos contatos
 * @returns {Promise<Array>} Lista de segmentos
 */
export const getSegments = async () => {
  try {
    const contactsResponse = await getContacts();
    const contacts = contactsResponse.data || [];
    
    // Extrair segmentos únicos
    const segments = [...new Set(contacts.map(contact => contact.segmento).filter(Boolean))];
    return segments.sort();
  } catch (error) {
    console.error('Erro ao buscar segmentos:', error);
    return ['geral', 'newsletter', 'vip']; // Fallback
  }
};

/**
 * Valida conteúdo HTML de template
 * @param {string} htmlContent - Conteúdo HTML
 * @returns {Object} Resultado da validação
 */
export const validateTemplate = (htmlContent) => {
  const errors = [];
  const warnings = [];

  if (!htmlContent || htmlContent.trim().length === 0) {
    errors.push('Conteúdo HTML não pode estar vazio');
  }

  // Verificar placeholders básicos
  if (!htmlContent.includes('{nome}') && !htmlContent.includes('{email}')) {
    warnings.push('Template não contém placeholders de personalização ({nome} ou {email})');
  }

  // Verificar estrutura HTML básica
  if (!htmlContent.includes('<html>') && !htmlContent.includes('<body>')) {
    warnings.push('Template pode não ter estrutura HTML completa');
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings
  };
};

// ============================================
// FUNÇÕES PARA CONFIGURAÇÕES DE EMAIL
// ============================================

/**
 * Obtém configurações atuais de email
 * @returns {Promise<Object>} Configurações de email
 */
export const getEmailConfig = async () => {
  try {
    console.log('🌐 Fazendo requisição para:', `${getApiBaseUrl()}/email-config`);
    const response = await api.get(`${getApiBaseUrl()}/email-config`);
    console.log('🎯 Resposta recebida:', response.data);
    return response.data;
  } catch (error) {
    console.error('🚨 Erro na requisição getEmailConfig:', error);
    if (error.response) {
      console.error('📊 Dados da resposta de erro:', error.response.data);
      const apiError = error.response.data?.error || 'Erro ao buscar configurações';
      throw new Error(apiError);
    } else {
      console.error('📡 Erro de conexão ou outro:', error.message);
      throw new Error('Erro de conexão');
    }
  }
};

/**
 * Atualiza configurações de email
 * @param {Object} config - Configurações de email
 * @param {string} config.nome_remetente - Nome do remetente
 * @param {string} config.email_remetente - Email do remetente
 * @param {string} config.assunto_padrao - Assunto padrão
 * @param {string} config.assinatura - Assinatura dos emails
 * @returns {Promise<Object>} Configurações atualizadas
 */
export const updateEmailConfig = async (config) => {
  try {
    const response = await api.put(`${getApiBaseUrl()}/email-config`, config);
    return response.data;
  } catch (error) {
    if (error.response) {
      const apiError = error.response.data?.error || 'Erro ao atualizar configurações';
      throw new Error(apiError);
    } else {
      throw new Error('Erro de conexão');
    }
  }
};

/**
 * Reseta configurações de email para o padrão
 * @returns {Promise<Object>} Configurações resetadas
 */
export const resetEmailConfig = async () => {
  try {
    const response = await api.post(`${getApiBaseUrl()}/email-config/reset`);
    return response.data;
  } catch (error) {
    if (error.response) {
      const apiError = error.response.data?.error || 'Erro ao resetar configurações';
      throw new Error(apiError);
    } else {
      throw new Error('Erro de conexão');
    }
  }
};

/**
 * Envia email diretamente para um destinatário específico
 * @param {Object} emailData - Dados do email
 * @param {string} emailData.to_email - Email do destinatário
 * @param {string} emailData.to_name - Nome do destinatário (opcional)
 * @param {string} emailData.subject - Assunto do email
 * @param {string} emailData.message - Mensagem do email
 * @returns {Promise<Object>} Resultado do envio
 */
export const sendDirectEmail = async (emailData) => {
  try {
    // Validações client-side
    if (!emailData.to_email || !emailData.subject || !emailData.message) {
      throw new Error('Email, assunto e mensagem são obrigatórios');
    }
    
    // Validar formato do email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailData.to_email)) {
      throw new Error('Email inválido');
    }
    
    if (emailData.subject.length > 200) {
      throw new Error('Assunto deve ter no máximo 200 caracteres');
    }
    
    if (emailData.message.length > 10000) {
      throw new Error('Mensagem deve ter no máximo 10000 caracteres');
    }

    const response = await api.post(`${getApiBaseUrl()}/send-email-direct`, {
      to_email: emailData.to_email.trim(),
      to_name: emailData.to_name?.trim() || '',
      subject: emailData.subject.trim(),
      message: emailData.message.trim()
    });

    return response.data;
  } catch (error) {
    // Tratar diferentes tipos de erro
    if (error.response) {
      // Erro da API (4xx, 5xx)
      const apiError = error.response.data?.error || 'Erro desconhecido da API';
      throw new Error(apiError);
    } else if (error.request) {
      // Erro de rede
      throw new Error('Erro de conexão. Verifique sua internet e tente novamente.');
    } else {
      // Erro de validação ou outro
      throw new Error(error.message || 'Erro inesperado');
    }
  }
};

/**
 * Atualiza um template existente
 * @param {string} templateId - ID do template
 * @param {Object} templateData - Dados do template
 * @param {string} templateData.nome - Nome do template
 * @param {string} templateData.html_content - Conteúdo HTML do template
 * @returns {Promise<Object>} Template atualizado
 */
export const updateTemplate = async (templateId, templateData) => {
  try {
    if (!templateId) {
      throw new Error('ID do template é obrigatório');
    }
    
    if (!templateData.nome || !templateData.html_content) {
      throw new Error('Nome e conteúdo HTML são obrigatórios');
    }
    
    const response = await api.put(`${getApiBaseUrl()}/templates/${templateId}`, {
      nome: templateData.nome.trim(),
      html_content: templateData.html_content.trim()
    });
    
    return response.data;
  } catch (error) {
    if (error.response) {
      const apiError = error.response.data?.error || 'Erro ao atualizar template';
      throw new Error(apiError);
    } else {
      throw new Error('Erro de conexão');
    }
  }
};

/**
 * Deleta um template
 * @param {string} templateId - ID do template
 * @returns {Promise<Object>} Confirmação da exclusão
 */
export const deleteTemplate = async (templateId) => {
  try {
    if (!templateId) {
      throw new Error('ID do template é obrigatório');
    }
    
    const response = await api.delete(`${getApiBaseUrl()}/templates/${templateId}`);
    return response.data;
  } catch (error) {
    if (error.response) {
      const apiError = error.response.data?.error || 'Erro ao deletar template';
      throw new Error(apiError);
    } else {
      throw new Error('Erro de conexão');
    }
  }
};

// ============================================
// FUNÇÕES PARA DASHBOARD DE MÉTRICAS
// ============================================

/**
 * Obtém métricas globais do dashboard
 * @returns {Promise<Object>} Métricas globais
 */
export const getDashboardMetrics = async () => {
  try {
    const response = await api.get(`${getApiBaseUrl()}/dashboard/metrics`);
    return response.data;
  } catch (error) {
    if (error.response) {
      const apiError = error.response.data?.error || 'Erro ao buscar métricas';
      throw new Error(apiError);
    } else {
      throw new Error('Erro de conexão');
    }
  }
};

/**
 * Obtém métricas de uma campanha específica
 * @param {string} campaignId - ID da campanha
 * @returns {Promise<Object>} Métricas da campanha
 */
export const getCampaignMetrics = async (campaignId) => {
  try {
    if (!campaignId) {
      throw new Error('ID da campanha é obrigatório');
    }

    const response = await api.get(`${getApiBaseUrl()}/dashboard/campaigns/${campaignId}/metrics`);
    return response.data;
  } catch (error) {
    if (error.response) {
      const apiError = error.response.data?.error || 'Erro ao buscar métricas da campanha';
      throw new Error(apiError);
    } else {
      throw new Error('Erro de conexão');
    }
  }
};

/**
 * Obtém dados de crescimento da lista
 * @param {number} days - Número de dias (padrão: 30)
 * @returns {Promise<Object>} Dados de crescimento
 */
export const getListGrowthData = async (days = 30) => {
  try {
    const response = await api.get(`${getApiBaseUrl()}/dashboard/list-growth?days=${days}`);
    return response.data;
  } catch (error) {
    if (error.response) {
      const apiError = error.response.data?.error || 'Erro ao buscar dados de crescimento';
      throw new Error(apiError);
    } else {
      throw new Error('Erro de conexão');
    }
  }
};

/**
 * Obtém métricas por período
 * @param {number} days - Número de dias (padrão: 30)
 * @returns {Promise<Object>} Métricas por período
 */
export const getPeriodMetrics = async (days = 30) => {
  try {
    const response = await api.get(`${getApiBaseUrl()}/dashboard/period-metrics?days=${days}`);
    return response.data;
  } catch (error) {
    if (error.response) {
      const apiError = error.response.data?.error || 'Erro ao buscar métricas por período';
      throw new Error(apiError);
    } else {
      throw new Error('Erro de conexão');
    }
  }
};

/**
 * Obtém top campanhas por performance
 * @param {number} limit - Limite de resultados (padrão: 10)
 * @returns {Promise<Object>} Top campanhas
 */
export const getTopCampaigns = async (limit = 10) => {
  try {
    const response = await api.get(`${getApiBaseUrl()}/dashboard/top-campaigns?limit=${limit}`);
    return response.data;
  } catch (error) {
    if (error.response) {
      const apiError = error.response.data?.error || 'Erro ao buscar top campanhas';
      throw new Error(apiError);
    } else {
      throw new Error('Erro de conexão');
    }
  }
};

export default api;
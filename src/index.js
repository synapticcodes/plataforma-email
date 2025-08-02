const express = require('express');
require('dotenv').config();

// Importar o handler da função Netlify
const { handler } = require('./functions/send-email');
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

// Configurações de email em memória (podem ser alteradas via API)
let emailConfig = {
  nome_remetente: process.env.SES_FROM_NAME || 'Sistema de Emails',
  email_remetente: process.env.SES_FROM_EMAIL || 'avisos@lembretescredilly.com',
  assunto_padrao: 'Mensagem Importante',
  assinatura: '\n\n--\nAtenciosamente,\nEquipe de Suporte'
};

// Sistema de variáveis dinâmicas em memória
let dynamicVariables = {
  vencimento: '01/08/2025',
  empresa: 'Minha Empresa',
  telefone: '(11) 99999-9999',
  endereco: 'Rua das Flores, 123 - São Paulo/SP',
  site: 'www.minhaempresa.com.br'
};

// Sistema de variáveis específicas por contato (em memória para demo)
let contactVariables = {
  // Exemplo: 'teste@exemplo.com': { vencimento: '02/08/2025', empresa: 'Empresa Específica' }
};

// Função utilitária para substituir variáveis no texto
function replaceVariables(text, contactData = {}, customVariables = {}) {
  if (!text) return text;
  
  let processedText = text;
  
  // Substituir variáveis de contato básicas {nome} e {email}
  if (contactData.nome) {
    processedText = processedText.replace(/\{nome\}/g, contactData.nome);
  }
  if (contactData.email) {
    processedText = processedText.replace(/\{email\}/g, contactData.email);
  }
  
  // Combinar variáveis: específicas do contato têm prioridade sobre as universais
  let allVariables = Object.assign({}, dynamicVariables, customVariables);
  
  // Se o contato tem variáveis específicas, usar elas com prioridade
  if (contactData.email && contactVariables[contactData.email]) {
    allVariables = Object.assign({}, allVariables, contactVariables[contactData.email]);
  }
  
  // Substituir variáveis dinâmicas {{variavel}}
  Object.keys(allVariables).forEach(key => {
    const regex = new RegExp('\\{\\{' + key + '\\}\\}', 'g');
    processedText = processedText.replace(regex, allVariables[key]);
  });
  
  return processedText;
}

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware para parsing JSON
app.use(express.json());

// Middleware para logs básicos
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

/**
 * Servidor Express para testes locais da API de disparador de emails
 * Simula o ambiente Netlify Functions localmente
 * 
 * Para testar:
 * 1. Configure as variáveis no arquivo .env
 * 2. Execute: npm start
 * 3. Faça POST para http://localhost:3000/send-email
 */

// Rota de health check
app.get('/', (req, res) => {
  res.json({
    message: 'API Disparador de Emails - Funcionando!',
    timestamp: new Date().toISOString(),
    endpoints: {
      sendEmail: 'POST /send-email',
      health: 'GET /'
    },
    environment: {
      nodeEnv: process.env.NODE_ENV || 'development',
      awsRegion: process.env.AWS_REGION || 'não configurado',
      snsConfigured: !!process.env.SNS_TOPIC_ARN
    }
  });
});

// Rota principal para envio de emails (simula Netlify Function)
app.post('/send-email', async (req, res) => {
  try {
    console.log('Requisição recebida em /send-email:', {
      body: req.body,
      headers: req.headers['content-type']
    });

    // Simular o event object do Netlify Functions
    const netlifyEvent = {
      httpMethod: 'POST',
      headers: req.headers,
      body: JSON.stringify(req.body),
      path: '/send-email',
      queryStringParameters: req.query
    };

    // Simular o context object do Netlify Functions
    const netlifyContext = {
      callbackWaitsForEmptyEventLoop: false,
      functionName: 'send-email',
      functionVersion: 'local',
      invokedFunctionArn: 'local',
      memoryLimitInMB: '128',
      awsRequestId: `local-${Date.now()}`
    };

    // Chamar o handler da função Netlify
    const result = await handler(netlifyEvent, netlifyContext);

    // Converter a resposta do Netlify para Express
    res.status(result.statusCode);
    
    // Definir headers se existirem
    if (result.headers) {
      Object.keys(result.headers).forEach(header => {
        res.set(header, result.headers[header]);
      });
    }

    // Retornar o body
    const responseBody = JSON.parse(result.body);
    res.json(responseBody);

  } catch (error) {
    console.error('Erro no servidor local:', error);
    res.status(500).json({
      success: false,
      error: 'Erro interno do servidor local',
      details: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Nova rota para adicionar contato
app.post('/add-contact', async (req, res) => {
  const { email, nome, segmento, custom_variables } = req.body;
  const contactData = { email, nome, segmento };
  
  // Adicionar variáveis customizadas se fornecidas
  if (custom_variables) {
    contactData.custom_variables = typeof custom_variables === 'string' 
      ? custom_variables 
      : JSON.stringify(custom_variables);
  }
  
  const { data, error } = await supabase.from('contatos').insert([contactData]);
  if (error) return res.status(500).json({ success: false, error });
  res.json({ success: true, data });
});

// Nova rota para listar contatos
app.get('/contacts', async (req, res) => {
  const { data, error } = await supabase.from('contatos').select('*');
  if (error) return res.status(500).json({ success: false, error });
  res.json({ success: true, data });
});

// Rotas para Templates de Email
app.post('/create-template', async (req, res) => {
  try {
    const { nome, html_content } = req.body;
    
    if (!nome || !html_content) {
      return res.status(400).json({ 
        success: false, 
        error: 'Nome e conteúdo HTML são obrigatórios' 
      });
    }
    
    const { data, error } = await supabase
      .from('templates')
      .insert([{ nome, html_content }])
      .select();
    
    if (error) return res.status(500).json({ success: false, error: error.message });
    res.json({ success: true, data: data[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/templates', async (req, res) => {
  try {
    const { data, error } = await supabase.from('templates').select('*').order('created_at', { ascending: false });
    if (error) return res.status(500).json({ success: false, error: error.message });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/templates/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase.from('templates').select('*').eq('id', id).single();
    if (error) return res.status(500).json({ success: false, error: error.message });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Rota para atualizar template
app.put('/templates/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, html_content } = req.body;
    
    if (!nome || !html_content) {
      return res.status(400).json({ 
        success: false, 
        error: 'Nome e conteúdo HTML são obrigatórios' 
      });
    }
    
    const { data, error } = await supabase
      .from('templates')
      .update({ nome: nome.trim(), html_content: html_content.trim() })
      .eq('id', id)
      .select()
      .single();
    
    if (error) {
      return res.status(500).json({ success: false, error: error.message });
    }
    
    res.json({ success: true, data, message: 'Template atualizado com sucesso' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Rota para deletar template
app.delete('/templates/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Verificar se template existe
    const { data: existingTemplate, error: checkError } = await supabase
      .from('templates')
      .select('nome')
      .eq('id', id)
      .single();
    
    if (checkError || !existingTemplate) {
      return res.status(404).json({ 
        success: false, 
        error: 'Template não encontrado' 
      });
    }
    
    // Deletar template
    const { error } = await supabase
      .from('templates')
      .delete()
      .eq('id', id);
    
    if (error) {
      return res.status(500).json({ success: false, error: error.message });
    }
    
    res.json({ 
      success: true, 
      message: `Template "${existingTemplate.nome}" deletado com sucesso` 
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Rotas para Campanhas
app.post('/create-campaign', async (req, res) => {
  try {
    const { nome, template_id, segmento, scheduled_at } = req.body;
    
    if (!nome || !template_id || !segmento) {
      return res.status(400).json({ 
        success: false, 
        error: 'Nome, template e segmento são obrigatórios' 
      });
    }
    
    const { data, error } = await supabase
      .from('campanhas')
      .insert([{ nome, template_id, segmento, scheduled_at }])
      .select();
    
    if (error) return res.status(500).json({ success: false, error: error.message });
    res.json({ success: true, data: data[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/campaigns', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('campanhas')
      .select(`
        *,
        templates (
          nome,
          html_content
        )
      `)
      .order('created_at', { ascending: false });
    
    if (error) return res.status(500).json({ success: false, error: error.message });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Envio de Campanha em Massa via SES (NOVO - Envio Direto)
app.post('/send-campaign', async (req, res) => {
  try {
    const { campaign_id } = req.body;
    
    if (!campaign_id) {
      return res.status(400).json({ 
        success: false, 
        error: 'ID da campanha é obrigatório' 
      });
    }
    
    // Buscar dados da campanha
    const { data: campaign, error: campaignError } = await supabase
      .from('campanhas')
      .select(`
        *,
        templates (
          nome,
          html_content
        )
      `)
      .eq('id', campaign_id)
      .single();
    
    if (campaignError) {
      return res.status(500).json({ success: false, error: campaignError.message });
    }
    
    // Buscar contatos do segmento
    const { data: contacts, error: contactsError } = await supabase
      .from('contatos')
      .select('*')
      .eq('segmento', campaign.segmento)
      .eq('opt_in', true);
    
    if (contactsError) {
      return res.status(500).json({ success: false, error: contactsError.message });
    }
    
    if (!contacts || contacts.length === 0) {
      return res.status(400).json({ 
        success: false, 
        error: 'Nenhum contato encontrado para o segmento especificado' 
      });
    }
    
    // Usar AWS SES para envio direto aos contatos
    const { SESv2Client, SendEmailCommand } = require('@aws-sdk/client-sesv2');
    const sesClient = new SESv2Client({
      region: process.env.AWS_REGION,
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      },
    });
    
    let successCount = 0;
    let errorCount = 0;
    const errors = [];
    
    console.log(`🚀 Iniciando envio de campanha para ${contacts.length} contatos`);
    
    for (const contact of contacts) {
      try {
        // Personalizar conteúdo do template com variáveis dinâmicas
        let personalizedContent = replaceVariables(
          campaign.templates.html_content,
          { nome: contact.nome || contact.email, email: contact.email }
        );
        
        // Adicionar assinatura se configurada
        if (emailConfig.assinatura) {
          personalizedContent += replaceVariables(emailConfig.assinatura, { nome: contact.nome || contact.email, email: contact.email });
        }

        // Parâmetros do SES usando configurações dinâmicas
        const emailParams = {
          FromEmailAddress: `${emailConfig.nome_remetente} <${emailConfig.email_remetente}>`,
          Destination: {
            ToAddresses: [contact.email]
          },
          Content: {
            Simple: {
              Subject: {
                Data: replaceVariables(campaign.nome, { nome: contact.nome || contact.email, email: contact.email }),
                Charset: 'UTF-8'
              },
              Body: {
                Html: {
                  Data: personalizedContent,
                  Charset: 'UTF-8'
                },
                Text: {
                  Data: personalizedContent.replace(/<[^>]*>/g, ''), // Remove HTML tags para versão texto
                  Charset: 'UTF-8'
                }
              }
            }
          }
        };
        
        const command = new SendEmailCommand(emailParams);
        const result = await sesClient.send(command);
        
        console.log(`✅ Email enviado para ${contact.email} - MessageId: ${result.MessageId}`);
        successCount++;
        
        // Registrar estatística
        await supabase.from('estatisticas').insert([{
          campanha_id: campaign_id,
          email: contact.email,
          opened: false,
          clicked: false,
          bounced: false
        }]);
        
        // Pequeno delay para evitar rate limiting
        await new Promise(resolve => setTimeout(resolve, 100));
        
      } catch (error) {
        errorCount++;
        errors.push({ email: contact.email, error: error.message });
        console.error(`❌ Erro ao enviar para ${contact.email}:`, error.message);
      }
    }
    
    // Atualizar status da campanha
    await supabase
      .from('campanhas')
      .update({ status: 'enviada' })
      .eq('id', campaign_id);
    
    console.log(`🎉 Campanha finalizada: ${successCount}/${contacts.length} emails enviados`);
    
    res.json({ 
      success: true, 
      message: `Campanha enviada via SES com sucesso!`,
      method: 'AWS SES (Envio Direto)',
      stats: {
        total: contacts.length,
        success: successCount,
        errors: errorCount,
        errorDetails: errors.slice(0, 5) // Limitar erros exibidos
      }
    });
    
  } catch (error) {
    console.error('Erro ao enviar campanha:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Envio Individual via SES (NOVO - Substitui SNS)
app.post('/send-email-direct', async (req, res) => {
  try {
    const { subject, message, to_email, to_name } = req.body;
    
    if (!subject || !message) {
      return res.status(400).json({ 
        success: false, 
        error: 'Assunto e mensagem são obrigatórios' 
      });
    }
    
    // Validar email se fornecido
    if (to_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to_email)) {
      return res.status(400).json({ 
        success: false, 
        error: 'Email inválido' 
      });
    }
    
    // Se especificar destinatário, usar ele; senão, enviar para todos os contatos ativos
    let recipients = [];
    if (to_email) {
      let nome = to_email.split('@')[0]; // Padrão: parte antes do @
      if (to_name && to_name.trim()) {
        nome = to_name.trim();
      }
      recipients = [{ 
        email: to_email.toLowerCase().trim(), 
        nome: nome
      }];
    } else {
      const { data: contacts } = await supabase
        .from('contatos')
        .select('email, nome')
        .eq('opt_in', true);
      recipients = contacts || [];
    }
    
    if (recipients.length === 0) {
      return res.status(400).json({ 
        success: false, 
        error: to_email ? 'Email especificado não é válido' : 'Nenhum contato ativo encontrado' 
      });
    }
    
    const { SESv2Client, SendEmailCommand } = require('@aws-sdk/client-sesv2');
    const sesClient = new SESv2Client({
      region: process.env.AWS_REGION,
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      },
    });
    
    let successCount = 0;
    const results = [];
    
    for (const recipient of recipients) {
      try {
        // Personalizar mensagem com variáveis dinâmicas
        let personalizedMessage = replaceVariables(
          message,
          { nome: recipient.nome || recipient.email, email: recipient.email }
        );
        
        // Adicionar assinatura se configurada
        if (emailConfig.assinatura) {
          personalizedMessage += replaceVariables(emailConfig.assinatura, { nome: recipient.nome || recipient.email, email: recipient.email });
        }
        
        const emailParams = {
          FromEmailAddress: `${emailConfig.nome_remetente} <${emailConfig.email_remetente}>`,
          Destination: {
            ToAddresses: [recipient.email]
          },
          Content: {
            Simple: {
              Subject: {
                Data: replaceVariables(subject, { nome: recipient.nome || recipient.email, email: recipient.email }),
                Charset: 'UTF-8'
              },
              Body: {
                Html: {
                  Data: personalizedMessage,
                  Charset: 'UTF-8'
                },
                Text: {
                  Data: personalizedMessage.replace(/<[^>]*>/g, ''),
                  Charset: 'UTF-8'
                }
              }
            }
          }
        };
        
        const command = new SendEmailCommand(emailParams);
        const result = await sesClient.send(command);
        
        results.push({
          email: recipient.email,
          messageId: result.MessageId,
          status: 'success'
        });
        
        successCount++;
        console.log(`✅ Email direto enviado para ${recipient.email}`);
        
        await new Promise(resolve => setTimeout(resolve, 100));
        
      } catch (error) {
        results.push({
          email: recipient.email,
          error: error.message,
          status: 'error'
        });
        console.error(`❌ Erro ao enviar para ${recipient.email}:`, error.message);
      }
    }
    
    res.json({
      success: true,
      message: `${successCount}/${recipients.length} emails enviados via SES`,
      method: 'AWS SES (Envio Direto)',
      results: results,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('❌ Erro no envio direto:', error.message);
    console.error('📊 Stack trace:', error.stack);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Rota para subscrever emails dinamicamente no tópico SNS
app.post('/subscribe', async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({
        success: false,
        error: 'Email é obrigatório'
      });
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      return res.status(400).json({
        success: false,
        error: 'Email inválido'
      });
    }

    // Usar SNS para subscrever email
    const { SNSClient, SubscribeCommand } = require('@aws-sdk/client-sns');
    const snsClient = new SNSClient({
      region: process.env.AWS_REGION,
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      },
    });

    const subscribeParams = {
      Protocol: 'email',
      TopicArn: process.env.SNS_TOPIC_ARN,
      Endpoint: email
    };

    console.log('Tentando inscrever email no SNS:', email);
    
    const command = new SubscribeCommand(subscribeParams);
    const result = await snsClient.send(command);

    console.log('Email inscrito com sucesso:', {
      email,
      subscriptionArn: result.SubscriptionArn,
      messageId: result.MessageId
    });

    res.json({
      success: true,
      message: 'Email inscrito com sucesso! Verifique seu email e confirme a assinatura.',
      email: email,
      subscriptionArn: result.SubscriptionArn,
      note: 'IMPORTANTE: Você receberá um email de confirmação. Clique no link para confirmar a assinatura.'
    });

  } catch (error) {
    console.error('Erro ao processar subscrição:', error);
    res.status(500).json({
      success: false,
      error: `Erro ao inscrever email: ${error.message}`,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Nova rota para verificar status do SNS
app.get('/sns-status', async (req, res) => {
  try {
    const { SNSClient, ListSubscriptionsByTopicCommand } = require('@aws-sdk/client-sns');
    const snsClient = new SNSClient({
      region: process.env.AWS_REGION,
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      },
    });

    const listParams = {
      TopicArn: process.env.SNS_TOPIC_ARN
    };

    const command = new ListSubscriptionsByTopicCommand(listParams);
    const result = await snsClient.send(command);

    const subscriptions = result.Subscriptions || [];
    const confirmedSubscriptions = subscriptions.filter(sub => sub.SubscriptionArn !== 'PendingConfirmation');
    const pendingSubscriptions = subscriptions.filter(sub => sub.SubscriptionArn === 'PendingConfirmation');

    res.json({
      success: true,
      topicArn: process.env.SNS_TOPIC_ARN,
      totalSubscriptions: subscriptions.length,
      confirmedSubscriptions: confirmedSubscriptions.length,
      pendingSubscriptions: pendingSubscriptions.length,
      subscriptions: subscriptions.map(sub => ({
        endpoint: sub.Endpoint,
        protocol: sub.Protocol,
        status: sub.SubscriptionArn === 'PendingConfirmation' ? 'Pendente' : 'Confirmado',
        subscriptionArn: sub.SubscriptionArn
      }))
    });

  } catch (error) {
    console.error('Erro ao verificar status SNS:', error);
    res.status(500).json({
      success: false,
      error: `Erro ao verificar SNS: ${error.message}`
    });
  }
});

// ============================================
// ROTAS PARA CONFIGURAÇÕES DE EMAIL
// ============================================

// Obter configurações atuais
app.get('/email-config', (req, res) => {
  res.json({
    success: true,
    config: emailConfig
  });
});

// Atualizar configurações de email
app.put('/email-config', (req, res) => {
  try {
    const { nome_remetente, email_remetente, assunto_padrao, assinatura } = req.body;
    
    // Validações básicas
    if (nome_remetente && nome_remetente.trim()) {
      emailConfig.nome_remetente = nome_remetente.trim();
    }
    
    if (email_remetente && email_remetente.includes('@')) {
      emailConfig.email_remetente = email_remetente.trim();
    }
    
    if (assunto_padrao !== undefined) {
      emailConfig.assunto_padrao = assunto_padrao.trim();
    }
    
    if (assinatura !== undefined) {
      emailConfig.assinatura = assinatura;
    }
    
    console.log('📧 Configurações de email atualizadas:', emailConfig);
    
    res.json({
      success: true,
      message: 'Configurações atualizadas com sucesso',
      config: emailConfig
    });
    
  } catch (error) {
    console.error('Erro ao atualizar configurações:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Resetar configurações para padrão
app.post('/email-config/reset', (req, res) => {
  emailConfig = {
    nome_remetente: process.env.SES_FROM_NAME || 'Sistema de Emails',
    email_remetente: process.env.SES_FROM_EMAIL || 'avisos@lembretescredilly.com',
    assunto_padrao: 'Mensagem Importante',
    assinatura: '\n\n--\nAtenciosamente,\nEquipe de Suporte'
  };
  
  console.log('🔄 Configurações resetadas para padrão');
  
  res.json({
    success: true,
    message: 'Configurações resetadas para padrão',
    config: emailConfig
  });
});

// ============================================
// ROTAS PARA VARIÁVEIS DE CONTATOS ESPECÍFICOS
// ============================================

// Obter variáveis de um contato específico
app.get('/contacts/:email/variables', async (req, res) => {
  try {
    const email = decodeURIComponent(req.params.email);
    
    // Verificar se o contato existe no Supabase
    const { data, error } = await supabase
      .from('contatos')
      .select('email')
      .eq('email', email)
      .single();
    
    if (error) {
      return res.status(404).json({ success: false, error: 'Contato não encontrado' });
    }
    
    // Buscar variáveis específicas do sistema em memória
    const specificVariables = contactVariables[email] || {};
    
    res.json({
      success: true,
      email: email,
      variables: specificVariables,
      universalVariables: dynamicVariables
    });
    
  } catch (error) {
    console.error('Erro ao buscar variáveis do contato:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Atualizar variáveis de um contato específico
app.put('/contacts/:email/variables', async (req, res) => {
  try {
    const email = decodeURIComponent(req.params.email);
    const { variables } = req.body;
    
    if (!variables || typeof variables !== 'object') {
      return res.status(400).json({
        success: false,
        error: 'Objeto de variáveis é obrigatório'
      });
    }
    
    // Validar cada variável
    for (const [name, value] of Object.entries(variables)) {
      if (!name || !name.trim()) {
        return res.status(400).json({
          success: false,
          error: 'Nome da variável não pode estar vazio'
        });
      }
      
      if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name.trim())) {
        return res.status(400).json({
          success: false,
          error: `Nome da variável '${name}' inválido. Use apenas letras, números e underscore`
        });
      }
    }
    
    // Verificar se o contato existe
    const { data, error } = await supabase
      .from('contatos')
      .select('email')
      .eq('email', email)
      .single();
    
    if (error) {
      return res.status(404).json({ success: false, error: 'Contato não encontrado' });
    }
    
    // Salvar variáveis no sistema em memória
    contactVariables[email] = variables;
    
    console.log('📝 Variáveis do contato atualizadas (em memória):', { email, variables });
    
    res.json({
      success: true,
      message: `Variáveis do contato ${email} atualizadas`,
      email: email,
      variables: variables
    });
    
  } catch (error) {
    console.error('Erro ao atualizar variáveis do contato:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Deletar variáveis específicas de um contato
app.delete('/contacts/:email/variables', async (req, res) => {
  try {
    const email = decodeURIComponent(req.params.email);
    
    // Verificar se o contato existe
    const { data, error } = await supabase
      .from('contatos')
      .select('email')
      .eq('email', email)
      .single();
    
    if (error) {
      return res.status(404).json({ success: false, error: 'Contato não encontrado' });
    }
    
    // Remover variáveis do sistema em memória
    delete contactVariables[email];
    
    console.log('🗑️ Variáveis do contato removidas (em memória):', email);
    
    res.json({
      success: true,
      message: `Variáveis do contato ${email} removidas`,
      email: email
    });
    
  } catch (error) {
    console.error('Erro ao remover variáveis do contato:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============================================
// ROTAS PARA VARIÁVEIS DINÂMICAS
// ============================================

// Obter todas as variáveis dinâmicas
app.get('/variables', (req, res) => {
  res.json({
    success: true,
    variables: dynamicVariables
  });
});

// Criar ou atualizar uma variável
app.post('/variables', (req, res) => {
  try {
    const { name, value } = req.body;
    
    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Nome da variável é obrigatório'
      });
    }
    
    if (value === undefined || value === null) {
      return res.status(400).json({
        success: false,
        error: 'Valor da variável é obrigatório'
      });
    }
    
    // Validar nome da variável (apenas letras, números e underscore)
    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name.trim())) {
      return res.status(400).json({
        success: false,
        error: 'Nome da variável deve conter apenas letras, números e underscore, começando com letra ou underscore'
      });
    }
    
    dynamicVariables[name.trim()] = value.toString().trim();
    
    console.log('📝 Variável atualizada:', { name: name.trim(), value: value.toString().trim() });
    
    res.json({
      success: true,
      message: `Variável '${name.trim()}' atualizada com sucesso`,
      variables: dynamicVariables
    });
    
  } catch (error) {
    console.error('Erro ao salvar variável:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Atualizar múltiplas variáveis de uma vez
app.put('/variables', (req, res) => {
  try {
    const { variables } = req.body;
    
    if (!variables || typeof variables !== 'object') {
      return res.status(400).json({
        success: false,
        error: 'Objeto de variáveis é obrigatório'
      });
    }
    
    // Validar cada variável
    for (const [name, value] of Object.entries(variables)) {
      if (!name || !name.trim()) {
        return res.status(400).json({
          success: false,
          error: `Nome da variável não pode estar vazio`
        });
      }
      
      if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name.trim())) {
        return res.status(400).json({
          success: false,
          error: `Nome da variável '${name}' inválido. Use apenas letras, números e underscore`
        });
      }
    }
    
    // Atualizar todas as variáveis
    Object.entries(variables).forEach(([name, value]) => {
      dynamicVariables[name.trim()] = value.toString().trim();
    });
    
    console.log('📝 Múltiplas variáveis atualizadas:', variables);
    
    res.json({
      success: true,
      message: `${Object.keys(variables).length} variáveis atualizadas`,
      variables: dynamicVariables
    });
    
  } catch (error) {
    console.error('Erro ao atualizar variáveis:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Deletar uma variável
app.delete('/variables/:name', (req, res) => {
  try {
    const { name } = req.params;
    
    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Nome da variável é obrigatório'
      });
    }
    
    if (!dynamicVariables.hasOwnProperty(name)) {
      return res.status(404).json({
        success: false,
        error: `Variável '${name}' não encontrada`
      });
    }
    
    delete dynamicVariables[name];
    
    console.log('🗑️ Variável deletada:', name);
    
    res.json({
      success: true,
      message: `Variável '${name}' deletada com sucesso`,
      variables: dynamicVariables
    });
    
  } catch (error) {
    console.error('Erro ao deletar variável:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Resetar variáveis para padrão
app.post('/variables/reset', (req, res) => {
  dynamicVariables = {
    vencimento: '01/08/2025',
    empresa: 'Minha Empresa',
    telefone: '(11) 99999-9999',
    endereco: 'Rua das Flores, 123 - São Paulo/SP',
    site: 'www.minhaempresa.com.br'
  };
  
  console.log('🔄 Variáveis resetadas para padrão');
  
  res.json({
    success: true,
    message: 'Variáveis resetadas para padrão',
    variables: dynamicVariables
  });
});

// Middleware para rotas não encontradas
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint não encontrado',
    availableEndpoints: [
      'GET /',
      'POST /send-email (SNS)',
      'POST /send-email-direct (SES - NOVO)',
      'POST /add-contact',
      'GET /contacts',
      'POST /create-template',
      'GET /templates',
      'GET /templates/:id',
      'PUT /templates/:id',
      'DELETE /templates/:id',
      'POST /create-campaign',
      'GET /campaigns',
      'POST /send-campaign (SES - Atualizado)',
      'POST /subscribe',
      'GET /sns-status',
      'GET /email-config',
      'PUT /email-config',
      'POST /email-config/reset',
      'GET /variables',
      'POST /variables',
      'PUT /variables',
      'DELETE /variables/:name',
      'POST /variables/reset',
      'GET /contacts/:email/variables',
      'PUT /contacts/:email/variables',
      'DELETE /contacts/:email/variables'
    ]
  });
});

// Middleware para tratamento de erros globais
app.use((error, req, res, next) => {
  console.error('Erro não tratado:', error);
  res.status(500).json({
    success: false,
    error: 'Erro interno do servidor',
    timestamp: new Date().toISOString()
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`\n🚀 Servidor local iniciado na porta ${PORT}`);
  console.log(`📧 API Disparador de Emails disponível em:`);
  console.log(`   • Health Check: http://localhost:${PORT}/`);
  console.log(`   • Enviar Email: http://localhost:${PORT}/send-email (POST)`);
  console.log(`   • Subscrever:   http://localhost:${PORT}/subscribe (POST)`);
  console.log(`\n📋 Exemplo de requisição:`);
  console.log(`   curl -X POST http://localhost:${PORT}/send-email \\`);
  console.log(`        -H "Content-Type: application/json" \\`);
  console.log(`        -d '{"subject":"Teste","message":"Olá mundo!"}'`);
  console.log(`\n⚙️ Configure o arquivo .env antes de usar!`);
  console.log(`🌐 Deploy: Conecte ao GitHub e configure no Netlify\n`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('Recebido SIGTERM, encerrando servidor...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('\nRecebido SIGINT, encerrando servidor...');
  process.exit(0);
});
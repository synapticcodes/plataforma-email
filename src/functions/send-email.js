const { SNSClient, PublishCommand } = require('@aws-sdk/client-sns');
require('dotenv').config();

// Configuração do cliente SNS com credenciais das variáveis de ambiente
const snsClient = new SNSClient({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

/**
 * Função principal serverless para disparar emails via AWS SNS
 * Aceita POST com JSON: { subject: "Assunto", message: "Mensagem" }
 * 
 * Configurações AWS necessárias:
 * 1. Criar tópico SNS no console AWS (ex: "meu-disparador-emails")
 * 2. Adicionar assinantes email e confirmar assinaturas
 * 3. Criar usuário IAM com permissões sns:Publish e sns:Subscribe
 * 4. Verificar domínio/email no SES para sair do sandbox (se necessário)
 */
exports.handler = async (event, context) => {
  console.log('Função send-email iniciada:', {
    method: event.httpMethod,
    headers: event.headers,
    timestamp: new Date().toISOString()
  });

  // Verificar se é uma requisição POST
  if (event.httpMethod !== 'POST') {
    console.log('Método não permitido:', event.httpMethod);
    return {
      statusCode: 405,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS'
      },
      body: JSON.stringify({
        success: false,
        error: 'Método não permitido. Use POST.'
      })
    };
  }

  try {
    // Parse do body da requisição
    const body = JSON.parse(event.body || '{}');
    console.log('Body recebido:', body);

    // Validação dos campos obrigatórios
    const { subject, message } = body;
    
    if (!subject || !message) {
      console.log('Campos obrigatórios ausentes:', { subject: !!subject, message: !!message });
      return {
        statusCode: 400,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        },
        body: JSON.stringify({
          success: false,
          error: 'Campos obrigatórios ausentes. Forneça "subject" e "message".',
          required: ['subject', 'message']
        })
      };
    }

    // Verificar se as variáveis de ambiente estão configuradas
    if (!process.env.SNS_TOPIC_ARN || !process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) {
      console.error('Variáveis de ambiente AWS não configuradas');
      return {
        statusCode: 500,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        },
        body: JSON.stringify({
          success: false,
          error: 'Configuração AWS incompleta. Verifique as variáveis de ambiente.'
        })
      };
    }

    // Parâmetros para publicação no SNS
    const publishParams = {
      Message: message,
      Subject: subject,
      TopicArn: process.env.SNS_TOPIC_ARN
    };

    console.log('Enviando mensagem para SNS:', {
      TopicArn: process.env.SNS_TOPIC_ARN,
      Subject: subject,
      MessageLength: message.length
    });

    // Enviar mensagem via SNS
    const command = new PublishCommand(publishParams);
    const result = await snsClient.send(command);

    console.log('Mensagem enviada com sucesso:', {
      MessageId: result.MessageId,
      timestamp: new Date().toISOString()
    });

    // Resposta de sucesso
    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      },
      body: JSON.stringify({
        success: true,
        messageId: result.MessageId,
        message: 'Email disparado com sucesso!',
        timestamp: new Date().toISOString()
      })
    };

  } catch (error) {
    console.error('Erro ao enviar email:', {
      error: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString()
    });

    // Determinar tipo de erro para resposta mais específica
    let errorMessage = 'Erro interno do servidor';
    let statusCode = 500;

    if (error.name === 'ValidationException') {
      errorMessage = 'Parâmetros inválidos para SNS';
      statusCode = 400;
    } else if (error.name === 'AuthFailure' || error.name === 'UnauthorizedOperation') {
      errorMessage = 'Credenciais AWS inválidas ou sem permissão';
      statusCode = 401;
    } else if (error.name === 'NotFound') {
      errorMessage = 'Tópico SNS não encontrado';
      statusCode = 404;
    }

    return {
      statusCode: statusCode,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      },
      body: JSON.stringify({
        success: false,
        error: errorMessage,
        details: process.env.NODE_ENV === 'development' ? error.message : undefined,
        timestamp: new Date().toISOString()
      })
    };
  }
};
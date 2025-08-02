import React, { useState, useEffect } from 'react';
import FormEmail from '../components/FormEmail';
import { checkApiHealth } from '../services/api';

const Home = () => {
  const [apiStatus, setApiStatus] = useState({
    isOnline: null,
    loading: true,
    info: null
  });

  // Verificar status da API ao carregar a página
  useEffect(() => {
    const checkHealth = async () => {
      try {
        const healthData = await checkApiHealth();
        setApiStatus({
          isOnline: true,
          loading: false,
          info: healthData
        });
      } catch (error) {
        console.error('API health check failed:', error);
        setApiStatus({
          isOnline: false,
          loading: false,
          info: null
        });
      }
    };

    checkHealth();
  }, []);

  // Componente de Status da API
  const ApiStatusBadge = () => {
    if (apiStatus.loading) {
      return (
        <div className="flex items-center gap-2 text-gray-600">
          <div className="w-3 h-3 border-2 border-gray-400 border-t-transparent rounded-full spinner"></div>
          <span className="text-sm">Verificando API...</span>
        </div>
      );
    }

    if (apiStatus.isOnline) {
      return (
        <div className="flex items-center gap-2 text-green-600">
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm font-medium">API Online</span>
        </div>
      );
    }

    return (
      <div className="flex items-center gap-2 text-red-600">
        <div className="w-3 h-3 bg-red-500 rounded-full"></div>
        <span className="text-sm font-medium">API Offline</span>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="text-3xl">📧</div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Disparador de Emails
                </h1>
                <p className="text-sm text-gray-600">
                  Envie emails personalizados via AWS SNS
                </p>
              </div>
            </div>
            
            <ApiStatusBadge />
          </div>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Warning se API estiver offline */}
        {apiStatus.isOnline === false && (
          <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center gap-2 text-red-800">
              <span className="text-xl">⚠️</span>
              <div>
                <h3 className="font-medium">API Indisponível</h3>
                <p className="text-sm mt-1">
                  Não foi possível conectar com a API. Verifique se o backend está rodando ou se as configurações estão corretas.
                </p>
                <p className="text-xs mt-2 text-red-600">
                  💡 Para desenvolvimento local: Execute <code className="bg-red-100 px-2 py-1 rounded">npm start</code> na pasta raiz do projeto
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Formulário Principal */}
          <div className="lg:col-span-2">
            <FormEmail />
          </div>

          {/* Sidebar com Informações */}
          <div className="space-y-6">
            {/* Card de Status */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                ⚡ Status do Sistema
              </h3>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Backend API</span>
                  <ApiStatusBadge />
                </div>
                
                {apiStatus.info?.environment && (
                  <>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Ambiente</span>
                      <span className="text-sm font-medium capitalize">
                        {apiStatus.info.environment.nodeEnv}
                      </span>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Região AWS</span>
                      <span className="text-sm font-medium">
                        {apiStatus.info.environment.awsRegion || 'N/A'}
                      </span>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">SNS Configurado</span>
                      <span className={`text-sm font-medium ${
                        apiStatus.info.environment.snsConfigured 
                          ? 'text-green-600' 
                          : 'text-red-600'
                      }`}>
                        {apiStatus.info.environment.snsConfigured ? '✅ Sim' : '❌ Não'}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Card de Instruções */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                📋 Como Usar
              </h3>
              
              <div className="space-y-3 text-sm text-gray-600">
                <div className="flex gap-3">
                  <span className="text-blue-500 font-bold">1.</span>
                  <span>Preencha o assunto e a mensagem do email</span>
                </div>
                <div className="flex gap-3">
                  <span className="text-blue-500 font-bold">2.</span>
                  <span>Clique em "Enviar Email" para disparar</span>
                </div>
                <div className="flex gap-3">
                  <span className="text-blue-500 font-bold">3.</span>
                  <span>O email será enviado para todos os assinantes do tópico SNS</span>
                </div>
                <div className="flex gap-3">
                  <span className="text-blue-500 font-bold">4.</span>
                  <span>Verifique o status do envio nas notificações</span>
                </div>
              </div>
            </div>

            {/* Card de Configuração */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                ⚙️ Configuração AWS
              </h3>
              
              <div className="space-y-2 text-sm text-gray-600">
                <p>Para usar este sistema, certifique-se de que:</p>
                <ul className="space-y-1 ml-4">
                  <li>• Tópico SNS criado no AWS</li>
                  <li>• Emails assinantes confirmados</li>
                  <li>• Credenciais AWS configuradas</li>
                  <li>• Variáveis de ambiente definidas</li>
                </ul>
                
                <div className="mt-3 p-3 bg-blue-50 rounded-md">
                  <p className="text-xs text-blue-700">
                    💡 <strong>Dica:</strong> Consulte o README.md para instruções detalhadas de configuração
                  </p>
                </div>
              </div>
            </div>

            {/* Card de Links Úteis */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                🔗 Links Úteis
              </h3>
              
              <div className="space-y-2">
                <a 
                  href="https://console.aws.amazon.com/sns/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="block text-sm text-blue-600 hover:text-blue-800 hover:underline"
                >
                  🔗 Console AWS SNS
                </a>
                <a 
                  href="https://console.aws.amazon.com/iam/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="block text-sm text-blue-600 hover:text-blue-800 hover:underline"
                >
                  🔗 Console AWS IAM
                </a>
                <a 
                  href="https://app.netlify.com/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="block text-sm text-blue-600 hover:text-blue-800 hover:underline"
                >
                  🔗 Dashboard Netlify
                </a>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center text-sm text-gray-500">
            <p>
              🚀 Desenvolvido com React + Vite | Backend Node.js + AWS SNS | Deploy via Netlify
            </p>
            <p className="mt-1">
              💻 Código aberto e pronto para personalização
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
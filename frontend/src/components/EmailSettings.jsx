import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { getEmailConfig, updateEmailConfig, resetEmailConfig } from '../services/api';

const EmailSettings = () => {
  const [config, setConfig] = useState({
    nome_remetente: '',
    email_remetente: '',
    assunto_padrao: '',
    assinatura: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    try {
      console.log('🔄 Carregando configurações...');
      setLoading(true);
      const response = await getEmailConfig();
      console.log('📧 Resposta da API:', response);
      if (response.success) {
        setConfig(response.config);
        console.log('✅ Configurações carregadas:', response.config);
      } else {
        console.error('❌ API retornou erro:', response);
        toast.error('Erro ao carregar configurações');
      }
    } catch (error) {
      console.error('❌ Erro ao carregar configurações:', error);
      toast.error(`Erro ao carregar configurações: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setConfig(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const response = await updateEmailConfig(config);
      if (response.success) {
        toast.success('Configurações salvas com sucesso!');
        setConfig(response.config);
      } else {
        toast.error('Erro ao salvar configurações');
      }
    } catch (error) {
      console.error('Erro ao salvar configurações:', error);
      toast.error('Erro ao salvar configurações');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!window.confirm('Tem certeza que deseja resetar as configurações para o padrão?')) {
      return;
    }

    try {
      setSaving(true);
      const response = await resetEmailConfig();
      if (response.success) {
        toast.success('Configurações resetadas com sucesso!');
        setConfig(response.config);
      } else {
        toast.error('Erro ao resetar configurações');
      }
    } catch (error) {
      console.error('Erro ao resetar configurações:', error);
      toast.error('Erro ao resetar configurações');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-gray-600">Carregando configurações...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Cabeçalho */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="text-2xl">⚙️</div>
          <h1 className="text-2xl font-bold text-gray-900">
            Configurações de Email
          </h1>
        </div>
        <p className="text-gray-600">
          Configure o nome do remetente, email e outras opções para seus envios
        </p>
      </div>

      {/* Formulário de Configurações */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="space-y-6">
          {/* Nome do Remetente */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nome do Remetente
            </label>
            <input
              type="text"
              value={config.nome_remetente}
              onChange={(e) => handleInputChange('nome_remetente', e.target.value)}
              placeholder="Ex: Sistema de Emails"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="mt-1 text-xs text-gray-500">
              Nome que aparecerá como remetente dos emails
            </p>
          </div>

          {/* Email do Remetente */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email do Remetente
            </label>
            <input
              type="email"
              value={config.email_remetente}
              onChange={(e) => handleInputChange('email_remetente', e.target.value)}
              placeholder="Ex: avisos@seudominio.com"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="mt-1 text-xs text-gray-500">
              Email que aparecerá como remetente (deve estar verificado no AWS SES)
            </p>
          </div>

          {/* Assunto Padrão */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Assunto Padrão
            </label>
            <input
              type="text"
              value={config.assunto_padrao}
              onChange={(e) => handleInputChange('assunto_padrao', e.target.value)}
              placeholder="Ex: Mensagem Importante"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="mt-1 text-xs text-gray-500">
              Assunto padrão usado quando não especificado
            </p>
          </div>

          {/* Assinatura */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Assinatura
            </label>
            <textarea
              value={config.assinatura}
              onChange={(e) => handleInputChange('assinatura', e.target.value)}
              placeholder="Ex: --&#10;Atenciosamente,&#10;Equipe de Suporte"
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="mt-1 text-xs text-gray-500">
              Assinatura que será adicionada automaticamente ao final dos emails
            </p>
          </div>
        </div>

        {/* Botões de Ação */}
        <div className="flex flex-col sm:flex-row gap-3 mt-8 pt-6 border-t border-gray-200">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-1 sm:flex-none px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors duration-200 flex items-center justify-center gap-2"
          >
            {saving ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Salvando...
              </>
            ) : (
              <>
                💾 Salvar Configurações
              </>
            )}
          </button>

          <button
            onClick={handleReset}
            disabled={saving}
            className="flex-1 sm:flex-none px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors duration-200"
          >
            🔄 Restaurar Padrão
          </button>
        </div>
      </div>

      {/* Informações Adicionais */}
      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <div className="text-blue-600 text-lg">💡</div>
          <div>
            <h3 className="font-medium text-blue-900 mb-1">Dicas importantes:</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• O email do remetente deve estar verificado no AWS SES</li>
              <li>• Use placeholders como {'{nome}'} e {'{email}'} para personalização</li>
              <li>• A assinatura será adicionada automaticamente a todos os emails</li>
              <li>• As configurações são aplicadas imediatamente após salvar</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmailSettings;
import React, { useState, useRef } from 'react';
import { toast } from 'react-toastify';
import { sendDirectEmail } from '../services/api';
import HighlightedTextArea from './HighlightedTextArea';
import VariableHelper from './VariableHelper';

const DirectEmailSender = () => {
  const [formData, setFormData] = useState({
    to_email: '',
    to_name: '',
    subject: '',
    message: ''
  });
  const [sending, setSending] = useState(false);
  const subjectRef = useRef(null);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSend = async (e) => {
    e.preventDefault();
    
    if (!formData.to_email || !formData.subject || !formData.message) {
      toast.error('Email, assunto e mensagem são obrigatórios');
      return;
    }

    // Validação básica de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.to_email)) {
      toast.error('Email inválido');
      return;
    }

    try {
      setSending(true);
      const response = await sendDirectEmail({
        to_email: formData.to_email,
        to_name: formData.to_name,
        subject: formData.subject,
        message: formData.message
      });

      if (response.success) {
        toast.success(`Email enviado com sucesso para ${formData.to_email}!`);
        // Limpar formulário
        setFormData({
          to_email: '',
          to_name: '',
          subject: '',
          message: ''
        });
      } else {
        toast.error('Erro ao enviar email');
      }
    } catch (error) {
      console.error('Erro ao enviar email:', error);
      toast.error(`Erro ao enviar email: ${error.message}`);
    } finally {
      setSending(false);
    }
  };

  const handleClear = () => {
    setFormData({
      to_email: '',
      to_name: '',
      subject: '',
      message: ''
    });
    toast.info('Formulário limpo');
  };

  // Função para inserir variável no campo assunto
  const handleInsertSubjectVariable = (variableText) => {
    if (subjectRef.current) {
      const input = subjectRef.current;
      const start = input.selectionStart;
      const end = input.selectionEnd;
      const currentValue = formData.subject || '';
      
      const newValue = currentValue.substring(0, start) + variableText + currentValue.substring(end);
      
      handleInputChange('subject', newValue);
      
      // Restaurar posição do cursor após a inserção
      setTimeout(() => {
        const newPosition = start + variableText.length;
        input.setSelectionRange(newPosition, newPosition);
        input.focus();
      }, 0);
    }
  };

  return (
    <div>
      {/* Cabeçalho */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="text-2xl">📧</div>
          <h1 className="text-2xl font-bold text-gray-900">
            Envio Direto de Email
          </h1>
        </div>
        <p className="text-gray-600">
          Envie emails individuais diretamente para qualquer destinatário sem usar campanhas ou segmentos
        </p>
      </div>

      {/* Formulário de Envio */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <form onSubmit={handleSend} className="space-y-6">
          {/* Dados do Destinatário */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email do Destinatário *
              </label>
              <input
                type="email"
                value={formData.to_email}
                onChange={(e) => handleInputChange('to_email', e.target.value)}
                placeholder="exemplo@email.com"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nome do Destinatário
              </label>
              <input
                type="text"
                value={formData.to_name}
                onChange={(e) => handleInputChange('to_name', e.target.value)}
                placeholder="Nome (opcional)"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <p className="mt-1 text-xs text-gray-500">
                Se não informado, será usado o nome antes do @ no email
              </p>
            </div>
          </div>

          {/* Assunto */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Assunto do Email *
              </label>
              <VariableHelper onInsert={handleInsertSubjectVariable} />
            </div>
            <input
              ref={subjectRef}
              type="text"
              value={formData.subject}
              onChange={(e) => handleInputChange('subject', e.target.value)}
              placeholder="Digite o assunto do email (use {{variavel}} e {nome})"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
            {/* Preview do assunto com destaque */}
            {formData.subject && (
              <div className="mt-2 p-2 bg-gray-50 border border-gray-200 rounded text-sm">
                <span className="text-gray-600 text-xs">👁️ Preview: </span>
                <span 
                  dangerouslySetInnerHTML={{
                    __html: formData.subject
                      .replace(/\{\{([a-zA-Z_][a-zA-Z0-9_]*)\}\}/g, '<span style="color: #2563eb; font-weight: 600; background-color: #dbeafe; padding: 1px 3px; border-radius: 3px;">{{$1}}</span>')
                      .replace(/\{(nome|email)\}/g, '<span style="color: #059669; font-weight: 600; background-color: #d1fae5; padding: 1px 3px; border-radius: 3px;">{$1}</span>')
                  }}
                />
              </div>
            )}
          </div>

          {/* Mensagem */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Mensagem *
            </label>
            <HighlightedTextArea
              value={formData.message}
              onChange={(e) => handleInputChange('message', e.target.value)}
              placeholder="Digite sua mensagem aqui...&#10;&#10;Você pode usar:&#10;{nome} - Nome do destinatário&#10;{email} - Email do destinatário&#10;{{vencimento}} - Variáveis dinâmicas"
              rows={8}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
            <p className="mt-2 text-xs text-gray-500">
              💡 Use <code className="bg-gray-100 px-1 rounded">{'{nome}'}</code> e <code className="bg-gray-100 px-1 rounded">{'{email}'}</code> para dados do contato, 
              ou <code className="bg-blue-100 px-1 rounded">{'{{'}</code><code className="bg-blue-100 px-1 rounded">variavel</code><code className="bg-blue-100 px-1 rounded">{'}}'}</code> para variáveis dinâmicas
            </p>
          </div>

          {/* Botões de Ação */}
          <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-gray-200">
            <button
              type="submit"
              disabled={sending}
              className="flex-1 sm:flex-none px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors duration-200 flex items-center justify-center gap-2"
            >
              {sending ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Enviando...
                </>
              ) : (
                <>
                  🚀 Enviar Email
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleClear}
              disabled={sending}
              className="flex-1 sm:flex-none px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors duration-200"
            >
              🗑️ Limpar
            </button>
          </div>
        </form>
      </div>

      {/* Dicas e Informações */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Dicas de Personalização */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="text-blue-600 text-lg">💡</div>
            <div>
              <h3 className="font-medium text-blue-900 mb-2">Personalização</h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• <code className="bg-blue-100 px-1 rounded">{'{nome}'}</code> e <code className="bg-blue-100 px-1 rounded">{'{email}'}</code> - dados do destinatário</li>
                <li>• <code className="bg-blue-100 px-1 rounded">{'{{'}</code><code className="bg-white px-1 rounded">vencimento</code><code className="bg-blue-100 px-1 rounded">{'}}'}</code> - variáveis dinâmicas (configure na aba Variáveis 🔧)</li>
                <li>• HTML é suportado na mensagem</li>
                <li>• A assinatura configurada será adicionada automaticamente</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Informações Técnicas */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="text-green-600 text-lg">✅</div>
            <div>
              <h3 className="font-medium text-green-900 mb-2">Informações</h3>
              <ul className="text-sm text-green-800 space-y-1">
                <li>• Envio via AWS SES</li>
                <li>• Email do remetente configurado automaticamente</li>
                <li>• Suporte a HTML e texto simples</li>
                <li>• Não precisa cadastrar o destinatário</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DirectEmailSender;
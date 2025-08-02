import React, { useState } from 'react';
import { sendEmail, formatApiError } from '../services/api';
import { toast } from 'react-toastify';

const FormEmail = () => {
  // Estados do formulário
  const [formData, setFormData] = useState({
    subject: '',
    message: ''
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // Função para atualizar os campos do formulário
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Limpar erro do campo quando usuário digitar
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  // Validação client-side
  const validateForm = () => {
    const newErrors = {};

    if (!formData.subject.trim()) {
      newErrors.subject = 'Assunto é obrigatório';
    } else if (formData.subject.length > 100) {
      newErrors.subject = 'Assunto deve ter no máximo 100 caracteres';
    }

    if (!formData.message.trim()) {
      newErrors.message = 'Mensagem é obrigatória';
    } else if (formData.message.length > 5000) {
      newErrors.message = 'Mensagem deve ter no máximo 5000 caracteres';
    } else if (formData.message.length < 10) {
      newErrors.message = 'Mensagem deve ter pelo menos 10 caracteres';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Função para enviar o formulário
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Por favor, corrija os erros no formulário');
      return;
    }

    setIsLoading(true);

    try {
      const result = await sendEmail(formData);
      
      // Sucesso
      toast.success(`✅ Email enviado com sucesso! ID: ${result.messageId}`);
      
      // Limpar formulário
      setFormData({
        subject: '',
        message: ''
      });
      
      // Log para desenvolvimento
      console.log('Email enviado:', result);
      
    } catch (error) {
      const errorMessage = formatApiError(error);
      toast.error(`❌ Erro ao enviar email: ${errorMessage}`);
      console.error('Erro no envio:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Função para limpar o formulário
  const handleClear = () => {
    setFormData({
      subject: '',
      message: ''
    });
    setErrors({});
  };

  // Função para inserir template de email
  const insertTemplate = () => {
    const template = {
      subject: 'Notificação Importante',
      message: `Olá,

Esperamos que esta mensagem o encontre bem.

Este é um email de teste enviado através do nosso sistema de disparador de emails. Estamos testando a funcionalidade de envio via AWS SNS.

Principais recursos do sistema:
• Envio rápido e confiável
• Interface amigável
• Integração com AWS SNS
• Deploy automatizado via Netlify

Se você recebeu este email, significa que nosso sistema está funcionando perfeitamente!

Atenciosamente,
Equipe de Desenvolvimento`
    };
    
    setFormData(template);
    toast.info('📝 Template inserido! Você pode editar conforme necessário.');
  };

  return (
    <div className="card max-w-2xl mx-auto fade-in">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          📧 Enviar Email
        </h2>
        <button
          type="button"
          onClick={insertTemplate}
          className="btn-secondary text-sm"
          disabled={isLoading}
        >
          📝 Usar Template
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Campo Assunto */}
        <div>
          <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-2">
            Assunto *
          </label>
          <input
            type="text"
            id="subject"
            name="subject"
            value={formData.subject}
            onChange={handleInputChange}
            className={`input-field ${errors.subject ? 'border-red-500 focus:ring-red-500' : ''}`}
            placeholder="Digite o assunto do email..."
            maxLength={100}
            disabled={isLoading}
          />
          {errors.subject && (
            <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
              ⚠️ {errors.subject}
            </p>
          )}
          <p className="mt-1 text-xs text-gray-500">
            {formData.subject.length}/100 caracteres
          </p>
        </div>

        {/* Campo Mensagem */}
        <div>
          <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
            Mensagem *
          </label>
          <textarea
            id="message"
            name="message"
            value={formData.message}
            onChange={handleInputChange}
            rows={8}
            className={`input-field resize-y ${errors.message ? 'border-red-500 focus:ring-red-500' : ''}`}
            placeholder="Digite a mensagem do email...&#10;&#10;Dica: Use quebras de linha para melhor formatação."
            maxLength={5000}
            disabled={isLoading}
          />
          {errors.message && (
            <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
              ⚠️ {errors.message}
            </p>
          )}
          <p className="mt-1 text-xs text-gray-500">
            {formData.message.length}/5000 caracteres
          </p>
        </div>

        {/* Botões de Ação */}
        <div className="flex gap-4 pt-4">
          <button
            type="submit"
            disabled={isLoading || !formData.subject.trim() || !formData.message.trim()}
            className="btn-primary flex-1 flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full spinner"></div>
                Enviando...
              </>
            ) : (
              <>
                📤 Enviar Email
              </>
            )}
          </button>
          
          <button
            type="button"
            onClick={handleClear}
            disabled={isLoading}
            className="btn-secondary"
          >
            🗑️ Limpar
          </button>
        </div>
      </form>

      {/* Informações Adicionais */}
      <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <h3 className="text-sm font-medium text-blue-800 mb-2">ℹ️ Informações Importantes:</h3>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• Os emails serão enviados para todos os assinantes do tópico SNS</li>
          <li>• Certifique-se de que as configurações AWS estão corretas</li>
          <li>• O envio pode levar alguns segundos para ser processado</li>
          <li>• Verifique a pasta de spam caso não receba o email</li>
        </ul>
      </div>
    </div>
  );
};

export default FormEmail;
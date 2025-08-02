import React, { useState, useEffect } from 'react';
import { createTemplate, getTemplates, getTemplate, updateTemplate, deleteTemplate, validateTemplate, formatApiError } from '../services/api';
import HighlightedTextArea from './HighlightedTextArea';

// Sistema de notificação sem toast
const notify = {
  error: (msg) => {
    console.error('❌ Erro:', msg);
    alert(`❌ Erro: ${msg}`);
  },
  success: (msg) => {
    console.log('✅ Sucesso:', msg);
    alert(`✅ ${msg}`);
  },
  info: (msg) => {
    console.log('ℹ️ Info:', msg);
    alert(`ℹ️ ${msg}`);
  }
};

const TemplateManagerSimple = () => {
  console.log('TemplateManagerSimple render');
  
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [viewingTemplate, setViewingTemplate] = useState(null);
  const [formData, setFormData] = useState({
    nome: '',
    html_content: ''
  });
  const [errors, setErrors] = useState({});
  const [validation, setValidation] = useState({ isValid: true, errors: [], warnings: [] });

  // Carregar templates ao montar o componente
  useEffect(() => {
    console.log('useEffect: loading templates');
    loadTemplates();
  }, []);

  // Validar template sempre que o conteúdo mudar
  useEffect(() => {
    if (formData.html_content) {
      const validationResult = validateTemplate(formData.html_content);
      setValidation(validationResult);
    }
  }, [formData.html_content]);

  // Função para carregar templates
  const loadTemplates = async () => {
    console.log('loadTemplates called');
    setLoading(true);
    try {
      const response = await getTemplates();
      console.log('Templates loaded:', response);
      setTemplates(response.data || []);
    } catch (error) {
      console.error('Erro ao carregar templates:', error);
      notify.error(`Erro ao carregar templates: ${formatApiError(error)}`);
    } finally {
      setLoading(false);
    }
  };

  // Atualizar campos do formulário
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Limpar erro do campo
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  // Validação do formulário
  const validateForm = () => {
    const newErrors = {};

    if (!formData.nome.trim()) {
      newErrors.nome = 'Nome é obrigatório';
    }

    if (!formData.html_content.trim()) {
      newErrors.html_content = 'Conteúdo HTML é obrigatório';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0 && validation.isValid;
  };

  // Função para visualizar template
  const handleViewTemplate = async (templateId) => {
    try {
      setLoading(true);
      const response = await getTemplate(templateId);
      if (response.success) {
        setViewingTemplate(response.data);
      } else {
        notify.error('Erro ao carregar template para visualização');
      }
    } catch (error) {
      console.error('Erro ao carregar template:', error);
      notify.error(`Erro ao carregar template: ${formatApiError(error)}`);
    } finally {
      setLoading(false);
    }
  };

  // Função para iniciar edição de template
  const handleEditTemplate = async (templateId) => {
    try {
      setLoading(true);
      const response = await getTemplate(templateId);
      if (response.success) {
        setEditingTemplate(response.data);
        setFormData({
          nome: response.data.nome,
          html_content: response.data.html_content
        });
        setShowForm(true);
        setPreviewMode(false);
      } else {
        notify.error('Erro ao carregar template para edição');
      }
    } catch (error) {
      console.error('Erro ao carregar template:', error);
      notify.error(`Erro ao carregar template: ${formatApiError(error)}`);
    } finally {
      setLoading(false);
    }
  };

  // Função para salvar template (criar ou atualizar)
  const handleSaveTemplate = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      notify.error('Por favor, corrija os erros no formulário');
      return;
    }

    setLoading(true);
    try {
      if (editingTemplate) {
        // Atualizar template existente
        const response = await updateTemplate(editingTemplate.id, formData);
        if (response.success) {
          notify.success('Template atualizado com sucesso!');
        } else {
          notify.error('Erro ao atualizar template');
        }
      } else {
        // Criar novo template
        await createTemplate(formData);
        notify.success('Template criado com sucesso!');
      }
      
      // Limpar formulário e estados
      setFormData({ nome: '', html_content: '' });
      setEditingTemplate(null);
      setShowForm(false);
      setPreviewMode(false);
      
      // Recarregar lista de templates
      await loadTemplates();
      
    } catch (error) {
      const errorMessage = formatApiError(error);
      const action = editingTemplate ? 'atualizar' : 'criar';
      notify.error(`Erro ao ${action} template: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  // Função para deletar template
  const handleDeleteTemplate = async (templateId, templateName) => {
    if (!window.confirm(`Tem certeza que deseja deletar o template "${templateName}"?\n\nEsta ação não pode ser desfeita.`)) {
      return;
    }

    try {
      setLoading(true);
      const response = await deleteTemplate(templateId);
      if (response.success) {
        notify.success(`Template "${templateName}" deletado com sucesso!`);
        await loadTemplates();
      } else {
        notify.error('Erro ao deletar template');
      }
    } catch (error) {
      console.error('Erro ao deletar template:', error);
      notify.error(`Erro ao deletar template: ${formatApiError(error)}`);
    } finally {
      setLoading(false);
    }
  };

  // Função para cancelar edição
  const handleCancelEdit = () => {
    setEditingTemplate(null);
    setShowForm(false);
    setPreviewMode(false);
    setFormData({ nome: '', html_content: '' });
    setErrors({});
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            📄 Gerenciar Templates (Versão Simples)
          </h2>
          <p className="text-gray-600 mt-1">
            Crie e gerencie templates de email personalizados
          </p>
        </div>
        
        <button
          onClick={() => {
            if (showForm) {
              handleCancelEdit();
            } else {
              setShowForm(true);
            }
          }}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 transition-colors"
          disabled={loading}
        >
          {showForm ? '❌ Cancelar' : '➕ Novo Template'}
        </button>
      </div>

      {/* Formulário básico para criar template */}
      {showForm && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            {editingTemplate ? '✏️ Editar Template' : '➕ Criar Novo Template'}
          </h3>
          
          <form onSubmit={handleSaveTemplate} className="space-y-4">
            {/* Nome do Template */}
            <div>
              <label htmlFor="nome" className="block text-sm font-medium text-gray-700 mb-2">
                Nome do Template *
              </label>
              <input
                type="text"
                id="nome"
                name="nome"
                value={formData.nome}
                onChange={handleInputChange}
                className={`w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.nome ? 'border-red-500' : ''}`}
                placeholder="Ex: Newsletter Semanal, Promoção Black Friday..."
                disabled={loading}
              />
              {errors.nome && (
                <p className="mt-1 text-sm text-red-600">⚠️ {errors.nome}</p>
              )}
            </div>

            {/* Conteúdo HTML */}
            <div>
              <label htmlFor="html_content" className="block text-sm font-medium text-gray-700 mb-2">
                Conteúdo HTML *
              </label>
              <textarea
                id="html_content"
                name="html_content"
                value={formData.html_content}
                onChange={handleInputChange}
                rows={8}
                className={`w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm ${errors.html_content ? 'border-red-500' : ''}`}
                placeholder="Cole ou digite o HTML do seu template aqui..."
                disabled={loading}
              />
              {errors.html_content && (
                <p className="mt-1 text-sm text-red-600">⚠️ {errors.html_content}</p>
              )}
            </div>

            {/* Botões */}
            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                disabled={loading || !validation.isValid}
                className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {loading ? (
                  'Salvando...'
                ) : (
                  editingTemplate ? '💾 Salvar Alterações' : '✅ Criar Template'
                )}
              </button>
              
              <button
                type="button"
                onClick={handleCancelEdit}
                disabled={loading}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 disabled:opacity-50 transition-colors"
              >
                ❌ Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lista de templates */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800">📋 Templates Criados</h3>
          <button
            onClick={loadTemplates}
            disabled={loading}
            className="text-blue-600 hover:text-blue-800 text-sm"
          >
            {loading ? 'Carregando...' : '🔄 Atualizar'}
          </button>
        </div>

        {loading && templates.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-600">Carregando templates...</p>
          </div>
        ) : templates.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-6xl mb-4">📄</div>
            <p className="text-gray-600 mb-4">Nenhum template encontrado</p>
            <button
              onClick={() => setShowForm(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              ➕ Criar Primeiro Template
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {templates.map((template) => (
              <div
                key={template.id}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <h4 className="font-semibold text-gray-800 mb-2">{template.nome}</h4>
                <p className="text-sm text-gray-600 mb-3">
                  Criado em {new Date(template.created_at).toLocaleDateString('pt-BR')}
                </p>
                
                <div className="flex gap-2 flex-wrap">
                  <button
                    className="text-blue-600 hover:text-blue-800 text-sm hover:bg-blue-50 px-2 py-1 rounded transition-colors"
                    onClick={() => handleViewTemplate(template.id)}
                    disabled={loading}
                  >
                    👁️ Visualizar
                  </button>
                  <button
                    className="text-green-600 hover:text-green-800 text-sm hover:bg-green-50 px-2 py-1 rounded transition-colors"
                    onClick={() => handleEditTemplate(template.id)}
                    disabled={loading}
                  >
                    ✏️ Editar
                  </button>
                  <button
                    className="text-red-600 hover:text-red-800 text-sm hover:bg-red-50 px-2 py-1 rounded transition-colors"
                    onClick={() => handleDeleteTemplate(template.id, template.nome)}
                    disabled={loading}
                  >
                    🗑️ Excluir
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal de Visualização Simples */}
      {viewingTemplate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  👁️ Visualizar Template
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  <strong>{viewingTemplate.nome}</strong>
                </p>
              </div>
              <button
                onClick={() => setViewingTemplate(null)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">📄 Preview</h3>
                  <div className="border border-gray-300 rounded-lg p-4 bg-white max-h-96 overflow-y-auto">
                    <div 
                      dangerouslySetInnerHTML={{ 
                        __html: viewingTemplate.html_content
                          .replace(/\{nome\}/g, 'João Silva')
                          .replace(/\{email\}/g, 'joao@exemplo.com')
                      }} 
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-between">
              <button
                onClick={() => {
                  setViewingTemplate(null);
                  handleEditTemplate(viewingTemplate.id);
                }}
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
              >
                ✏️ Editar Template
              </button>
              
              <button
                onClick={() => setViewingTemplate(null)}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 transition-colors"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TemplateManagerSimple;
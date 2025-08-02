import React, { useState, useEffect } from 'react';
import { addContact, getContacts, formatApiError } from '../services/api';
import { toast } from 'react-toastify';
import ContactVariableEditor from './ContactVariableEditor';

const ContactManager = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    nome: '',
    segmento: 'geral'
  });
  const [errors, setErrors] = useState({});
  const [showForm, setShowForm] = useState(false);
  const [variableEditor, setVariableEditor] = useState({ isOpen: false, contactEmail: '' });

  // Carregar contatos ao montar o componente
  useEffect(() => {
    loadContacts();
  }, []);

  // Função para carregar contatos
  const loadContacts = async () => {
    setLoading(true);
    try {
      const response = await getContacts();
      setContacts(response.data || []);
    } catch (error) {
      console.error('Erro ao carregar contatos:', error);
      toast.error(`Erro ao carregar contatos: ${formatApiError(error)}`);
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

    if (!formData.email.trim()) {
      newErrors.email = 'Email é obrigatório';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email inválido';
    }

    if (!formData.segmento.trim()) {
      newErrors.segmento = 'Segmento é obrigatório';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Submeter formulário
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Por favor, corrija os erros no formulário');
      return;
    }

    setLoading(true);
    try {
      await addContact(formData);
      toast.success('✅ Contato adicionado com sucesso!');
      
      // Limpar formulário
      setFormData({
        email: '',
        nome: '',
        segmento: 'geral'
      });
      
      // Recarregar lista de contatos
      await loadContacts();
      setShowForm(false);
      
    } catch (error) {
      const errorMessage = formatApiError(error);
      toast.error(`❌ Erro ao adicionar contato: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenVariableEditor = (contactEmail) => {
    console.log('handleOpenVariableEditor called with:', contactEmail);
    try {
      setVariableEditor({ isOpen: true, contactEmail });
      console.log('Variable editor state set successfully');
    } catch (error) {
      console.error('Error setting variable editor state:', error);
      toast.error('Erro ao abrir editor de variáveis');
    }
  };

  const handleCloseVariableEditor = () => {
    setVariableEditor({ isOpen: false, contactEmail: '' });
  };

  const handleVariablesSaved = () => {
    // Recarregar contatos para mostrar atualização
    loadContacts();
  };

  // Estatísticas dos contatos
  const getStats = () => {
    const total = contacts.length;
    const segments = {};
    
    contacts.forEach(contact => {
      segments[contact.segmento] = (segments[contact.segmento] || 0) + 1;
    });

    return { total, segments };
  };

  const stats = getStats();

  return (
    <div className="space-y-6">
      {/* Header com estatísticas */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            👥 Gerenciar Contatos
          </h2>
          <p className="text-gray-600 mt-1">
            Total: {stats.total} contatos
          </p>
        </div>
        
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn-primary flex items-center gap-2"
          disabled={loading}
        >
          {showForm ? '❌ Cancelar' : '➕ Novo Contato'}
        </button>
      </div>

      {/* Estatísticas por segmento */}
      {Object.keys(stats.segments).length > 0 && (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-800 mb-3">📊 Por Segmento</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(stats.segments).map(([segmento, count]) => (
              <div key={segmento} className="text-center p-3 bg-blue-50 rounded-lg">
                <div className="text-xl font-bold text-blue-600">{count}</div>
                <div className="text-sm text-blue-700 capitalize">{segmento}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Formulário para adicionar contato */}
      {showForm && (
        <div className="card fade-in">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">➕ Adicionar Novo Contato</h3>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email *
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={`input-field ${errors.email ? 'border-red-500' : ''}`}
                  placeholder="contato@exemplo.com"
                  disabled={loading}
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-red-600">⚠️ {errors.email}</p>
                )}
              </div>

              {/* Nome */}
              <div>
                <label htmlFor="nome" className="block text-sm font-medium text-gray-700 mb-2">
                  Nome
                </label>
                <input
                  type="text"
                  id="nome"
                  name="nome"
                  value={formData.nome}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="Nome do contato (opcional)"
                  disabled={loading}
                />
              </div>
            </div>

            {/* Segmento */}
            <div>
              <label htmlFor="segmento" className="block text-sm font-medium text-gray-700 mb-2">
                Segmento *
              </label>
              <select
                id="segmento"
                name="segmento"
                value={formData.segmento}
                onChange={handleInputChange}
                className={`input-field ${errors.segmento ? 'border-red-500' : ''}`}
                disabled={loading}
              >
                <option value="geral">Geral</option>
                <option value="newsletter">Newsletter</option>
                <option value="vip">VIP</option>
                <option value="promocional">Promocional</option>
                <option value="transacional">Transacional</option>
              </select>
              {errors.segmento && (
                <p className="mt-1 text-sm text-red-600">⚠️ {errors.segmento}</p>
              )}
            </div>

            {/* Botões */}
            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                disabled={loading}
                className="btn-primary flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full spinner"></div>
                    Adicionando...
                  </>
                ) : (
                  '✅ Adicionar Contato'
                )}
              </button>
              
              <button
                type="button"
                onClick={() => setShowForm(false)}
                disabled={loading}
                className="btn-secondary"
              >
                ❌ Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lista de contatos */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800">📋 Lista de Contatos</h3>
          <button
            onClick={loadContacts}
            disabled={loading}
            className="text-blue-600 hover:text-blue-800 text-sm flex items-center gap-1"
          >
            {loading ? (
              <>
                <div className="w-3 h-3 border-2 border-blue-600 border-t-transparent rounded-full spinner"></div>
                Carregando...
              </>
            ) : (
              <>🔄 Atualizar</>
            )}
          </button>
        </div>

        {loading && contacts.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full spinner mx-auto mb-4"></div>
            <p className="text-gray-600">Carregando contatos...</p>
          </div>
        ) : contacts.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-6xl mb-4">📭</div>
            <p className="text-gray-600 mb-4">Nenhum contato encontrado</p>
            <button
              onClick={() => setShowForm(true)}
              className="btn-primary"
            >
              ➕ Adicionar Primeiro Contato
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Email</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Nome</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Segmento</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Status</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Criado em</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Ações</th>
                </tr>
              </thead>
              <tbody>
                {contacts.map((contact) => (
                  <tr key={contact.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-900">{contact.email}</td>
                    <td className="py-3 px-4 text-gray-700">{contact.nome || '-'}</td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 capitalize">
                        {contact.segmento}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        contact.opt_in 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {contact.opt_in ? '✅ Ativo' : '❌ Inativo'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-500">
                      {new Date(contact.created_at).toLocaleDateString('pt-BR')}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => handleOpenVariableEditor(contact.email)}
                        className="inline-flex items-center px-2 py-1 text-xs font-medium text-blue-700 bg-blue-100 rounded hover:bg-blue-200 transition-colors"
                        title="Configurar variáveis específicas"
                      >
                        🔧 Variáveis
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Editor de Variáveis do Contato */}
      <ContactVariableEditor
        contactEmail={variableEditor.contactEmail}
        isOpen={variableEditor.isOpen}
        onClose={handleCloseVariableEditor}
        onSave={handleVariablesSaved}
      />
    </div>
  );
};

export default ContactManager;
import React, { useState, useEffect } from 'react';

// Sistema de notificação funcional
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

const ContactVariableEditor = ({ contactEmail, isOpen, onClose, onSave }) => {
  console.log('ContactVariableEditor render:', { contactEmail, isOpen });
  
  const [variables, setVariables] = useState({});
  const [universalVariables, setUniversalVariables] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newVar, setNewVar] = useState({ name: '', value: '' });

  // Defensive check for required props
  if (isOpen && !contactEmail) {
    console.error('ContactVariableEditor: contactEmail is required when isOpen is true');
    return null;
  }

  if (isOpen && !onClose) {
    console.error('ContactVariableEditor: onClose callback is required');
    return null;
  }

  // Funções da API
  const getContactVariables = async (email) => {
    try {
      // Adicionar timestamp para evitar cache
      const timestamp = new Date().getTime();
      const url = `/api/contacts/${encodeURIComponent(email)}/variables?t=${timestamp}`;
      console.log(`🌐 Fazendo GET para: ${url}`);
      
      const response = await fetch(url, {
        cache: 'no-store'
      });
      
      console.log(`📡 Response status: ${response.status}`);
      console.log(`📡 Response headers:`, Object.fromEntries(response.headers.entries()));
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`❌ Response error text:`, errorText);
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const responseText = await response.text();
        console.error(`❌ Expected JSON but got:`, responseText.substring(0, 200));
        throw new Error(`Servidor retornou HTML em vez de JSON. Verifique se o backend está rodando.`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('getContactVariables error:', error);
      throw new Error(`Erro ao carregar variáveis: ${error.message}`);
    }
  };

  const updateContactVariables = async (email, variables) => {
    console.log(`🔄 updateContactVariables chamada para ${email}:`, variables);
    
    try {
      const payload = { variables };
      const url = `/api/contacts/${encodeURIComponent(email)}/variables`;
      console.log(`📤 Fazendo PUT para: ${url}`);
      console.log(`📤 Enviando payload:`, payload);
      
      const response = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      console.log(`📡 Response status: ${response.status}`);
      console.log(`📡 Response headers:`, Object.fromEntries(response.headers.entries()));
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`❌ PUT Response error text:`, errorText);
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const responseText = await response.text();
        console.error(`❌ Expected JSON but got:`, responseText.substring(0, 200));
        throw new Error(`Servidor retornou HTML em vez de JSON na operação de salvamento.`);
      }
      
      const data = await response.json();
      console.log(`📥 Response data:`, data);
      return data;
    } catch (error) {
      console.error('updateContactVariables error:', error);
      throw new Error(`Erro ao salvar variáveis: ${error.message}`);
    }
  };

  const deleteContactVariables = async (email) => {
    try {
      const response = await fetch(`/api/contacts/${encodeURIComponent(email)}/variables`, {
        method: 'DELETE'
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('deleteContactVariables error:', error);
      throw new Error(`Erro ao deletar variáveis: ${error.message}`);
    }
  };

  useEffect(() => {
    if (isOpen && contactEmail) {
      // Limpar estado anterior antes de carregar novos dados
      setVariables({});
      setUniversalVariables({});
      setNewVar({ name: '', value: '' });
      
      loadContactVariables();
    } else if (!isOpen) {
      // Limpar estado quando modal é fechado
      console.log('🧹 Limpando estado do modal');
      setVariables({});
      setUniversalVariables({});
      setNewVar({ name: '', value: '' });
      setLoading(false);
      setSaving(false);
    }
  }, [isOpen, contactEmail]);

  const loadContactVariables = async () => {
    if (!contactEmail) {
      console.error('loadContactVariables: contactEmail is missing');
      return;
    }
    
    console.log(`🔄 Carregando variáveis para contato: ${contactEmail}`);
    
    try {
      setLoading(true);
      const response = await getContactVariables(contactEmail);
      
      console.log(`📥 Resposta da API para ${contactEmail}:`, response);
      
      if (response && response.success) {
        console.log(`✅ Variáveis específicas de ${contactEmail}:`, response.variables);
        console.log(`🌍 Variáveis universais:`, response.universalVariables);
        
        setVariables(response.variables || {});
        setUniversalVariables(response.universalVariables || {});
      } else {
        console.error('loadContactVariables: API returned error', response);
        notify.error(response?.error || 'Erro ao carregar variáveis do contato');
      }
    } catch (error) {
      console.error('loadContactVariables error:', error);
      notify.error(`Erro ao carregar variáveis: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleAddVariable = () => {
    if (!newVar.name.trim() || !newVar.value.trim()) {
      notify.error('Nome e valor são obrigatórios');
      return;
    }

    // Validar nome da variável
    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(newVar.name.trim())) {
      notify.error('Nome deve conter apenas letras, números e underscore, começando com letra');
      return;
    }

    setVariables(prev => ({
      ...prev,
      [newVar.name.trim()]: newVar.value.trim()
    }));

    setNewVar({ name: '', value: '' });
    notify.success(`Variável '${newVar.name}' adicionada!`);
  };

  const handleUpdateVariable = (name, value) => {
    setVariables(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleDeleteVariable = (name) => {
    if (!window.confirm(`Remover variável '${name}' deste contato?`)) {
      return;
    }

    setVariables(prev => {
      const updated = { ...prev };
      delete updated[name];
      return updated;
    });

    notify.success(`Variável '${name}' removida!`);
  };

  const handleSave = async () => {
    console.log(`💾 BOTÃO SALVAR CLICADO! Dados atuais:`);
    console.log(`   Email: ${contactEmail}`);
    console.log(`   Variáveis no estado:`, variables);
    console.log(`   Quantidade de variáveis:`, Object.keys(variables).length);
    
    if (Object.keys(variables).length === 0) {
      console.log(`⚠️ Nenhuma variável para salvar`);
      notify.info(`Nenhuma variável específica para salvar`);
      return;
    }
    
    try {
      setSaving(true);
      const response = await updateContactVariables(contactEmail, variables);
      
      console.log(`📤 Resposta do save para ${contactEmail}:`, response);
      
      if (response.success) {
        console.log(`✅ Variáveis salvas com sucesso para ${contactEmail}`);
        notify.success(`Variáveis salvas para ${contactEmail}!`);
        if (onSave) onSave();
        onClose();
      } else {
        console.error(`❌ Erro ao salvar para ${contactEmail}:`, response.error);
        notify.error(response.error);
      }
    } catch (error) {
      console.error(`❌ Exceção ao salvar para ${contactEmail}:`, error);
      notify.error(`Erro ao salvar: ${error.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleResetToUniversal = async () => {
    if (!window.confirm('Remover todas as variáveis específicas e usar apenas as universais?')) {
      return;
    }

    try {
      setSaving(true);
      const response = await deleteContactVariables(contactEmail);
      if (response.success) {
        setVariables({});
        notify.success('Variáveis específicas removidas! Contato usará variáveis universais.');
      } else {
        notify.error(response.error);
      }
    } catch (error) {
      notify.error(`Erro ao resetar: ${error.message}`);
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) {
    console.log('ContactVariableEditor: not open, returning null');
    return null;
  }

  console.log('ContactVariableEditor: rendering modal');

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Cabeçalho */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                🔧 Variáveis Específicas
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Configurar variáveis para: <strong>{contactEmail}</strong>
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              ×
            </button>
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">Carregando variáveis...</p>
          </div>
        ) : (
          <div className="p-6 space-y-6">
            {/* Explicação */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <div className="text-blue-600 text-lg">💡</div>
                <div className="text-sm text-blue-800">
                  <p className="font-medium mb-1">Como funciona:</p>
                  <ul className="space-y-1">
                    <li>• Variáveis específicas têm <strong>prioridade</strong> sobre as universais</li>
                    <li>• Se não definir aqui, usará o valor universal</li>
                    <li>• Exemplo: <code className="bg-blue-100 px-1 rounded">{'{{vencimento}}'}</code> pode ser diferente para cada contato</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Adicionar Nova Variável */}
            <div className="border border-gray-200 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-3">➕ Adicionar Variável Específica</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={newVar.name}
                  onChange={(e) => setNewVar(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="nome_variavel"
                  className="px-3 py-2 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500 focus:border-transparent"
                />
                <input
                  type="text"
                  value={newVar.value}
                  onChange={(e) => setNewVar(prev => ({ ...prev, value: e.target.value }))}
                  placeholder="valor específico"
                  className="px-3 py-2 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  onClick={handleAddVariable}
                  className="px-4 py-2 bg-green-600 text-white rounded text-sm hover:bg-green-700 transition-colors"
                >
                  ➕ Adicionar
                </button>
              </div>
            </div>

            {/* Lista de Variáveis Específicas */}
            <div className="border border-gray-200 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-3">
                📋 Variáveis Específicas ({Object.keys(variables).length})
              </h3>
              
              {Object.keys(variables).length === 0 ? (
                <div className="text-center py-6 text-gray-500">
                  <div className="text-2xl mb-2">📝</div>
                  <p>Nenhuma variável específica configurada</p>
                  <p className="text-xs">Este contato usará apenas as variáveis universais</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {Object.entries(variables).map(([name, value]) => (
                    <div key={name} className="flex items-center gap-3 p-3 bg-gray-50 rounded">
                      <div className="font-mono text-sm bg-orange-100 text-orange-700 px-2 py-1 rounded">
                        {'{{'}{name}{'}}'}
                      </div>
                      <input
                        type="text"
                        value={value}
                        onChange={(e) => handleUpdateVariable(name, e.target.value)}
                        className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500 focus:border-transparent"
                      />
                      <button
                        onClick={() => handleDeleteVariable(name)}
                        className="px-2 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
                      >
                        🗑️
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Variáveis Universais (Reference) */}
            {Object.keys(universalVariables).length > 0 && (
              <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                <h3 className="font-medium text-gray-700 mb-3">
                  🌍 Variáveis Universais (usadas quando não há específica)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                  {Object.entries(universalVariables).map(([name, value]) => (
                    <div key={name} className="flex items-center gap-2">
                      <code className="bg-blue-100 text-blue-700 px-1 rounded text-xs">
                        {'{{'}{name}{'}}'}
                      </code>
                      <span className="text-gray-600 truncate" title={value}>
                        {value}
                      </span>
                      {variables[name] && (
                        <span className="text-orange-600 text-xs font-medium">
                          ⚠️ SOBRESCRITA
                        </span>
                      )}
                    </div>
                  ))}
                </div>
                <div className="mt-2 text-xs text-gray-500">
                  💡 Para este contato (<strong>{contactEmail}</strong>), apenas as variáveis específicas acima terão prioridade.
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 flex justify-between">
          <button
            onClick={handleResetToUniversal}
            disabled={saving}
            className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 disabled:opacity-50 transition-colors text-sm"
          >
            🔄 Usar Apenas Universais
          </button>
          
          <div className="flex gap-3">
            <button
              onClick={onClose}
              disabled={saving}
              className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 disabled:opacity-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center gap-2"
            >
              {saving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Salvando...
                </>
              ) : (
                <>
                  💾 Salvar Variáveis
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactVariableEditor;
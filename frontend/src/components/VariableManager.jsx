import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

const VariableManager = () => {
  const [variables, setVariables] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newVar, setNewVar] = useState({ name: '', value: '' });
  const [editingVar, setEditingVar] = useState(null);

  // Funções da API
  const getVariables = async () => {
    try {
      const response = await fetch('/api/variables');
      const data = await response.json();
      return data;
    } catch (error) {
      throw new Error('Erro de conexão');
    }
  };

  const saveVariable = async (name, value) => {
    try {
      const response = await fetch('/api/variables', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, value })
      });
      const data = await response.json();
      return data;
    } catch (error) {
      throw new Error('Erro de conexão');
    }
  };

  const updateMultipleVariables = async (variablesObj) => {
    try {
      const response = await fetch('/api/variables', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ variables: variablesObj })
      });
      const data = await response.json();
      return data;
    } catch (error) {
      throw new Error('Erro de conexão');
    }
  };

  const deleteVariable = async (name) => {
    try {
      const response = await fetch(`/api/variables/${name}`, {
        method: 'DELETE'
      });
      const data = await response.json();
      return data;
    } catch (error) {
      throw new Error('Erro de conexão');
    }
  };

  const resetVariables = async () => {
    try {
      const response = await fetch('/api/variables/reset', {
        method: 'POST'
      });
      const data = await response.json();
      return data;
    } catch (error) {
      throw new Error('Erro de conexão');
    }
  };

  useEffect(() => {
    loadVariables();
  }, []);

  const loadVariables = async () => {
    try {
      setLoading(true);
      const response = await getVariables();
      if (response.success) {
        setVariables(response.variables);
      } else {
        toast.error('Erro ao carregar variáveis');
      }
    } catch (error) {
      console.error('Erro ao carregar variáveis:', error);
      toast.error('Erro ao carregar variáveis');
    } finally {
      setLoading(false);
    }
  };

  const handleAddVariable = async () => {
    if (!newVar.name.trim() || !newVar.value.trim()) {
      toast.error('Nome e valor são obrigatórios');
      return;
    }

    // Validar nome da variável
    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(newVar.name.trim())) {
      toast.error('Nome deve conter apenas letras, números e underscore, começando com letra');
      return;
    }

    try {
      setSaving(true);
      const response = await saveVariable(newVar.name.trim(), newVar.value.trim());
      if (response.success) {
        setVariables(response.variables);
        setNewVar({ name: '', value: '' });
        toast.success(`Variável '${newVar.name}' adicionada com sucesso!`);
      } else {
        toast.error(response.error);
      }
    } catch (error) {
      toast.error(`Erro ao adicionar variável: ${error.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleEditVariable = (name) => {
    setEditingVar({ name, value: variables[name] });
  };

  const handleSaveEdit = async () => {
    if (!editingVar.value.trim()) {
      toast.error('Valor é obrigatório');
      return;
    }

    try {
      setSaving(true);
      const response = await saveVariable(editingVar.name, editingVar.value.trim());
      if (response.success) {
        setVariables(response.variables);
        setEditingVar(null);
        toast.success(`Variável '${editingVar.name}' atualizada!`);
      } else {
        toast.error(response.error);
      }
    } catch (error) {
      toast.error(`Erro ao atualizar variável: ${error.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteVariable = async (name) => {
    if (!window.confirm(`Tem certeza que deseja deletar a variável '${name}'?`)) {
      return;
    }

    try {
      setSaving(true);
      const response = await deleteVariable(name);
      if (response.success) {
        setVariables(response.variables);
        toast.success(`Variável '${name}' deletada!`);
      } else {
        toast.error(response.error);
      }
    } catch (error) {
      toast.error(`Erro ao deletar variável: ${error.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAll = async () => {
    try {
      setSaving(true);
      const response = await updateMultipleVariables(variables);
      if (response.success) {
        setVariables(response.variables);
        toast.success('Todas as variáveis foram salvas!');
      } else {
        toast.error(response.error);
      }
    } catch (error) {
      toast.error(`Erro ao salvar variáveis: ${error.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!window.confirm('Tem certeza que deseja resetar todas as variáveis para o padrão?')) {
      return;
    }

    try {
      setSaving(true);
      const response = await resetVariables();
      if (response.success) {
        setVariables(response.variables);
        toast.success('Variáveis resetadas para padrão!');
      } else {
        toast.error(response.error);
      }
    } catch (error) {
      toast.error(`Erro ao resetar variáveis: ${error.message}`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-gray-600">Carregando variáveis...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Cabeçalho */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="text-2xl">🔧</div>
          <h1 className="text-2xl font-bold text-gray-900">
            Variáveis Dinâmicas
          </h1>
        </div>
        <p className="text-gray-600">
          Gerencie variáveis personalizadas para usar em templates e emails. Use <code className="bg-gray-100 px-1 rounded">{'{{'}</code><code className="bg-blue-100 px-1 rounded">nome_variavel</code><code className="bg-gray-100 px-1 rounded">{'}}'}</code> nos seus textos.
        </p>
      </div>

      {/* Adicionar Nova Variável */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">
          ➕ Adicionar Nova Variável
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nome da Variável
            </label>
            <input
              type="text"
              value={newVar.name}
              onChange={(e) => setNewVar(prev => ({ ...prev, name: e.target.value }))}
              placeholder="ex: vencimento"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            />
            <p className="mt-1 text-xs text-gray-500">
              Apenas letras, números e underscore
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Valor
            </label>
            <input
              type="text"
              value={newVar.value}
              onChange={(e) => setNewVar(prev => ({ ...prev, value: e.target.value }))}
              placeholder="ex: 01/08/2025"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={handleAddVariable}
              disabled={saving}
              className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors duration-200 text-sm"
            >
              {saving ? 'Adicionando...' : '➕ Adicionar'}
            </button>
          </div>
        </div>
      </div>

      {/* Lista de Variáveis */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-medium text-gray-900">
            📋 Variáveis Existentes ({Object.keys(variables).length})
          </h2>
          <div className="flex gap-2">
            <button
              onClick={handleSaveAll}
              disabled={saving}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors duration-200 text-sm"
            >
              💾 Salvar Tudo
            </button>
            <button
              onClick={handleReset}
              disabled={saving}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors duration-200 text-sm"
            >
              🔄 Resetar
            </button>
          </div>
        </div>

        {Object.keys(variables).length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <div className="text-4xl mb-2">📝</div>
            <p>Nenhuma variável cadastrada ainda.</p>
            <p className="text-sm">Adicione sua primeira variável acima!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {Object.entries(variables).map(([name, value]) => (
              <div key={name} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">
                      Nome
                    </label>
                    <div className="font-mono text-sm bg-blue-100 px-2 py-1 rounded">
                      {'{{'}{name}{'}}'}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">
                      Valor
                    </label>
                    {editingVar && editingVar.name === name ? (
                      <input
                        type="text"
                        value={editingVar.value}
                        onChange={(e) => setEditingVar(prev => ({ ...prev, value: e.target.value }))}
                        className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500 focus:border-transparent"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSaveEdit();
                          if (e.key === 'Escape') setEditingVar(null);
                        }}
                      />
                    ) : (
                      <div 
                        className="text-sm bg-white px-2 py-1 rounded border cursor-pointer hover:bg-gray-50"
                        onClick={() => handleEditVariable(name)}
                      >
                        {value || <span className="text-gray-400">Clique para editar</span>}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  {editingVar && editingVar.name === name ? (
                    <>
                      <button
                        onClick={handleSaveEdit}
                        disabled={saving}
                        className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700 disabled:opacity-50"
                      >
                        ✓
                      </button>
                      <button
                        onClick={() => setEditingVar(null)}
                        className="px-3 py-1 bg-gray-600 text-white rounded text-sm hover:bg-gray-700"
                      >
                        ✕
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => handleEditVariable(name)}
                        className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => handleDeleteVariable(name)}
                        disabled={saving}
                        className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700 disabled:opacity-50"
                      >
                        🗑️
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Dicas de Uso */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="text-blue-600 text-lg">💡</div>
            <div>
              <h3 className="font-medium text-blue-900 mb-2">Como usar</h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Use <code className="bg-blue-100 px-1 rounded">{'{{'}</code><code className="bg-white px-1 rounded">vencimento</code><code className="bg-blue-100 px-1 rounded">{'}}'}</code> em templates</li>
                <li>• Use <code className="bg-blue-100 px-1 rounded">{'{{'}</code><code className="bg-white px-1 rounded">empresa</code><code className="bg-blue-100 px-1 rounded">{'}}'}</code> em assuntos</li>
                <li>• Use <code className="bg-blue-100 px-1 rounded">{'{{'}</code><code className="bg-white px-1 rounded">telefone</code><code className="bg-blue-100 px-1 rounded">{'}}'}</code> em mensagens</li>
                <li>• Funciona em campanhas e envio direto</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="text-green-600 text-lg">✅</div>
            <div>
              <h3 className="font-medium text-green-900 mb-2">Exemplos</h3>
              <ul className="text-sm text-green-800 space-y-1">
                <li>• <code className="bg-white px-1 rounded">vencimento</code>: "01/08/2025"</li>
                <li>• <code className="bg-white px-1 rounded">empresa</code>: "Minha Empresa"</li>
                <li>• <code className="bg-white px-1 rounded">telefone</code>: "(11) 99999-9999"</li>
                <li>• <code className="bg-white px-1 rounded">endereco</code>: "Rua das Flores, 123"</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VariableManager;
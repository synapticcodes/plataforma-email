import React, { useState, useEffect } from 'react';

const VariableHelper = ({ onInsert }) => {
  const [variables, setVariables] = useState({});
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);

  // Função para obter variáveis da API
  const getVariables = async () => {
    try {
      const response = await fetch('/api/variables');
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Erro ao carregar variáveis:', error);
      return { success: false, variables: {} };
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
      }
    } catch (error) {
      console.error('Erro ao carregar variáveis:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInsertVariable = (varName, isContact = false) => {
    const variableText = isContact ? `{${varName}}` : `{{${varName}}}`;
    if (onInsert) {
      onInsert(variableText);
    }
    setIsOpen(false);
  };

  const contactVariables = [
    { name: 'nome', description: 'Nome do destinatário' },
    { name: 'email', description: 'Email do destinatário' }
  ];

  if (loading) {
    return (
      <div className="text-xs text-gray-500">
        Carregando variáveis...
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200 transition-colors"
      >
        🔧 Inserir Variável {isOpen ? '▲' : '▼'}
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-1 w-80 bg-white border border-gray-200 rounded-lg shadow-lg z-10 max-h-64 overflow-y-auto">
          {/* Variáveis de Contato */}
          <div className="p-3 border-b border-gray-100">
            <h4 className="text-xs font-medium text-gray-700 mb-2">
              📧 Variáveis de Contato
            </h4>
            <div className="space-y-1">
              {contactVariables.map((variable) => (
                <button
                  key={variable.name}
                  onClick={() => handleInsertVariable(variable.name, true)}
                  className="w-full text-left px-2 py-1 rounded text-xs hover:bg-green-50 flex items-center justify-between"
                >
                  <div>
                    <code className="bg-green-100 text-green-700 px-1 rounded">
                      {'{' + variable.name + '}'}
                    </code>
                    <span className="ml-2 text-gray-600">{variable.description}</span>
                  </div>
                  <span className="text-gray-400">+</span>
                </button>
              ))}
            </div>
          </div>

          {/* Variáveis Dinâmicas */}
          <div className="p-3">
            <h4 className="text-xs font-medium text-gray-700 mb-2">
              🔧 Variáveis Dinâmicas
            </h4>
            {Object.keys(variables).length === 0 ? (
              <div className="text-xs text-gray-500 text-center py-2">
                Nenhuma variável configurada
                <br />
                <span className="text-blue-600">Configure na aba Variáveis 🔧</span>
              </div>
            ) : (
              <div className="space-y-1">
                {Object.entries(variables).map(([name, value]) => (
                  <button
                    key={name}
                    onClick={() => handleInsertVariable(name)}
                    className="w-full text-left px-2 py-1 rounded text-xs hover:bg-blue-50 flex items-center justify-between"
                  >
                    <div>
                      <code className="bg-blue-100 text-blue-700 px-1 rounded">
                        {'{' + '{' + name + '}' + '}'}
                      </code>
                      <span className="ml-2 text-gray-600 truncate" title={value}>
                        {value.length > 20 ? value.substring(0, 20) + '...' : value}
                      </span>
                    </div>
                    <span className="text-gray-400">+</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Botão para fechar */}
          <div className="p-2 border-t border-gray-100 text-center">
            <button
              onClick={() => setIsOpen(false)}
              className="text-xs text-gray-500 hover:text-gray-700"
            >
              Fechar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default VariableHelper;
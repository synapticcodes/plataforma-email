import React, { useRef } from 'react';
import VariableHelper from './VariableHelper';

const HighlightedTextArea = ({ 
  value, 
  onChange, 
  placeholder, 
  rows = 4, 
  className = '',
  ...props 
}) => {
  const textareaRef = useRef(null);
  // Função para destacar variáveis no texto para preview
  const highlightVariables = (text) => {
    if (!text) return '';
    
    let highlightedText = text;
    
    // Destacar variáveis dinâmicas {{variavel}} em azul
    highlightedText = highlightedText.replace(
      /\{\{([a-zA-Z_][a-zA-Z0-9_]*)\}\}/g,
      '<span style="color: #2563eb; font-weight: 600; background-color: #dbeafe; padding: 1px 3px; border-radius: 3px;">{{$1}}</span>'
    );
    
    // Destacar variáveis de contato {nome} e {email} em verde
    highlightedText = highlightedText.replace(
      /\{(nome|email)\}/g,
      '<span style="color: #059669; font-weight: 600; background-color: #d1fae5; padding: 1px 3px; border-radius: 3px;">{$1}</span>'
    );
    
    // Converter quebras de linha para <br>
    highlightedText = highlightedText.replace(/\n/g, '<br>');
    
    return highlightedText;
  };

  // Função para inserir variável na posição do cursor
  const handleInsertVariable = (variableText) => {
    if (textareaRef.current) {
      const textarea = textareaRef.current;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const currentValue = value || '';
      
      const newValue = currentValue.substring(0, start) + variableText + currentValue.substring(end);
      
      // Criar evento sintético para onChange
      const syntheticEvent = {
        target: {
          name: textarea.name,
          value: newValue
        }
      };
      
      onChange(syntheticEvent);
      
      // Restaurar posição do cursor após a inserção
      setTimeout(() => {
        const newPosition = start + variableText.length;
        textarea.setSelectionRange(newPosition, newPosition);
        textarea.focus();
      }, 0);
    }
  };

  return (
    <div className="space-y-3">
      {/* Cabeçalho com helper de variáveis */}
      <div className="flex items-center justify-between">
        <div></div>
        <VariableHelper onInsert={handleInsertVariable} />
      </div>
      
      {/* Textarea normal */}
      <textarea
        ref={textareaRef}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        className={className}
        {...props}
      />
      
      {/* Preview com destaque das variáveis */}
      {value && (
        <div className="border border-gray-200 rounded-lg p-3 bg-gray-50">
          <div className="text-xs font-medium text-gray-600 mb-2 flex items-center gap-2">
            👁️ Preview com destaque das variáveis:
          </div>
          <div 
            className="text-sm leading-relaxed"
            dangerouslySetInnerHTML={{
              __html: highlightVariables(value)
            }}
          />
        </div>
      )}
    </div>
  );
};

export default HighlightedTextArea;
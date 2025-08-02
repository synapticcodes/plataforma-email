# 🔧 Setup de Variáveis Personalizadas por Contato

Para habilitar variáveis específicas por contato, você precisa adicionar uma coluna na tabela `contatos` no Supabase.

## 📋 Instruções:

### 1. Acesse o Supabase Dashboard
- Vá para: https://app.supabase.com/
- Acesse seu projeto
- Clique em "SQL Editor" no menu lateral

### 2. Execute o SQL abaixo:

```sql
-- Adicionar coluna para variáveis customizadas por contato
ALTER TABLE contatos 
ADD COLUMN custom_variables TEXT;

-- Criar índice para melhor performance (opcional)
CREATE INDEX idx_contatos_custom_variables 
ON contatos USING gin ((custom_variables::jsonb)) 
WHERE custom_variables IS NOT NULL;
```

### 3. Execute o comando
- Cole o SQL no editor
- Clique em "RUN" para executar

## ✅ Verificação

Após executar, você pode testar com:

```bash
curl -X PUT "http://localhost:3000/contacts/seu-email@exemplo.com/variables" \
  -H "Content-Type: application/json" \
  -d '{"variables":{"vencimento":"02/08/2025","empresa":"Empresa Específica"}}'
```

## 🎯 Como funciona

1. **Variáveis Universais**: Definidas na aba "Variáveis" 🔧
   - Aplicam-se a todos os contatos
   - Exemplo: `{{vencimento}}` = "01/08/2025"

2. **Variáveis Específicas**: Definidas por contato
   - **Têm prioridade** sobre as universais
   - Exemplo: João pode ter `{{vencimento}}` = "02/08/2025"

3. **Resultado**: 
   - João recebe: "Vencimento: 02/08/2025"
   - Outros recebem: "Vencimento: 01/08/2025"

## 🚀 Interface

Após configurar, você pode usar:
- **Contatos** 👥 → Botão "🔧 Variáveis" em cada contato
- Interface para definir valores específicos
- Preview mostrando quais variáveis são específicas vs universais
# 📧 Disparador de Emails com AWS SNS

Sistema completo para disparar emails personalizados usando AWS SNS, com backend serverless em Node.js e frontend moderno em React, deployável via Netlify.

## 🚀 Funcionalidades

### Backend (API)
- ✅ API REST para disparo de emails via AWS SNS
- ✅ Suporte a assunto e mensagem personalizados
- ✅ Tratamento robusto de erros
- ✅ Logs detalhados para debugging
- ✅ Teste local com Express
- ✅ Deploy automático via Netlify Functions
- ✅ CORS configurado para integração frontend

### Frontend (Interface Web)
- ✅ Interface React moderna e responsiva
- ✅ Formulário intuitivo para envio de emails
- ✅ Validação client-side e server-side
- ✅ Notificações toast para feedback do usuário
- ✅ Health check da API em tempo real
- ✅ Templates de email pré-configurados
- ✅ Design otimizado com Tailwind CSS
- ✅ Build otimizado com Vite

## 📋 Pré-requisitos

### Ferramentas Necessárias
- Node.js v18+ 
- npm ou yarn
- Conta AWS ativa
- Conta GitHub
- Conta Netlify

### Configuração AWS (Obrigatória)

#### 1. Criar Tópico SNS
```bash
# No console AWS SNS:
1. Acesse: https://console.aws.amazon.com/sns/
2. Clique em "Create topic"
3. Nome: "meu-disparador-emails" (ou outro nome)
4. Tipo: "Standard"
5. Copie o ARN gerado (ex: arn:aws:sns:us-east-1:123456789012:meu-disparador-emails)
```

#### 2. Adicionar Assinantes
```bash
# No console AWS SNS:
1. Acesse o tópico criado
2. Clique em "Create subscription"
3. Protocol: "Email"
4. Endpoint: seu@email.com
5. Confirme a assinatura via email recebido
```

#### 3. Criar Usuário IAM
```bash
# No console AWS IAM:
1. Acesse: https://console.aws.amazon.com/iam/
2. Clique em "Users" > "Create user"
3. Nome: "sns-email-sender"
4. Attach policies: AmazonSNSFullAccess (ou customize com sns:Publish)
5. Gere Access Key e Secret Key
```

#### 4. Verificar Email no SES (Se necessário)
```bash
# Para sair do sandbox do SES:
1. Acesse: https://console.aws.amazon.com/ses/
2. Verifique seu domínio ou email
3. Solicite aumento de limite se necessário
```

## ⚡ Instalação e Configuração

### 1. Clone e Instale
```bash
git clone https://github.com/seu-usuario/disparador-emails.git
cd disparador-emails
npm install
```

### 2. Configure Variáveis de Ambiente
```bash
# Copie o template .env e preencha com seus dados reais:
cp .env .env.local

# Edite .env com suas credenciais AWS:
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=xyz...  
AWS_REGION=us-east-1
SNS_TOPIC_ARN=arn:aws:sns:us-east-1:123456789012:meu-disparador-emails
```

### 3. Instale Dependências do Frontend
```bash
# Instale as dependências do frontend:
cd frontend
npm install
cd ..
```

### 4. Teste Local

#### Opção A: Usando o Frontend (Recomendado)
```bash
# Terminal 1 - Inicie o backend:
npm start

# Terminal 2 - Inicie o frontend:
cd frontend
npm run dev

# Acesse: http://localhost:5173
# Interface web estará disponível para envio de emails
```

#### Opção B: Testando apenas a API
```bash
# Inicia servidor local na porta 3000:
npm start

# Em outro terminal, teste a API:
curl -X POST http://localhost:3000/send-email \
  -H "Content-Type: application/json" \
  -d '{
    "subject": "Teste do Disparador",
    "message": "Olá! Esta é uma mensagem de teste."
  }'
```

## 📡 Endpoints da API

### `POST /send-email`
Dispara email via SNS para todos os assinantes do tópico.

**Request:**
```json
{
  "subject": "Assunto do Email",
  "message": "Conteúdo da mensagem"
}
```

**Response (Sucesso):**
```json
{
  "success": true,
  "messageId": "12345678-1234-1234-1234-123456789012",
  "message": "Email disparado com sucesso!",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

**Response (Erro):**
```json
{
  "success": false,
  "error": "Campos obrigatórios ausentes. Forneça 'subject' e 'message'.",
  "required": ["subject", "message"]
}
```

### `GET /`
Health check e informações da API.

### `POST /subscribe` 
*(Funcionalidade futura para subscrição dinâmica)*

## 🌐 Deploy no Netlify

### 1. Preparar Repositório
```bash
# Adicione arquivos ao Git:
git add .
git commit -m "Inicial: API disparador de emails com SNS"
git push origin main
```

### 2. Configurar Netlify
```bash
1. Faça login em https://netlify.com
2. Clique "New site from Git"
3. Conecte ao seu repositório GitHub
4. Configure:
   - Build command: npm install
   - Publish directory: (deixe vazio)
5. Clique "Deploy site"
```

### 3. Configurar Variáveis de Ambiente
```bash
# No dashboard do Netlify:
1. Vá em Site settings > Environment variables
2. Adicione as mesmas variáveis do .env:
   - AWS_ACCESS_KEY_ID
   - AWS_SECRET_ACCESS_KEY  
   - AWS_REGION
   - SNS_TOPIC_ARN
```

### 4. Testar em Produção
```bash
# URL será algo como: https://seu-site.netlify.app
curl -X POST https://seu-site.netlify.app/.netlify/functions/send-email \
  -H "Content-Type: application/json" \
  -d '{
    "subject": "Teste Produção",
    "message": "API funcionando em produção!"
  }'
```

## 🛠️ Estrutura do Projeto

```
disparador-emails/
├── frontend/                  # 🖥️ Frontend React
│   ├── src/
│   │   ├── components/
│   │   │   └── FormEmail.jsx  # Componente principal do formulário
│   │   ├── pages/
│   │   │   └── Home.jsx       # Página inicial
│   │   ├── services/
│   │   │   └── api.js         # Serviços de comunicação com API
│   │   ├── styles/
│   │   │   └── index.css      # Estilos globais + Tailwind
│   │   ├── App.jsx            # Componente raiz da aplicação
│   │   └── main.jsx           # Entry point do React
│   ├── public/                # Assets estáticos
│   ├── index.html             # HTML base
│   ├── vite.config.js         # Configuração Vite
│   ├── tailwind.config.js     # Configuração Tailwind CSS
│   ├── postcss.config.js      # Configuração PostCSS
│   └── package.json           # Dependências do frontend
├── src/                       # 🔧 Backend Node.js
│   ├── functions/
│   │   └── send-email.js      # Função serverless principal
│   └── index.js               # Servidor local para testes
├── .env                       # Variáveis de ambiente (não versionar)
├── .gitignore                 # Arquivos ignorados pelo Git
├── netlify.toml               # Configuração Netlify (frontend + functions)
├── package.json               # Dependências do backend
└── README.md                  # Esta documentação
```

## 🐛 Troubleshooting

### Erro: "Configuração AWS incompleta"
- Verifique se todas as variáveis de ambiente estão definidas
- Confirme que as credenciais AWS estão corretas

### Erro: "Tópico SNS não encontrado"  
- Verifique se o ARN do tópico está correto
- Confirme que o tópico existe na região especificada

### Erro: "Credenciais AWS inválidas"
- Verifique Access Key e Secret Key
- Confirme que o usuário IAM tem permissão `sns:Publish`

### Emails não chegam
- Verifique se confirmou a assinatura do email
- Verifique pasta de spam
- Para produção, configure domínio no SES

### Frontend não carrega ou apresenta erros
- Verifique se as dependências estão instaladas: `cd frontend && npm install`
- Certifique-se de que o backend está rodando na porta 3000
- Verifique o console do navegador para erros JavaScript
- Confirme se o proxy do Vite está configurado corretamente

### Erro: "API Indisponível" no frontend
- Verifique se o backend está rodando: `npm start`
- Confirme se as portas 3000 (backend) e 5173 (frontend) estão livres
- Teste a API diretamente: `curl http://localhost:3000/`

## 💰 Custos Estimados

- **AWS SNS**: ~$0.50 por milhão de mensagens
- **Netlify Functions**: 125.000 invocações/mês grátis
- **Total mensal**: Praticamente gratuito para uso básico

## 🔐 Segurança

- ✅ Credenciais armazenadas em variáveis de ambiente
- ✅ Nunca versionar arquivo .env 
- ✅ CORS configurado adequadamente
- ✅ Validação de entrada dos dados
- ✅ Logs sem informações sensíveis

## 📈 Próximos Passos

- [ ] Interface web para envio de emails
- [ ] Subscrição dinâmica via API
- [ ] Suporte a templates HTML
- [ ] Integração com SES para emails avançados
- [ ] Rate limiting
- [ ] Autenticação JWT

## 🤝 Contribuindo

1. Fork o projeto
2. Crie sua feature branch (`git checkout -b feature/nova-funcionalidade`)
3. Commit suas mudanças (`git commit -m 'Adiciona nova funcionalidade'`)
4. Push para a branch (`git push origin feature/nova-funcionalidade`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para detalhes.

---

**Desenvolvido com ❤️ usando Node.js, AWS SNS e Netlify**
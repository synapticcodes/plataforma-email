import React, { useState } from 'react';
import { LogOut, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

// Importar componentes
import Home from '../pages/Home';
import ContactManager from './ContactManager';
import TemplateManager from './TemplateManager';
import CampaignManager from './CampaignManager';
import Dashboard from './Dashboard';
import EmailSettings from './EmailSettings';
import DirectEmailSender from './DirectEmailSender';
import VariableManager from './VariableManager';

const AuthenticatedApp = () => {
  const { user, signOut } = useAuth();
  const [currentPage, setCurrentPage] = useState('home');

  // Configuração das páginas
  const pages = {
    home: { name: 'Início', icon: '🏠', component: Home },
    direct: { name: 'Envio Direto', icon: '⚡', component: DirectEmailSender },
    contacts: { name: 'Contatos', icon: '👥', component: ContactManager },
    templates: { name: 'Templates', icon: '📄', component: TemplateManager },
    campaigns: { name: 'Campanhas', icon: '📢', component: CampaignManager },
    variables: { name: 'Variáveis', icon: '🔧', component: VariableManager },
    dashboard: { name: 'Dashboard', icon: '📊', component: Dashboard },
    settings: { name: 'Configurações', icon: '⚙️', component: EmailSettings }
  };

  const CurrentComponent = pages[currentPage].component;

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Erro no logout:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header com Navegação */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo/Título */}
            <div className="flex items-center gap-3">
              <div className="text-3xl">📧</div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  Disparador de Emails
                </h1>
                <p className="text-xs text-gray-600 hidden sm:block">
                  Sistema completo de email marketing
                </p>
              </div>
            </div>

            {/* Navegação */}
            <nav className="hidden md:flex space-x-1">
              {Object.entries(pages).map(([key, page]) => (
                <button
                  key={key}
                  onClick={() => setCurrentPage(key)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200 flex items-center gap-2 ${
                    currentPage === key
                      ? 'bg-blue-100 text-blue-700 border border-blue-200'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <span>{page.icon}</span>
                  <span className="hidden lg:inline">{page.name}</span>
                </button>
              ))}
            </nav>

            {/* Menu Mobile */}
            <div className="md:hidden flex-1 max-w-xs mx-4">
              <select
                value={currentPage}
                onChange={(e) => setCurrentPage(e.target.value)}
                className="w-full text-sm border border-gray-300 rounded-md px-3 py-2 bg-white"
              >
                {Object.entries(pages).map(([key, page]) => (
                  <option key={key} value={key}>
                    {page.icon} {page.name}
                  </option>
                ))}
              </select>
            </div>

            {/* User Menu */}
            <div className="flex items-center gap-3">
              <div className="hidden sm:block text-right">
                <p className="text-sm font-medium text-gray-900 flex items-center gap-2">
                  <User className="h-4 w-4" />
                  {user?.email}
                </p>
                <p className="text-xs text-gray-500">Usuário logado</p>
              </div>
              
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Sair"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Sair</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="fade-in">
          <CurrentComponent />
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center text-sm text-gray-500">
            <p className="flex items-center justify-center gap-2 flex-wrap">
              <span>🚀 Sistema completo de Email Marketing</span>
              <span>•</span>
              <span>React + Node.js + AWS SNS + Supabase</span>
              <span>•</span>
              <span>Deploy via Netlify</span>
            </p>
            <p className="mt-2 text-xs">
              💻 Usuário: {user?.email} • Logado com sucesso
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default AuthenticatedApp;
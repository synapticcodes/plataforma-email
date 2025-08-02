import React, { useState, useEffect } from 'react';
import { getCampaigns, getContacts, formatApiError } from '../services/api';
import { toast } from 'react-toastify';

const Statistics = () => {
  const [stats, setStats] = useState({
    campaigns: {
      total: 0,
      enviadas: 0,
      pendentes: 0
    },
    contacts: {
      total: 0,
      bySegment: {}
    },
    recentActivity: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStatistics();
  }, []);

  const loadStatistics = async () => {
    setLoading(true);
    try {
      const [campaignsRes, contactsRes] = await Promise.all([
        getCampaigns(),
        getContacts()
      ]);

      const campaigns = campaignsRes.data || [];
      const contacts = contactsRes.data || [];

      // Estatísticas de campanhas
      const campaignStats = {
        total: campaigns.length,
        enviadas: campaigns.filter(c => c.status === 'enviada').length,
        pendentes: campaigns.filter(c => c.status === 'pendente').length
      };

      // Estatísticas de contatos
      const contactsBySegment = {};
      contacts.forEach(contact => {
        const segment = contact.segmento || 'sem-segmento';
        contactsBySegment[segment] = (contactsBySegment[segment] || 0) + 1;
      });

      // Atividade recente (últimas campanhas)
      const recentActivity = campaigns
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        .slice(0, 5)
        .map(campaign => ({
          id: campaign.id,
          nome: campaign.nome,
          status: campaign.status,
          segmento: campaign.segmento,
          created_at: campaign.created_at
        }));

      setStats({
        campaigns: campaignStats,
        contacts: {
          total: contacts.length,
          bySegment: contactsBySegment
        },
        recentActivity
      });

    } catch (error) {
      console.error('Erro ao carregar estatísticas:', error);
      toast.error(`Erro ao carregar estatísticas: ${formatApiError(error)}`);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full spinner mx-auto mb-4"></div>
        <p className="text-gray-600">Carregando estatísticas...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            📊 Estatísticas
          </h2>
          <p className="text-gray-600 mt-1">
            Visão geral do desempenho do sistema
          </p>
        </div>
        
        <button
          onClick={loadStatistics}
          disabled={loading}
          className="text-blue-600 hover:text-blue-800 text-sm flex items-center gap-1"
        >
          🔄 Atualizar
        </button>
      </div>

      {/* Cards de estatísticas principais */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total de Contatos */}
        <div className="card text-center">
          <div className="text-3xl mb-2">👥</div>
          <div className="text-2xl font-bold text-gray-800">{stats.contacts.total}</div>
          <div className="text-sm text-gray-600">Total de Contatos</div>
        </div>

        {/* Total de Campanhas */}
        <div className="card text-center">
          <div className="text-3xl mb-2">📢</div>
          <div className="text-2xl font-bold text-gray-800">{stats.campaigns.total}</div>
          <div className="text-sm text-gray-600">Total de Campanhas</div>
        </div>

        {/* Campanhas Enviadas */}
        <div className="card text-center">
          <div className="text-3xl mb-2">✅</div>
          <div className="text-2xl font-bold text-green-600">{stats.campaigns.enviadas}</div>
          <div className="text-sm text-gray-600">Campanhas Enviadas</div>
        </div>

        {/* Campanhas Pendentes */}
        <div className="card text-center">
          <div className="text-3xl mb-2">⏳</div>
          <div className="text-2xl font-bold text-yellow-600">{stats.campaigns.pendentes}</div>
          <div className="text-sm text-gray-600">Campanhas Pendentes</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Contatos por Segmento */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            📊 Contatos por Segmento
          </h3>
          
          {Object.keys(stats.contacts.bySegment).length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <div className="text-4xl mb-2">📭</div>
              <p>Nenhum contato cadastrado</p>
            </div>
          ) : (
            <div className="space-y-3">
              {Object.entries(stats.contacts.bySegment)
                .sort(([,a], [,b]) => b - a)
                .map(([segment, count]) => {
                  const percentage = ((count / stats.contacts.total) * 100).toFixed(1);
                  return (
                    <div key={segment} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-blue-500 rounded"></div>
                        <span className="capitalize text-gray-700">{segment}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-500">{percentage}%</span>
                        <span className="font-semibold text-gray-800">{count}</span>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>

        {/* Atividade Recente */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            🕒 Atividade Recente
          </h3>
          
          {stats.recentActivity.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <div className="text-4xl mb-2">🔇</div>
              <p>Nenhuma atividade recente</p>
            </div>
          ) : (
            <div className="space-y-3">
              {stats.recentActivity.map((activity) => (
                <div 
                  key={activity.id} 
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div>
                    <div className="font-medium text-gray-800">{activity.nome}</div>
                    <div className="text-sm text-gray-600">
                      Segmento: <span className="capitalize">{activity.segmento}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-xs px-2 py-1 rounded-full ${
                      activity.status === 'enviada' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {activity.status === 'enviada' ? '✅ Enviada' : '⏳ Pendente'}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {new Date(activity.created_at).toLocaleDateString('pt-BR')}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Resumo Geral */}
      <div className="card bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
        <h3 className="text-lg font-semibold text-blue-800 mb-4 flex items-center gap-2">
          📈 Resumo Geral
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="text-blue-700">
            <div className="font-medium">Taxa de Envio</div>
            <div className="text-lg font-bold">
              {stats.campaigns.total > 0 
                ? `${((stats.campaigns.enviadas / stats.campaigns.total) * 100).toFixed(1)}%`
                : '0%'
              }
            </div>
            <div className="text-xs text-blue-600">
              {stats.campaigns.enviadas} de {stats.campaigns.total} campanhas
            </div>
          </div>
          
          <div className="text-blue-700">
            <div className="font-medium">Segmento Mais Ativo</div>
            <div className="text-lg font-bold capitalize">
              {Object.keys(stats.contacts.bySegment).length > 0
                ? Object.entries(stats.contacts.bySegment)
                    .sort(([,a], [,b]) => b - a)[0][0]
                : 'N/A'
              }
            </div>
            <div className="text-xs text-blue-600">
              {Object.keys(stats.contacts.bySegment).length > 0
                ? `${Object.entries(stats.contacts.bySegment)
                    .sort(([,a], [,b]) => b - a)[0][1]} contatos`
                : 'Nenhum contato'
              }
            </div>
          </div>
          
          <div className="text-blue-700">
            <div className="font-medium">Status do Sistema</div>
            <div className="text-lg font-bold text-green-600">✅ Ativo</div>
            <div className="text-xs text-blue-600">
              Pronto para envios
            </div>
          </div>
        </div>
      </div>

      {/* Dicas e Recomendações */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          💡 Dicas e Recomendações
        </h3>
        
        <div className="space-y-3 text-sm text-gray-600">
          {stats.contacts.total === 0 && (
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-md">
              <p className="text-yellow-800">
                <strong>📝 Adicione contatos:</strong> Comece adicionando contatos à sua lista para poder enviar campanhas.
              </p>
            </div>
          )}
          
          {stats.campaigns.pendentes > 0 && (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-md">
              <p className="text-blue-800">
                <strong>📤 Campanhas pendentes:</strong> Você tem {stats.campaigns.pendentes} campanha(s) pendente(s) aguardando envio.
              </p>
            </div>
          )}
          
          {stats.campaigns.total > 0 && stats.campaigns.enviadas === 0 && (
            <div className="p-3 bg-green-50 border border-green-200 rounded-md">
              <p className="text-green-800">
                <strong>🚀 Primeira campanha:</strong> Suas campanhas estão prontas! Envie sua primeira campanha para ver o sistema em ação.
              </p>
            </div>
          )}
          
          <div className="p-3 bg-gray-50 border border-gray-200 rounded-md">
            <p className="text-gray-700">
              <strong>📊 Monitore regularmente:</strong> Acompanhe estas estatísticas para otimizar suas campanhas de email marketing.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Statistics;
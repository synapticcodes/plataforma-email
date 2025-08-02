import React, { useState, useEffect } from 'react';
import { 
  createCampaign, 
  getCampaigns, 
  sendCampaign, 
  getTemplates, 
  getSegments, 
  formatApiError 
} from '../services/api';
import { toast } from 'react-toastify';

const CampaignManager = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [segments, setSegments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    nome: '',
    template_id: '',
    segmento: '',
    scheduled_at: ''
  });
  const [errors, setErrors] = useState({});
  const [sendingCampaign, setSendingCampaign] = useState(null);

  // Carregar dados ao montar o componente
  useEffect(() => {
    loadData();
  }, []);

  // Função para carregar todos os dados necessários
  const loadData = async () => {
    setLoading(true);
    try {
      const [campaignsRes, templatesRes, segmentsRes] = await Promise.all([
        getCampaigns(),
        getTemplates(),
        getSegments()
      ]);
      
      setCampaigns(campaignsRes.data || []);
      setTemplates(templatesRes.data || []);
      setSegments(segmentsRes || []);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      toast.error(`Erro ao carregar dados: ${formatApiError(error)}`);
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
      newErrors.nome = 'Nome da campanha é obrigatório';
    }

    if (!formData.template_id) {
      newErrors.template_id = 'Template é obrigatório';
    }

    if (!formData.segmento) {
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
      await createCampaign(formData);
      toast.success('✅ Campanha criada com sucesso!');
      
      // Limpar formulário
      setFormData({
        nome: '',
        template_id: '',
        segmento: '',
        scheduled_at: ''
      });
      
      // Recarregar campanhas
      await loadData();
      setShowForm(false);
      
    } catch (error) {
      const errorMessage = formatApiError(error);
      toast.error(`❌ Erro ao criar campanha: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  // Enviar campanha
  const handleSendCampaign = async (campaignId, campaignName) => {
    if (!window.confirm(`Tem certeza que deseja enviar a campanha "${campaignName}"? Esta ação não pode ser desfeita.`)) {
      return;
    }

    setSendingCampaign(campaignId);
    try {
      const result = await sendCampaign(campaignId);
      
      toast.success(
        `🎉 ${result.message}\n📊 Enviados: ${result.stats.success}/${result.stats.total}`,
        { autoClose: 8000 }
      );
      
      if (result.stats.errors > 0) {
        toast.warning(
          `⚠️ ${result.stats.errors} emails falharam. Verifique os logs.`,
          { autoClose: 5000 }
        );
      }
      
      // Recarregar campanhas para atualizar status
      await loadData();
      
    } catch (error) {
      const errorMessage = formatApiError(error);
      toast.error(`❌ Erro ao enviar campanha: ${errorMessage}`);
    } finally {
      setSendingCampaign(null);
    }
  };

  // Obter template selecionado
  const getSelectedTemplate = () => {
    return templates.find(t => t.id === formData.template_id);
  };

  // Estatísticas das campanhas
  const getStats = () => {
    const total = campaigns.length;
    const enviadas = campaigns.filter(c => c.status === 'enviada').length;
    const pendentes = campaigns.filter(c => c.status === 'pendente').length;
    
    return { total, enviadas, pendentes };
  };

  const stats = getStats();

  return (
    <div className="space-y-6">
      {/* Header com estatísticas */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            📢 Gerenciar Campanhas
          </h2>
          <p className="text-gray-600 mt-1">
            Total: {stats.total} | Enviadas: {stats.enviadas} | Pendentes: {stats.pendentes}
          </p>
        </div>
        
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn-primary flex items-center gap-2"
          disabled={loading}
        >
          {showForm ? '❌ Cancelar' : '➕ Nova Campanha'}
        </button>
      </div>

      {/* Aviso se não houver templates */}
      {templates.length === 0 && (
        <div className="card bg-yellow-50 border-yellow-200">
          <div className="flex items-center gap-2 text-yellow-800">
            <span className="text-xl">⚠️</span>
            <div>
              <h3 className="font-medium">Nenhum template disponível</h3>
              <p className="text-sm mt-1">
                Você precisa criar pelo menos um template antes de criar campanhas.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Formulário para criar campanha */}
      {showForm && templates.length > 0 && (
        <div className="card fade-in">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">➕ Criar Nova Campanha</h3>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Nome da Campanha */}
            <div>
              <label htmlFor="nome" className="block text-sm font-medium text-gray-700 mb-2">
                Nome da Campanha *
              </label>
              <input
                type="text"
                id="nome"
                name="nome"
                value={formData.nome}
                onChange={handleInputChange}
                className={`input-field ${errors.nome ? 'border-red-500' : ''}`}
                placeholder="Ex: Newsletter Janeiro 2024, Promoção Black Friday..."
                disabled={loading}
              />
              {errors.nome && (
                <p className="mt-1 text-sm text-red-600">⚠️ {errors.nome}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Template */}
              <div>
                <label htmlFor="template_id" className="block text-sm font-medium text-gray-700 mb-2">
                  Template *
                </label>
                <select
                  id="template_id"
                  name="template_id"
                  value={formData.template_id}
                  onChange={handleInputChange}
                  className={`input-field ${errors.template_id ? 'border-red-500' : ''}`}
                  disabled={loading}
                >
                  <option value="">Selecione um template</option>
                  {templates.map((template) => (
                    <option key={template.id} value={template.id}>
                      {template.nome}
                    </option>
                  ))}
                </select>
                {errors.template_id && (
                  <p className="mt-1 text-sm text-red-600">⚠️ {errors.template_id}</p>
                )}
              </div>

              {/* Segmento */}
              <div>
                <label htmlFor="segmento" className="block text-sm font-medium text-gray-700 mb-2">
                  Segmento Alvo *
                </label>
                <select
                  id="segmento"
                  name="segmento"
                  value={formData.segmento}
                  onChange={handleInputChange}
                  className={`input-field ${errors.segmento ? 'border-red-500' : ''}`}
                  disabled={loading}
                >
                  <option value="">Selecione um segmento</option>
                  {segments.map((segment) => (
                    <option key={segment} value={segment}>
                      {segment.charAt(0).toUpperCase() + segment.slice(1)}
                    </option>
                  ))}
                </select>
                {errors.segmento && (
                  <p className="mt-1 text-sm text-red-600">⚠️ {errors.segmento}</p>
                )}
              </div>
            </div>

            {/* Agendamento (Opcional) */}
            <div>
              <label htmlFor="scheduled_at" className="block text-sm font-medium text-gray-700 mb-2">
                Agendar Envio (Opcional)
              </label>
              <input
                type="datetime-local"
                id="scheduled_at"
                name="scheduled_at"
                value={formData.scheduled_at}
                onChange={handleInputChange}
                className="input-field"
                disabled={loading}
                min={new Date().toISOString().slice(0, 16)}
              />
              <p className="mt-1 text-xs text-gray-500">
                Deixe vazio para envio imediato após criação
              </p>
            </div>

            {/* Preview do Template Selecionado */}
            {getSelectedTemplate() && (
              <div className="p-4 bg-gray-50 rounded-lg">
                <h4 className="text-sm font-medium text-gray-700 mb-2">📄 Template Selecionado:</h4>
                <p className="text-sm text-gray-600">{getSelectedTemplate().nome}</p>
                <p className="text-xs text-gray-500 mt-1">
                  Criado em {new Date(getSelectedTemplate().created_at).toLocaleDateString('pt-BR')}
                </p>
              </div>
            )}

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
                    Criando...
                  </>
                ) : (
                  '✅ Criar Campanha'
                )}
              </button>
              
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setFormData({ nome: '', template_id: '', segmento: '', scheduled_at: '' });
                }}
                disabled={loading}
                className="btn-secondary"
              >
                ❌ Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lista de campanhas */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800">📋 Campanhas Criadas</h3>
          <button
            onClick={loadData}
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

        {loading && campaigns.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full spinner mx-auto mb-4"></div>
            <p className="text-gray-600">Carregando campanhas...</p>
          </div>
        ) : campaigns.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-6xl mb-4">📢</div>
            <p className="text-gray-600 mb-4">Nenhuma campanha encontrada</p>
            {templates.length > 0 ? (
              <button
                onClick={() => setShowForm(true)}
                className="btn-primary"
              >
                ➕ Criar Primeira Campanha
              </button>
            ) : (
              <p className="text-sm text-gray-500">
                Crie um template primeiro para poder criar campanhas
              </p>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Campanha</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Template</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Segmento</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Status</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Criada em</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Ações</th>
                </tr>
              </thead>
              <tbody>
                {campaigns.map((campaign) => (
                  <tr key={campaign.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-900">{campaign.nome}</td>
                    <td className="py-3 px-4 text-gray-700">
                      {campaign.templates?.nome || 'Template removido'}
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 capitalize">
                        {campaign.segmento}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        campaign.status === 'enviada' 
                          ? 'bg-green-100 text-green-800' 
                          : campaign.status === 'pendente'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {campaign.status === 'enviada' ? '✅ Enviada' : 
                         campaign.status === 'pendente' ? '⏳ Pendente' : 
                         campaign.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-500">
                      {new Date(campaign.created_at).toLocaleDateString('pt-BR')}
                    </td>
                    <td className="py-3 px-4">
                      {campaign.status === 'pendente' && (
                        <button
                          onClick={() => handleSendCampaign(campaign.id, campaign.nome)}
                          disabled={sendingCampaign === campaign.id}
                          className="text-green-600 hover:text-green-800 text-sm flex items-center gap-1"
                        >
                          {sendingCampaign === campaign.id ? (
                            <>
                              <div className="w-3 h-3 border-2 border-green-600 border-t-transparent rounded-full spinner"></div>
                              Enviando...
                            </>
                          ) : (
                            <>📤 Enviar</>
                          )}
                        </button>
                      )}
                      {campaign.status === 'enviada' && (
                        <span className="text-green-600 text-sm">✅ Concluída</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Informações importantes */}
      <div className="card bg-blue-50 border-blue-200">
        <h3 className="text-lg font-semibold text-blue-800 mb-3 flex items-center gap-2">
          ℹ️ Informações Importantes
        </h3>
        <div className="space-y-2 text-sm text-blue-700">
          <p>• <strong>Personalização:</strong> Os templates usam {`{nome}`} e {`{email}`} para personalização automática</p>
          <p>• <strong>Segmentos:</strong> Apenas contatos ativos (opt-in = true) do segmento receberão os emails</p>
          <p>• <strong>Envio:</strong> O envio é processado via AWS SNS para todos os assinantes do tópico</p>
          <p>• <strong>Status:</strong> Campanhas ficam "pendente" até serem enviadas manualmente</p>
        </div>
      </div>
    </div>
  );
};

export default CampaignManager;
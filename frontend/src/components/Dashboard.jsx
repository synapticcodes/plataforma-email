import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { 
  BarChart3, 
  TrendingUp, 
  Mail, 
  Eye, 
  MousePointer, 
  Target, 
  UserMinus, 
  AlertTriangle,
  Users,
  Clock,
  RefreshCw,
  Calendar
} from 'lucide-react';

import MetricCard from './MetricCard';
import MetricsChart from './MetricsChart';
import TopCampaignsTable from './TopCampaignsTable';
import PeriodSummary from './PeriodSummary';
import { 
  generateDateRange,
  generatePeriodMetrics,
  generateListGrowthData,
  calculateGlobalMetrics,
  generateTopCampaigns,
  calculatePreviousPeriodMetrics,
  formatDisplayDate
} from '../utils/dateUtils';

// Import das funções da API (temporariamente usando dados dinâmicos)
// import { getDashboardMetrics, getListGrowthData, getPeriodMetrics, getTopCampaigns } from '../services/api';

const Dashboard = () => {
  const [loading, setLoading] = useState(false);
  const [globalMetrics, setGlobalMetrics] = useState(null);
  const [previousMetrics, setPreviousMetrics] = useState(null);
  const [periodData, setPeriodData] = useState([]);
  const [listGrowthData, setListGrowthData] = useState([]);
  const [topCampaigns, setTopCampaigns] = useState([]);
  const [selectedPeriod, setSelectedPeriod] = useState(30);
  const [dateRange, setDateRange] = useState([]);

  useEffect(() => {
    loadDashboardData();
  }, [selectedPeriod]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // Simular carregamento
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Gerar dados baseados no período selecionado
      const currentDateRange = generateDateRange(selectedPeriod);
      const currentPeriodData = generatePeriodMetrics(currentDateRange);
      const currentListGrowthData = generateListGrowthData(currentDateRange);
      const currentGlobalMetrics = calculateGlobalMetrics(currentPeriodData, currentListGrowthData);
      const currentTopCampaigns = generateTopCampaigns(selectedPeriod, 10);
      const previousPeriodMetrics = calculatePreviousPeriodMetrics(currentGlobalMetrics);
      
      // Validar e limpar dados antes de atualizar estados
      const cleanGlobalMetrics = Object.keys(currentGlobalMetrics).reduce((acc, key) => {
        acc[key] = typeof currentGlobalMetrics[key] === 'number' && !isNaN(currentGlobalMetrics[key]) 
          ? currentGlobalMetrics[key] 
          : 0;
        return acc;
      }, {});

      const cleanPreviousMetrics = Object.keys(previousPeriodMetrics).reduce((acc, key) => {
        acc[key] = typeof previousPeriodMetrics[key] === 'number' && !isNaN(previousPeriodMetrics[key]) 
          ? previousPeriodMetrics[key] 
          : 0;
        return acc;
      }, {});

      // Atualizar estados
      setDateRange(currentDateRange);
      setPeriodData(currentPeriodData);
      setListGrowthData(currentListGrowthData);
      setGlobalMetrics(cleanGlobalMetrics);
      setPreviousMetrics(cleanPreviousMetrics);
      setTopCampaigns(currentTopCampaigns);
      
      // Em uma implementação real, você chamaria as APIs:
      // const [metricsResponse, periodResponse, growthResponse, topResponse] = await Promise.all([
      //   getDashboardMetrics(),
      //   getPeriodMetrics(selectedPeriod),
      //   getListGrowthData(selectedPeriod),
      //   getTopCampaigns(10)
      // ]);
      
    } catch (error) {
      console.error('Erro ao carregar dados do dashboard:', error);
      toast.error('Erro ao carregar dados do dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    loadDashboardData();
  };

  if (loading && !globalMetrics) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <RefreshCw className="w-12 h-12 animate-spin text-blue-500 mx-auto mb-4" />
          <p className="text-lg font-medium text-gray-700">Carregando dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <BarChart3 className="w-8 h-8 text-blue-600" />
            Dashboard de Métricas
          </h1>
          <p className="text-gray-600 mt-1">
            Análise completa do desempenho das suas campanhas de email marketing
          </p>
          {dateRange.length > 0 && (
            <p className="text-sm text-gray-500 mt-2 flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Período: {formatDisplayDate(dateRange[0].date)} até {formatDisplayDate(dateRange[dateRange.length - 1].date)}
            </p>
          )}
        </div>
        
        <div className="flex items-center gap-4">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(Number(e.target.value))}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            disabled={loading}
          >
            <option value={7}>Últimos 7 dias</option>
            <option value={30}>Últimos 30 dias</option>
            <option value={90}>Últimos 90 dias</option>
          </select>
          
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Atualizar
          </button>
        </div>
      </div>

      {/* Cards de Métricas Principais */}
      {globalMetrics && previousMetrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Taxa de Entrega"
            value={globalMetrics.taxa_entrega}
            previousValue={previousMetrics.taxa_entrega}
            isPercentage={true}
            icon={<Mail className="w-6 h-6" />}
            color="blue"
          />
          <MetricCard
            title="Taxa de Abertura"
            value={globalMetrics.taxa_abertura}
            previousValue={previousMetrics.taxa_abertura}
            isPercentage={true}
            icon={<Eye className="w-6 h-6" />}
            color="green"
          />
          <MetricCard
            title="Taxa de Cliques"
            value={globalMetrics.taxa_cliques}
            previousValue={previousMetrics.taxa_cliques}
            isPercentage={true}
            icon={<MousePointer className="w-6 h-6" />}
            color="yellow"
          />
          <MetricCard
            title="Taxa de Conversão"
            value={globalMetrics.taxa_conversao}
            previousValue={previousMetrics.taxa_conversao}
            isPercentage={true}
            icon={<Target className="w-6 h-6" />}
            color="purple"
          />
        </div>
      )}

      {/* Segunda linha de métricas */}
      {globalMetrics && previousMetrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Emails Enviados"
            value={globalMetrics.emails_enviados}
            previousValue={previousMetrics.emails_enviados}
            icon={<Mail className="w-6 h-6" />}
            color="indigo"
          />
          <MetricCard
            title="Taxa de Rejeição"
            value={globalMetrics.taxa_rejeicao}
            previousValue={previousMetrics.taxa_rejeicao}
            isPercentage={true}
            icon={<AlertTriangle className="w-6 h-6" />}
            color="red"
          />
          <MetricCard
            title="Cancelamentos"
            value={globalMetrics.taxa_cancelamento}
            previousValue={previousMetrics.taxa_cancelamento}
            isPercentage={true}
            icon={<UserMinus className="w-6 h-6" />}
            color="red"
          />
          <MetricCard
            title="Tempo de Engajamento"
            value={globalMetrics.tempo_engajamento_medio}
            previousValue={previousMetrics.tempo_engajamento_medio}
            unit="s"
            icon={<Clock className="w-6 h-6" />}
            color="blue"
          />
        </div>
      )}

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <MetricsChart
          title="Performance ao Longo do Tempo"
          data={periodData}
          lines={[
            { key: 'taxa_entrega', name: 'Taxa de Entrega' },
            { key: 'taxa_abertura', name: 'Taxa de Abertura' },
            { key: 'taxa_cliques', name: 'Taxa de Cliques' },
            { key: 'taxa_conversao', name: 'Taxa de Conversão' }
          ]}
          height={350}
        />
        
        <MetricsChart
          title="Crescimento da Lista de Contatos"
          data={listGrowthData}
          lines={[
            { key: 'novos_inscritos', name: 'Novos Inscritos' },
            { key: 'cancelamentos', name: 'Cancelamentos' },
            { key: 'crescimento_liquido', name: 'Crescimento Líquido' }
          ]}
          height={350}
        />
      </div>

      {/* Resumo do Período */}
      <PeriodSummary
        selectedPeriod={selectedPeriod}
        globalMetrics={globalMetrics}
        periodData={periodData}
        listGrowthData={listGrowthData}
      />

      {/* Tabela de Top Campanhas */}
      <TopCampaignsTable 
        campaigns={topCampaigns}
        title="Top Campanhas por Performance"
      />

      {/* Insights Dinâmicos */}
      {globalMetrics && (
        <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-6">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-green-900 mb-2">
                Recomendações Inteligentes
              </h3>
              <div className="text-green-800 space-y-2">
                <p className="flex items-center gap-2">
                  <span className="text-lg">
                    {globalMetrics.taxa_entrega > 95 ? '🎯' : globalMetrics.taxa_entrega > 90 ? '✅' : '⚠️'}
                  </span>
                  <span>
                    Taxa de entrega está {globalMetrics.taxa_entrega > 95 ? 'excelente' : globalMetrics.taxa_entrega > 90 ? 'boa' : 'baixa'} 
                    em {globalMetrics.taxa_entrega.toFixed(1)}%
                    {globalMetrics.taxa_entrega < 90 && ' - considere limpar sua lista'}
                  </span>
                </p>
                
                <p className="flex items-center gap-2">
                  <span className="text-lg">
                    {globalMetrics.taxa_abertura > 25 ? '🔥' : globalMetrics.taxa_abertura > 20 ? '👍' : '📧'}
                  </span>
                  <span>
                    Taxa de abertura de {globalMetrics.taxa_abertura.toFixed(1)}% está {globalMetrics.taxa_abertura > 25 ? 'acima da média' : globalMetrics.taxa_abertura > 20 ? 'na média' : 'abaixo da média'}
                    {globalMetrics.taxa_abertura < 20 && ' - melhore os assuntos dos emails'}
                  </span>
                </p>
                
                <p className="flex items-center gap-2">
                  <span className="text-lg">
                    {globalMetrics.taxa_cliques > 4 ? '🚀' : globalMetrics.taxa_cliques > 2 ? '👌' : '🎯'}
                  </span>
                  <span>
                    {globalMetrics.taxa_cliques.toFixed(1)}% de taxa de cliques
                    {globalMetrics.taxa_cliques < 2 ? ' - otimize os call-to-actions' : ' - bom engajamento!'}
                  </span>
                </p>
                
                <p className="flex items-center gap-2">
                  <span className="text-lg">💰</span>
                  <span>
                    {globalMetrics.conversoes_total} conversões no período - 
                    {globalMetrics.taxa_conversao > 2 ? ' excelente ROI!' : globalMetrics.taxa_conversao > 1 ? ' bom retorno!' : ' há espaço para melhorias'}
                  </span>
                </p>
                
                {selectedPeriod >= 30 && (
                  <p className="flex items-center gap-2 text-sm bg-white bg-opacity-50 rounded-lg p-2 mt-3">
                    <span className="text-lg">💡</span>
                    <span>
                      <strong>Dica:</strong> Com {selectedPeriod} dias de dados, considere testar diferentes horários de envio 
                      e segmentar melhor sua audiência para aumentar as conversões.
                    </span>
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
import React from 'react';
import { Calendar, TrendingUp, Target, Users, Zap } from 'lucide-react';

const PeriodSummary = ({ 
  selectedPeriod, 
  globalMetrics, 
  periodData, 
  listGrowthData 
}) => {
  if (!globalMetrics || !periodData || !listGrowthData) {
    return null;
  }

  // Calcular insights do período
  const totalDays = periodData.length;
  const avgEmailsPerDay = Math.round(globalMetrics.emails_enviados / totalDays);
  const totalNewSubscribers = listGrowthData.reduce((sum, day) => sum + day.novos_inscritos, 0);
  const totalUnsubscribes = listGrowthData.reduce((sum, day) => sum + day.cancelamentos, 0);
  const netGrowth = totalNewSubscribers - totalUnsubscribes;
  
  // Encontrar melhor e pior dia
  const bestDay = periodData.reduce((best, current) => 
    parseFloat(current.taxa_abertura) > parseFloat(best.taxa_abertura) ? current : best
  );
  
  const worstDay = periodData.reduce((worst, current) => 
    parseFloat(current.taxa_abertura) < parseFloat(worst.taxa_abertura) ? current : worst
  );

  // Calcular tendência
  const firstHalf = periodData.slice(0, Math.floor(totalDays / 2));
  const secondHalf = periodData.slice(Math.floor(totalDays / 2));
  
  const firstHalfAvg = firstHalf.reduce((sum, day) => sum + parseFloat(day.taxa_abertura), 0) / firstHalf.length;
  const secondHalfAvg = secondHalf.reduce((sum, day) => sum + parseFloat(day.taxa_abertura), 0) / secondHalf.length;
  const trend = secondHalfAvg - firstHalfAvg;

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      weekday: 'short',
      day: '2-digit',
      month: '2-digit'
    });
  };

  const getTrendText = () => {
    if (trend > 1) return { text: 'em forte crescimento', color: 'text-green-600', icon: '📈' };
    if (trend > 0) return { text: 'em crescimento', color: 'text-green-600', icon: '📊' };
    if (trend < -1) return { text: 'em declínio', color: 'text-red-600', icon: '📉' };
    if (trend < 0) return { text: 'em leve declínio', color: 'text-yellow-600', icon: '📊' };
    return { text: 'estável', color: 'text-gray-600', icon: '➖' };
  };

  const trendInfo = getTrendText();

  return (
    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-blue-100 rounded-lg">
          <Calendar className="w-5 h-5 text-blue-600" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-blue-900">
            Resumo do Período ({selectedPeriod} dias)
          </h3>
          <p className="text-blue-700 text-sm">
            Principais insights e estatísticas
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Volume */}
        <div className="bg-white rounded-lg p-4 border border-blue-100">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-medium text-gray-700">Volume Diário</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {avgEmailsPerDay.toLocaleString('pt-BR')}
          </p>
          <p className="text-xs text-gray-500">emails por dia em média</p>
        </div>

        {/* Crescimento */}
        <div className="bg-white rounded-lg p-4 border border-blue-100">
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-4 h-4 text-green-600" />
            <span className="text-sm font-medium text-gray-700">Crescimento</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">
            +{netGrowth.toLocaleString('pt-BR')}
          </p>
          <p className="text-xs text-gray-500">
            {totalNewSubscribers} novos, {totalUnsubscribes} saídas
          </p>
        </div>

        {/* Performance */}
        <div className="bg-white rounded-lg p-4 border border-blue-100">
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-4 h-4 text-purple-600" />
            <span className="text-sm font-medium text-gray-700">Performance</span>
          </div>
          <p className={`text-2xl font-bold ${trendInfo.color}`}>
            {trendInfo.icon}
          </p>
          <p className="text-xs text-gray-500">
            Taxa de abertura {trendInfo.text}
          </p>
        </div>

        {/* Melhor Dia */}
        <div className="bg-white rounded-lg p-4 border border-blue-100">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-yellow-600" />
            <span className="text-sm font-medium text-gray-700">Melhor Dia</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {parseFloat(bestDay.taxa_abertura).toFixed(1)}%
          </p>
          <p className="text-xs text-gray-500">
            {formatDate(bestDay.data)}
          </p>
        </div>
      </div>

      {/* Insights adicionais */}
      <div className="mt-4 p-4 bg-white rounded-lg border border-blue-100">
        <h4 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
          <span>💡</span>
          Insights do Período
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-700">
          <div>
            • Melhor performance: <strong>{formatDate(bestDay.data)}</strong> ({parseFloat(bestDay.taxa_abertura).toFixed(1)}% abertura)
          </div>
          <div>
            • Menor performance: <strong>{formatDate(worstDay.data)}</strong> ({parseFloat(worstDay.taxa_abertura).toFixed(1)}% abertura)
          </div>
          <div>
            • Taxa de conversão média: <strong>{globalMetrics.taxa_conversao.toFixed(1)}%</strong>
          </div>
          <div>
            • Crescimento líquido: <strong>+{netGrowth}</strong> contatos ({((netGrowth / totalDays) * 30).toFixed(0)}/mês estimado)
          </div>
        </div>
      </div>
    </div>
  );
};

export default PeriodSummary;
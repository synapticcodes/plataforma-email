import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const MetricsChart = ({ data, title, lines = [], height = 300 }) => {
  // Validar dados de entrada
  const safeData = Array.isArray(data) ? data.filter(item => item && typeof item === 'object') : [];
  const safeLines = Array.isArray(lines) ? lines.filter(line => line && line.key) : [];
  const safeHeight = typeof height === 'number' && height > 0 ? height : 300;
  // Cores para as linhas
  const colors = [
    '#3b82f6', // blue
    '#10b981', // green
    '#f59e0b', // yellow
    '#ef4444', // red
    '#8b5cf6', // purple
    '#06b6d4', // cyan
    '#84cc16', // lime
    '#f97316'  // orange
  ];

  const formatXAxisLabel = (tickItem) => {
    try {
      // Assumindo que tickItem é uma data
      if (tickItem && typeof tickItem === 'string') {
        const date = new Date(tickItem);
        if (!isNaN(date.getTime())) {
          return date.toLocaleDateString('pt-BR', { 
            month: 'short', 
            day: 'numeric' 
          });
        }
      }
      return tickItem || '';
    } catch (error) {
      console.warn('Erro ao formatar label do eixo X:', error);
      return '';
    }
  };

  const formatTooltipLabel = (label) => {
    try {
      if (label && typeof label === 'string') {
        const date = new Date(label);
        if (!isNaN(date.getTime())) {
          return date.toLocaleDateString('pt-BR', { 
            weekday: 'long',
            year: 'numeric',
            month: 'long', 
            day: 'numeric' 
          });
        }
      }
      return label || '';
    } catch (error) {
      console.warn('Erro ao formatar tooltip label:', error);
      return label || '';
    }
  };

  const formatTooltipValue = (value, name) => {
    try {
      if (typeof value !== 'number' || isNaN(value)) {
        return ['0', name || ''];
      }
      
      if (name && (name.includes('taxa') || name.includes('Taxa'))) {
        return [`${value.toFixed(1)}%`, name];
      }
      return [value.toLocaleString('pt-BR'), name || ''];
    } catch (error) {
      console.warn('Erro ao formatar tooltip value:', error);
      return ['0', name || ''];
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
      
      {safeData && safeData.length > 0 ? (
        <ResponsiveContainer width="100%" height={safeHeight}>
          <LineChart data={safeData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis 
              dataKey="data" 
              tickFormatter={formatXAxisLabel}
              stroke="#64748b"
              fontSize={12}
            />
            <YAxis stroke="#64748b" fontSize={12} />
            <Tooltip
              labelFormatter={formatTooltipLabel}
              formatter={formatTooltipValue}
              contentStyle={{
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}
            />
            {safeLines.length > 1 && <Legend />}
            
            {safeLines.map((line, index) => (
              <Line
                key={line.key}
                type="monotone"
                dataKey={line.key}
                stroke={colors[index % colors.length]}
                strokeWidth={2}
                dot={{ fill: colors[index % colors.length], strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, fill: colors[index % colors.length] }}
                name={line.name}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      ) : (
        <div className="flex items-center justify-center h-64 text-gray-500">
          <div className="text-center">
            <p className="text-lg mb-2">📊</p>
            <p>Nenhum dado disponível</p>
            <p className="text-sm">Execute algumas campanhas para ver os gráficos</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default MetricsChart;
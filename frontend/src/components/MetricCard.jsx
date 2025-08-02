import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

// Error Boundary para capturar erros do componente
class MetricCardErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Erro no MetricCard:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 rounded-lg border-2 border-red-200 bg-red-50 shadow-sm">
          <div className="text-center">
            <p className="text-sm text-red-600 mb-2">Erro ao carregar métrica</p>
            <p className="text-xs text-red-500">{this.props.title || 'Métrica'}</p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

const MetricCard = ({ 
  title, 
  value, 
  previousValue, 
  unit = '', 
  icon, 
  color = 'blue',
  isPercentage = false 
}) => {
  // Validar e normalizar valores
  const safeValue = typeof value === 'number' && !isNaN(value) ? value : 0;
  const safePreviousValue = typeof previousValue === 'number' && !isNaN(previousValue) ? previousValue : null;

  // Calcular variação
  const calculateChange = () => {
    if (!safePreviousValue || safePreviousValue === 0) return null;
    const change = ((safeValue - safePreviousValue) / safePreviousValue) * 100;
    return isNaN(change) ? null : change;
  };

  const change = calculateChange();
  const hasIncrease = change !== null && change > 0.1; // Margem para evitar flutuações
  const hasDecrease = change !== null && change < -0.1;
  const isNeutral = change !== null && Math.abs(change) <= 0.1;

  // Cores por tipo de métrica
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-700 border-blue-200',
    green: 'bg-green-50 text-green-700 border-green-200',
    red: 'bg-red-50 text-red-700 border-red-200',
    yellow: 'bg-yellow-50 text-yellow-700 border-yellow-200',
    purple: 'bg-purple-50 text-purple-700 border-purple-200',
    indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  };

  const formatValue = (val) => {
    // Validar se é um número válido
    if (typeof val !== 'number' || isNaN(val)) {
      return '0';
    }

    if (isPercentage) {
      return `${val.toFixed(1)}`;
    }
    
    // Para tempo em segundos, mostrar com 1 casa decimal apenas se necessário
    if (unit === 's') {
      return Number.isInteger(val) ? val.toString() : val.toFixed(1);
    }
    
    if (val >= 1000000) {
      return `${(val / 1000000).toFixed(1)}M`;
    }
    if (val >= 1000) {
      return `${(val / 1000).toFixed(1)}K`;
    }
    
    // Para números pequenos, mostrar sem casas decimais se for inteiro
    return Number.isInteger(val) ? val.toString() : val.toFixed(1);
  };

  return (
    <div className={`p-6 rounded-lg border-2 ${colorClasses[color]} bg-white shadow-sm hover:shadow-md transition-shadow`}>
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900">
            {formatValue(safeValue)}{isPercentage ? '%' : unit}
          </p>
          
          {change !== null && (
            <div className="mt-2 flex items-center text-sm">
              {hasIncrease && (
                <>
                  <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                  <span className="text-green-600 font-medium">
                    +{Math.abs(change).toFixed(1)}%
                  </span>
                </>
              )}
              {hasDecrease && (
                <>
                  <TrendingDown className="w-4 h-4 text-red-500 mr-1" />
                  <span className="text-red-600 font-medium">
                    -{Math.abs(change).toFixed(1)}%
                  </span>
                </>
              )}
              {isNeutral && (
                <>
                  <Minus className="w-4 h-4 text-gray-500 mr-1" />
                  <span className="text-gray-600 font-medium">0%</span>
                </>
              )}
              <span className="text-gray-500 ml-1">vs período anterior</span>
            </div>
          )}
        </div>
        
        {icon && (
          <div className={`p-3 rounded-lg ${colorClasses[color] || 'bg-gray-50 text-gray-700 border-gray-200'}`}>
            {icon}
          </div>
        )}
      </div>
    </div>
  );
};

// Componente MetricCard com Error Boundary
const SafeMetricCard = (props) => (
  <MetricCardErrorBoundary title={props.title}>
    <MetricCard {...props} />
  </MetricCardErrorBoundary>
);

export default SafeMetricCard;
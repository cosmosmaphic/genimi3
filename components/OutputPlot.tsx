import React from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Label
} from 'recharts';
import { PlotConfig } from '../types';

interface OutputPlotProps {
  config: PlotConfig;
}

const OutputPlot: React.FC<OutputPlotProps> = ({ config }) => {
  const { type, data, xAxisLabel, yAxisLabel, title } = config;

  const renderChart = () => {
    switch (type) {
      case 'bar':
        return (
          <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis dataKey="x" tick={{fontSize: 12}}>
               <Label value={xAxisLabel} offset={0} position="insideBottom" style={{textAnchor: 'middle', fill: '#666', fontSize: '12px'}} />
            </XAxis>
            <YAxis tick={{fontSize: 12}}>
               <Label value={yAxisLabel} angle={-90} position="insideLeft" style={{textAnchor: 'middle', fill: '#666', fontSize: '12px'}} />
            </YAxis>
            <Tooltip 
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            />
            <Bar dataKey="y" fill="#e37222" radius={[4, 4, 0, 0]} />
          </BarChart>
        );
      case 'area':
        return (
           <AreaChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis dataKey="x" tick={{fontSize: 12}}>
                 <Label value={xAxisLabel} offset={0} position="insideBottom" style={{textAnchor: 'middle', fill: '#666', fontSize: '12px'}} />
            </XAxis>
            <YAxis tick={{fontSize: 12}}>
                 <Label value={yAxisLabel} angle={-90} position="insideLeft" style={{textAnchor: 'middle', fill: '#666', fontSize: '12px'}} />
            </YAxis>
            <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
            <Area type="monotone" dataKey="y" stroke="#e37222" fill="#e37222" fillOpacity={0.2} />
          </AreaChart>
        );
      case 'line':
      default:
        return (
          <LineChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis dataKey="x" type="number" domain={['auto', 'auto']} tick={{fontSize: 12}} allowDataOverflow={false}>
                 <Label value={xAxisLabel} offset={0} position="insideBottom" dy={10} style={{textAnchor: 'middle', fill: '#666', fontSize: '12px'}} />
            </XAxis>
            <YAxis tick={{fontSize: 12}}>
                 <Label value={yAxisLabel} angle={-90} position="insideLeft" style={{textAnchor: 'middle', fill: '#666', fontSize: '12px'}} />
            </YAxis>
            <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
            <Line type="monotone" dataKey="y" stroke="#e37222" strokeWidth={2} dot={false} />
          </LineChart>
        );
    }
  };

  return (
    <div className="w-full bg-white p-4 rounded-lg border border-gray-100 mt-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-4 text-center">{title}</h3>
      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          {renderChart()}
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default OutputPlot;

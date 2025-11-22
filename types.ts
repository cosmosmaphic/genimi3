export enum CellType {
  QUERY = 'QUERY',
  MARKDOWN = 'MARKDOWN'
}

export enum OutputType {
  TEXT = 'TEXT',
  PLOT = 'PLOT',
  ERROR = 'ERROR'
}

export interface PlotDataPoint {
  x: number | string;
  y: number;
  [key: string]: any;
}

export interface PlotConfig {
  title: string;
  xAxisLabel: string;
  yAxisLabel: string;
  data: PlotDataPoint[];
  type: 'line' | 'bar' | 'area';
}

export interface CellOutput {
  type: OutputType;
  markdown?: string;
  plot?: PlotConfig;
  error?: string;
  executionTime?: number;
}

export interface Cell {
  id: string;
  type: CellType;
  content: string;
  output: CellOutput | null;
  isExecuting: boolean;
}

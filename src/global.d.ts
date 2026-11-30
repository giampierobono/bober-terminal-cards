declare const __VERSION__: string;

interface CustomCardEntry {
  type: string;
  name: string;
  description: string;
  preview?: boolean;
  documentationURL?: string;
}

interface CustomStrategyEntry {
  type: string;
  strategyType: 'dashboard' | 'view';
  name?: string;
  description?: string;
  documentationURL?: string;
}

interface Window {
  /** Card picker entries; undefined until the first custom card registers. */
  customCards?: CustomCardEntry[];
  /** Strategy picker entries; undefined until the first custom strategy registers. */
  customStrategies?: CustomStrategyEntry[];
}

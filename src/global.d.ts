declare const __VERSION__: string;

interface CustomCardEntry {
  type: string;
  name: string;
  description: string;
  preview?: boolean;
  documentationURL?: string;
}

interface Window {
  /** Card picker entries; undefined until the first custom card registers. */
  customCards?: CustomCardEntry[];
}

export interface OpenExchangeRateLatestResponse {
  disclaimer: string;
  license: string;
  timestamp: number;
  base: string;
  rates: Record<string, number>;
}

export type HistoricRatesByDay = Map<string, Record<string, number>>;

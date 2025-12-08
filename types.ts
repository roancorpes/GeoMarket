export interface BusinessLocation {
  title: string;
  address?: string;
  uri?: string; // Google Maps Link
  sourceId?: string;
  latitude?: number;
  longitude?: number;
}

export interface BusinessReportItem {
  name: string;
  phone: string;
  instagram: string;
  address: string;
}

export interface SearchParams {
  segment: string;
  city: string;
  neighborhood: string;
}

export enum AppStatus {
  IDLE,
  SEARCHING,
  RESULTS_READY,
  GENERATING_REPORT,
  REPORT_READY,
  ERROR
}

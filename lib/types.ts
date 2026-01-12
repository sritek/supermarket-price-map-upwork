export interface Supermarket {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  price: number;
  updatedAt: string;
}

export interface SupermarketGeoJSON {
  type: 'FeatureCollection';
  features: SupermarketFeature[];
}

export interface SupermarketFeature {
  type: 'Feature';
  properties: {
    id: string;
    name: string;
    price: number;
    updatedAt: string;
    color: string;
  };
  geometry: {
    type: 'Point';
    coordinates: [number, number]; // [longitude, latitude]
  };
}

export interface CSVRow {
  name: string;
  latitude: string;
  longitude: string;
  price: string;
  updated_date: string;
}

export interface TooltipData {
  name: string;
  price: number;
  updatedAt: string;
  x: number;
  y: number;
}

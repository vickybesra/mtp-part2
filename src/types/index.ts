export type Point = {
  lat: number;
  lng: number;
};

export type PolygonType = Point[];

export type GridType = 'standard' | 'zigzag';

export type CropAdviceOutput = {
  properties: {
    rowSpacing: number;
    plantSpacing: number;
    sunlight: string;
    water: string;
    soil: string;
  };
  recommendations: string;
};

export type Field = {
  id: string;
  name: string;
  polygon: PolygonType;
  gridSpacing: { horizontal: number; vertical: number };
  gridRotation: number;
  gridType: GridType;
  cropType: string;
  advice?: CropAdviceOutput;
  plantingPoints: Point[];
};

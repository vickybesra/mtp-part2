'use client';

import 'leaflet/dist/leaflet.css';
import 'leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css';
import "leaflet-defaulticon-compatibility";

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  MapContainer as LeafletMapContainer,
  TileLayer,
  useMap,
  Polygon,
  Marker,
  Polyline,
  useMapEvents,
  CircleMarker,
} from 'react-leaflet';
import type { Point, PolygonType, Field, GridType } from '@/types';
import type { DrawingMode } from '@/app/page';
import { getBoundingBox, isPointInPolygon, rotatePoint } from '@/lib/geometry';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';
import type { Marker as LeafletMarkerType } from 'leaflet';

type MapProps = {
  center: Point;
  fields: Field[];
  selectedFieldId: string | null;
  updateField: (id: string, updates: Partial<Field>) => void;
  drawingMode: DrawingMode;
  setDrawingMode: (mode: DrawingMode) => void;
  searchedLocation: Point | null;
};

function ChangeView({ center }: { center: Point }) {
  const map = useMap();
  useEffect(() => {
    map.setView([center.lat, center.lng], map.getZoom());
  }, [center, map]);
  return null;
}

function GridOverlay({
  fieldId,
  polygon,
  gridSpacing,
  gridRotation,
  gridType,
  updateField,
}: {
  fieldId: string;
  polygon: PolygonType;
  gridSpacing: { horizontal: number; vertical: number };
  gridRotation: number;
  gridType: GridType;
  updateField: (id: string, updates: Partial<Field>) => void;
}) {
  const map = useMap();
  const [gridLines, setGridLines] = useState<[number, number][][]>([]);

  useEffect(() => {
    if (!map || polygon.length < 3 || gridSpacing.horizontal <= 0 || gridSpacing.vertical <= 0) {
      setGridLines([]);
      updateField(fieldId, { plantingPoints: [] });
      return;
    }

    const bounds = getBoundingBox(polygon);
    const center = {
      lat: (bounds.ne.lat + bounds.sw.lat) / 2,
      lng: (bounds.ne.lng + bounds.sw.lng) / 2,
    };
    
    // Radius of the search area to ensure the grid covers the field fully even when rotated
    const dLat = bounds.ne.lat - bounds.sw.lat;
    const dLng = bounds.ne.lng - bounds.sw.lng;
    const radius = Math.sqrt(dLat * dLat + dLng * dLng) * 1.2; // 20% buffer

    const newGridLines: [number, number][][] = [];
    const newPlantingPoints: Point[] = [];
    
    // Spacing in degrees (approximate)
    const latSpacing = gridSpacing.vertical / 111111;
    const lngSpacing = gridSpacing.horizontal / (111111 * Math.cos(center.lat * Math.PI / 180));

    // Calculate row positions
    const rows: number[] = [];
    for (let y = -radius; y <= radius; y += latSpacing) {
      const p1 = rotatePoint({ lat: center.lat + y, lng: center.lng - radius }, center, gridRotation);
      const p2 = rotatePoint({ lat: center.lat + y, lng: center.lng + radius }, center, gridRotation);
      newGridLines.push([[p1.lat, p1.lng], [p2.lat, p2.lng]]);
      rows.push(y);
    }

    // Calculate column positions and planting points
    for (let x = -radius; x <= radius; x += lngSpacing) {
      const p1 = rotatePoint({ lat: center.lat - radius, lng: center.lng + x }, center, gridRotation);
      const p2 = rotatePoint({ lat: center.lat + radius, lng: center.lng + x }, center, gridRotation);
      newGridLines.push([[p1.lat, p1.lng], [p2.lat, p2.lng]]);

      for (let i = 0; i < rows.length; i++) {
        const y = rows[i];
        let localX = x;
        if (gridType === 'zigzag' && i % 2 !== 0) {
          localX += lngSpacing / 2;
        }
        
        const point = rotatePoint({ lat: center.lat + y, lng: center.lng + localX }, center, gridRotation);
        if (isPointInPolygon(point, polygon)) {
          newPlantingPoints.push(point);
        }
      }
    }

    setGridLines(newGridLines);
    updateField(fieldId, { plantingPoints: newPlantingPoints });
  }, [map, polygon, gridSpacing, gridRotation, gridType, fieldId, updateField]);

  return (
    <>
      {gridLines.map((line, index) => (
        <Polyline key={`gridline-${fieldId}-${index}`} positions={line} pathOptions={{color: "hsl(var(--primary))", opacity: 0.3, weight: 1}} />
      ))}
    </>
  );
}

function MapEvents({
  drawingMode,
  selectedFieldId,
  fields,
  updateField,
}: {
  drawingMode: DrawingMode;
  selectedFieldId: string | null;
  fields: Field[];
  updateField: (id: string, updates: Partial<Field>) => void;
}) {
  useMapEvents({
    click(e) {
      if (drawingMode === 'polygon' && selectedFieldId) {
        const field = fields.find(f => f.id === selectedFieldId);
        if (field) {
          const { lat, lng } = e.latlng;
          updateField(selectedFieldId, { polygon: [...field.polygon, { lat, lng }] });
        }
      }
    },
  });
  return null;
}

function DraggableMarker({ 
  point, 
  index, 
  fieldId, 
  polygon, 
  updateField 
}: { 
  point: Point, 
  index: number, 
  fieldId: string, 
  polygon: PolygonType, 
  updateField: (id: string, updates: Partial<Field>) => void 
}) {
  const markerRef = useRef<LeafletMarkerType>(null);
  const eventHandlers = useMemo(
    () => ({
      dragend() {
        const marker = markerRef.current
        if (marker != null) {
          const newLatLng = marker.getLatLng();
          const newPolygon = [...polygon];
          newPolygon[index] = { lat: newLatLng.lat, lng: newLatLng.lng };
          updateField(fieldId, { polygon: newPolygon });
        }
      },
    }),
    [polygon, index, fieldId, updateField],
  )

  return (
    <Marker
      draggable={true}
      eventHandlers={eventHandlers}
      position={[point.lat, point.lng]}
      ref={markerRef}>
    </Marker>
  );
}

export default function MapContainer({
  center,
  fields,
  selectedFieldId,
  updateField,
  drawingMode,
  setDrawingMode,
  searchedLocation,
}: MapProps) {
  
  return (
    <div className="h-full w-full relative">
       <LeafletMapContainer center={[center.lat, center.lng]} zoom={13} scrollWheelZoom={true} className="h-full w-full z-0">
        <ChangeView center={center} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapEvents drawingMode={drawingMode} selectedFieldId={selectedFieldId} fields={fields} updateField={updateField} />
        
        {fields.map((field) => (
          <div key={field.id}>
            {field.polygon.length > 0 && (
              <Polygon 
                positions={field.polygon.map(p => [p.lat, p.lng])} 
                pathOptions={{ 
                  color: field.id === selectedFieldId ? 'hsl(var(--accent))' : 'hsl(var(--primary))', 
                  fillColor: field.id === selectedFieldId ? 'hsl(var(--accent))' : 'hsl(var(--primary))', 
                  fillOpacity: 0.2, 
                  weight: field.id === selectedFieldId ? 3 : 1 
                }}
              />
            )}

            {field.id === selectedFieldId && field.polygon.map((point, index) => (
              <DraggableMarker 
                key={`marker-${field.id}-${index}`} 
                point={point} 
                index={index} 
                fieldId={field.id} 
                polygon={field.polygon} 
                updateField={updateField} 
              />
            ))}

            {field.polygon.length > 2 && (
              <GridOverlay 
                fieldId={field.id}
                polygon={field.polygon} 
                gridSpacing={field.gridSpacing} 
                gridRotation={field.gridRotation} 
                gridType={field.gridType} 
                updateField={updateField} 
              />
            )}

            {field.plantingPoints.map((point, index) => (
              <CircleMarker 
                key={`plant-${field.id}-${index}`} 
                center={[point.lat, point.lng]} 
                radius={1.5} 
                pathOptions={{ 
                  color: field.id === selectedFieldId ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))', 
                  opacity: 0.8, 
                  weight: 2, 
                  fill: true, 
                  fillColor: field.id === selectedFieldId ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))' 
                }} 
              />
            ))}
          </div>
        ))}
        
        {searchedLocation && (
          <Marker position={[searchedLocation.lat, searchedLocation.lng]} />
        )}

        {drawingMode === 'polygon' && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000]">
                <Button onClick={() => setDrawingMode(null)} variant="destructive" className="shadow-lg">
                    <X className="mr-2 h-4 w-4" />
                    Stop Drawing Field
                </Button>
            </div>
        )}
       </LeafletMapContainer>
    </div>
  );
}

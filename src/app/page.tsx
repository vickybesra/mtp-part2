'use client';

import { useState, useCallback } from 'react';
import type { Point, Field, GridType } from '@/types';
import Header from '@/components/layout/header';
import SidePanel from '@/components/agrimap/side-panel';
import dynamic from 'next/dynamic';

export type DrawingMode = 'polygon' | null;

const MapContainer = dynamic(() => import('@/components/agrimap/map-container'), {
  ssr: false,
  loading: () => <div className="flex-1 bg-muted flex items-center justify-center"><p>Loading Map...</p></div>,
});

export default function AgriMapPage() {
  const [fields, setFields] = useState<Field[]>([]);
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
  const [drawingMode, setDrawingMode] = useState<DrawingMode>(null);
  const [mapCenter, setMapCenter] = useState<Point>({ lat: 40.7128, lng: -74.0060 });
  const [searchedLocation, setSearchedLocation] = useState<Point | null>(null);

  const selectedField = fields.find(f => f.id === selectedFieldId) || null;

  const handleAddField = () => {
    const newId = Math.random().toString(36).substring(7);
    const newField: Field = {
      id: newId,
      name: `Field ${fields.length + 1}`,
      polygon: [],
      gridSpacing: { horizontal: 10, vertical: 10 },
      gridRotation: 0,
      gridType: 'standard',
      cropType: '',
      plantingPoints: [],
    };
    setFields([...fields, newField]);
    setSelectedFieldId(newId);
    setDrawingMode('polygon');
  };

  const updateField = useCallback((fieldId: string, updates: Partial<Field>) => {
    setFields(current => current.map(f => f.id === fieldId ? { ...f, ...updates } : f));
  }, []);

  const handleDeleteField = (fieldId: string) => {
    setFields(fields.filter(f => f.id !== fieldId));
    if (selectedFieldId === fieldId) {
      setSelectedFieldId(null);
      setDrawingMode(null);
    }
  };

  const handleClear = () => {
    setFields([]);
    setSelectedFieldId(null);
    setDrawingMode(null);
    setSearchedLocation(null);
  };
  
  return (
    <div className="flex flex-col h-screen bg-background text-foreground overflow-hidden">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <main className="flex-1 relative">
          <MapContainer
            center={mapCenter}
            fields={fields}
            selectedFieldId={selectedFieldId}
            updateField={updateField}
            drawingMode={drawingMode}
            setDrawingMode={setDrawingMode}
            searchedLocation={searchedLocation}
          />
        </main>
        <SidePanel
          fields={fields}
          selectedFieldId={selectedFieldId}
          setSelectedFieldId={setSelectedFieldId}
          onAddField={handleAddField}
          onDeleteField={handleDeleteField}
          updateField={updateField}
          onClear={handleClear}
          drawingMode={drawingMode}
          setDrawingMode={setDrawingMode}
          setMapCenter={setMapCenter}
          setSearchedLocation={setSearchedLocation}
        />
      </div>
    </div>
  );
}

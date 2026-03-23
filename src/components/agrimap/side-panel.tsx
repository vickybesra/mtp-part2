'use client';

import { useMemo, useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Download, PenSquare, Rows, Trash2, Columns, RotateCw, AreaChart, Search, MapPin, LayoutGrid, Plus, Layers } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Point, Field, GridType } from '@/types';
import type { DrawingMode } from '@/app/page';
import { calculatePolygonArea } from '@/lib/geometry';
import { Input } from '../ui/input';
import { useToast } from '@/hooks/use-toast';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import CropAdvisor from './crop-advisor';
import { Badge } from '../ui/badge';
import { ScrollArea } from '../ui/scroll-area';

type SidePanelProps = {
  fields: Field[];
  selectedFieldId: string | null;
  setSelectedFieldId: (id: string | null) => void;
  onAddField: () => void;
  onDeleteField: (id: string) => void;
  updateField: (id: string, updates: Partial<Field>) => void;
  onClear: () => void;
  drawingMode: DrawingMode;
  setDrawingMode: (mode: DrawingMode) => void;
  setMapCenter: (center: Point) => void;
  setSearchedLocation: (location: Point) => void;
};

export default function SidePanel({
  fields,
  selectedFieldId,
  setSelectedFieldId,
  onAddField,
  onDeleteField,
  updateField,
  onClear,
  drawingMode,
  setDrawingMode,
  setMapCenter,
  setSearchedLocation,
}: SidePanelProps) {
  const { toast } = useToast();
  const [areaUnit, setAreaUnit] = useState<'acres' | 'hectares' | 'm²'>('acres');
  const [coords, setCoords] = useState({ lat: '', lng: '' });

  const selectedField = useMemo(() => fields.find(f => f.id === selectedFieldId) || null, [fields, selectedFieldId]);

  const handleCoordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCoords(prev => ({ ...prev, [name]: value }));
  };

  const handleGoToLocation = () => {
    const lat = parseFloat(coords.lat);
    const lng = parseFloat(coords.lng);
    if (!isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
        const location = { lat, lng };
        setMapCenter(location);
        setSearchedLocation(location);
    } else {
        toast({
            variant: 'destructive',
            title: 'Invalid Coordinates',
            description: 'Please enter valid latitude (-90 to 90) and longitude (-180 to 180).',
        });
    }
  };

  const displayArea = (polygonArea: number) => {
    if (polygonArea === 0) return '0.00';
    let area = 0;
    switch(areaUnit) {
      case 'acres':
        area = polygonArea / 4046.86;
        break;
      case 'hectares':
        area = polygonArea / 10000;
        break;
      case 'm²':
        area = polygonArea;
        break;
    }
    return area.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const handleExport = (format: 'csv' | 'geojson') => {
    if (!selectedField) return;
    let dataStr = '';
    let fileName = '';
    let fileType = '';

    if (format === 'csv') {
      fileName = `${selectedField.name}_points.csv`;
      fileType = 'text/csv';
      const csvRows = ['latitude,longitude', ...selectedField.plantingPoints.map(p => `${p.lat},${p.lng}`)];
      dataStr = csvRows.join('\n');
    } else if (format === 'geojson') {
      fileName = `${selectedField.name}.geojson`;
      fileType = 'application/json';
      const geojsonData = {
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            geometry: {
              type: 'Polygon',
              coordinates: [[...selectedField.polygon.map(p => [p.lng, p.lat]), [selectedField.polygon[0].lng, selectedField.polygon[0].lat]]]
            },
            properties: { 
              name: selectedField.name,
              area_sqm: calculatePolygonArea(selectedField.polygon),
              crop: selectedField.cropType
            }
          },
          ...selectedField.plantingPoints.map(p => ({
            type: 'Feature',
            geometry: { type: 'Point', coordinates: [p.lng, p.lat] },
            properties: { name: 'Planting Point' }
          }))
        ]
      };
      dataStr = JSON.stringify(geojsonData, null, 2);
    }
    
    const blob = new Blob([dataStr], { type: fileType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <aside className="w-96 bg-card border-l overflow-y-auto p-4 flex flex-col gap-6">
      <Card className="border-primary/20 bg-primary/5">
        <CardHeader className="pb-3">
          <CardTitle className="font-headline flex items-center justify-between text-lg">
            <div className="flex items-center gap-2">
              <Layers className="h-5 w-5 text-primary" />
              Fields Manager
            </div>
            <Button size="sm" onClick={onAddField} className="h-8">
              <Plus className="h-4 w-4 mr-1" /> Add
            </Button>
          </CardTitle>
          <CardDescription>Manage multiple farmland boundaries.</CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-48 rounded-md border bg-background p-2">
            {fields.length === 0 ? (
              <p className="text-center text-xs text-muted-foreground py-10">No fields added yet.</p>
            ) : (
              <div className="space-y-2">
                {fields.map(field => (
                  <div 
                    key={field.id}
                    onClick={() => setSelectedFieldId(field.id)}
                    className={`flex items-center justify-between p-2 rounded-md cursor-pointer border transition-colors ${field.id === selectedFieldId ? 'bg-primary/10 border-primary' : 'hover:bg-muted border-transparent'}`}
                  >
                    <div className="flex flex-col">
                      <span className="text-sm font-bold">{field.name}</span>
                      <span className="text-[10px] text-muted-foreground">{field.cropType || 'No crop set'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-[10px]">
                        {field.plantingPoints.length} plants
                      </Badge>
                      <Button 
                        size="icon" 
                        variant="ghost" 
                        className="h-6 w-6 text-destructive hover:text-destructive hover:bg-destructive/10"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteField(field.id);
                        }}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>

      {selectedField && (
        <>
          <CropAdvisor 
            field={selectedField} 
            onAdviceReceived={(advice) => updateField(selectedField.id, { advice })} 
          />
          
          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-lg flex items-center justify-between">
                Field boundary
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => updateField(selectedField.id, { polygon: [] })}
                >
                  Clear Points
                </Button>
              </CardTitle>
              <CardDescription>Draw field boundaries for <strong>{selectedField.name}</strong>.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Button
                onClick={() => setDrawingMode('polygon')}
                disabled={drawingMode === 'polygon'}
                variant={drawingMode === 'polygon' ? 'secondary' : 'default'}
                className="w-full"
              >
                <PenSquare className="mr-2 h-4 w-4" />
                {selectedField.polygon.length === 0 ? 'Start Drawing' : 'Edit Polygon'}
              </Button>
              
              {selectedField.polygon.length > 2 && (
                <div className="p-4 bg-muted/50 rounded-lg border">
                  <div className="flex items-center justify-between mb-2">
                    <Label htmlFor="area-unit" className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                      <AreaChart className="h-4 w-4" />
                      Calculated Area
                    </Label>
                    <Select value={areaUnit} onValueChange={(value: 'acres' | 'hectares' | 'm²') => setAreaUnit(value)}>
                      <SelectTrigger id="area-unit" className="w-[100px] h-7 focus:ring-primary text-xs">
                        <SelectValue placeholder="Unit" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="acres">Acres</SelectItem>
                        <SelectItem value="hectares">Hectares</SelectItem>
                        <SelectItem value="m²">m²</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <p className="text-2xl font-bold font-headline text-foreground">
                    {displayArea(calculatePolygonArea(selectedField.polygon))} <span className="text-sm font-medium text-muted-foreground">{areaUnit}</span>
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-lg">Grid Layout</CardTitle>
              <CardDescription>Adjust pattern for {selectedField.name}.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-3">
                    <Label className="flex items-center gap-2"><LayoutGrid className="h-4 w-4 text-muted-foreground"/>Grid Pattern</Label>
                    <RadioGroup value={selectedField.gridType} onValueChange={(value: GridType) => updateField(selectedField.id, { gridType: value })} className="flex gap-4 pt-1">
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="standard" id="pattern-standard" />
                            <Label htmlFor="pattern-standard" className="font-normal">Standard</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="zigzag" id="pattern-zigzag" />
                            <Label htmlFor="pattern-zigzag" className="font-normal">Zig-zag</Label>
                        </div>
                    </RadioGroup>
                </div>
                <div className="space-y-3">
                    <Label htmlFor="h-spacing" className="flex items-center gap-2"><Columns className="h-4 w-4 text-muted-foreground"/>Row Spacing (meters)</Label>
                    <Slider id="h-spacing" value={[selectedField.gridSpacing.horizontal]} onValueChange={([v]) => updateField(selectedField.id, { gridSpacing: { ...selectedField.gridSpacing, horizontal: v } })} min={0} max={50} step={0.1} />
                    <div className="text-right text-xs text-muted-foreground">{selectedField.gridSpacing.horizontal.toFixed(1)}m</div>
                </div>
                <div className="space-y-3">
                    <Label htmlFor="v-spacing" className="flex items-center gap-2"><Rows className="h-4 w-4 text-muted-foreground"/>Plant Spacing (meters)</Label>
                    <Slider id="v-spacing" value={[selectedField.gridSpacing.vertical]} onValueChange={([v]) => updateField(selectedField.id, { gridSpacing: { ...selectedField.gridSpacing, vertical: v } })} min={0} max={50} step={0.1} />
                    <div className="text-right text-xs text-muted-foreground">{selectedField.gridSpacing.vertical.toFixed(1)}m</div>
                </div>
                <div className="space-y-3">
                    <Label htmlFor="rotation" className="flex items-center gap-2"><RotateCw className="h-4 w-4 text-muted-foreground"/>Grid Rotation</Label>
                    <Slider id="rotation" value={[selectedField.gridRotation]} onValueChange={([v]) => updateField(selectedField.id, { gridRotation: v })} min={0} max={90} step={1} />
                    <div className="text-right text-xs text-muted-foreground">{selectedField.gridRotation}°</div>
                </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-lg">Export Data</CardTitle>
              <CardDescription>Download layout for {selectedField.name}.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
                <p className="text-sm text-muted-foreground">Plants: <strong>{selectedField.plantingPoints.length.toLocaleString()}</strong></p>
                <Button onClick={() => handleExport('csv')} disabled={selectedField.plantingPoints.length === 0} variant="outline" className="w-full text-xs">
                    <Download className="mr-2 h-4 w-4" />
                    Export CSV
                </Button>
                <Button onClick={() => handleExport('geojson')} disabled={selectedField.polygon.length === 0} variant="outline" className="w-full text-xs">
                    <Download className="mr-2 h-4 w-4" />
                    Export GeoJSON
                </Button>
            </CardContent>
          </Card>
        </>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2 text-lg">
            <Search className="h-5 w-5 text-muted-foreground" />
             Global Search
          </CardTitle>
          <CardDescription>Find a location using coordinates.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <div className="flex-1 space-y-2">
              <Label htmlFor="lat-input">Latitude</Label>
              <Input id="lat-input" name="lat" type="number" placeholder="40.71" value={coords.lat} onChange={handleCoordChange} />
            </div>
            <div className="flex-1 space-y-2">
              <Label htmlFor="lng-input">Longitude</Label>
              <Input id="lng-input" name="lng" type="number" placeholder="-74.0" value={coords.lng} onChange={handleCoordChange} />
            </div>
          </div>
          <Button onClick={handleGoToLocation} className="w-full">
            <MapPin className="mr-2 h-4 w-4" /> Go to Location
          </Button>
          <Button variant="ghost" onClick={onClear} className="w-full text-destructive">
            <Trash2 className="mr-2 h-4 w-4" /> Reset All Fields
          </Button>
        </CardContent>
      </Card>
    </aside>
  );
}

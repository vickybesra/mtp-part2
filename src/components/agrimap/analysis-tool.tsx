'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { runPlantDensityAnalysis } from '@/app/actions';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { PolygonType } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader, Sparkles } from 'lucide-react';

const formSchema = z.object({
  cropType: z.string().min(2, {
    message: 'Crop type must be at least 2 characters.',
  }),
  spacingCriteria: z.string().min(10, {
    message: 'Spacing criteria must be at least 10 characters.',
  }),
});

type AnalysisResult = {
  recommendations: string;
  optimizedGridData: string;
  plantCount: number;
};

export default function AnalysisTool({ polygon }: { polygon: PolygonType }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      cropType: '',
      spacingCriteria: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (polygon.length < 3) {
      toast({
        variant: 'destructive',
        title: 'Invalid Farmland',
        description: 'Please draw a valid polygon with at least 3 points.',
      });
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const farmlandData = JSON.stringify({
        type: 'Feature',
        properties: {},
        geometry: {
          type: 'Polygon',
          coordinates: [[...polygon.map(p => [p.lng, p.lat]), [polygon[0].lng, polygon[0].lat]]],
        },
      });

      const analysisResult = await runPlantDensityAnalysis({ ...values, farmlandData });
      if (analysisResult) {
        setResult(analysisResult);
      } else {
        throw new Error('Analysis failed to return a result.');
      }
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: error instanceof Error ? error.message : 'An unknown error occurred.',
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline">
          <Sparkles className="w-6 h-6 text-accent" />
          AI Density Analysis
        </CardTitle>
        <CardDescription>Get AI-powered recommendations for optimal planting.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="cropType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Crop Type</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Corn, Soybeans" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="spacingCriteria"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Spacing Criteria</FormLabel>
                  <FormControl>
                    <Textarea placeholder="e.g., 30-inch rows, high-density" {...field} />
                  </FormControl>
                  <FormDescription>Describe your desired spacing, density, or buffer zones.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={loading} className="w-full bg-primary hover:bg-primary/90">
              {loading ? (
                <>
                  <Loader className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                'Run Analysis'
              )}
            </Button>
          </form>
        </Form>
        {result && (
          <Alert className="mt-6">
            <Sparkles className="h-4 w-4" />
            <AlertTitle className="font-headline">Analysis Complete!</AlertTitle>
            <AlertDescription className="space-y-2">
              <p><strong>Recommendations:</strong> {result.recommendations}</p>
              <p><strong>Estimated Plant Count:</strong> {result.plantCount.toLocaleString()}</p>
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}

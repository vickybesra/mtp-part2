'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { runCropAdvice } from '@/app/actions';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader, Sparkles, Droplets, Sun, Sprout, Ruler } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Field, CropAdviceOutput } from '@/types';

const formSchema = z.object({
  cropType: z.string().min(2, {
    message: 'Crop name must be at least 2 characters.',
  }),
});

type CropAdvisorProps = {
  field: Field;
  onAdviceReceived: (advice: CropAdviceOutput) => void;
};

export default function CropAdvisor({ field, onAdviceReceived }: CropAdvisorProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      cropType: field.cropType || '',
    },
  });

  // Sync form when field changes
  useEffect(() => {
    form.reset({ cropType: field.cropType || '' });
  }, [field.id, field.cropType, form]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    
    try {
      const adviceResult = await runCropAdvice(values);
      if (adviceResult) {
        onAdviceReceived(adviceResult);
        toast({
          title: 'Advice Received',
          description: `Optimization properties for ${values.cropType} applied.`,
        });
      } else {
        throw new Error('No advice received.');
      }
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Advisor Error',
        description: error?.message || 'Failed to fetch crop advice. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  }

  const result = field.advice;

  return (
    <Card className="border-accent/20 shadow-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline text-lg">
          <Sparkles className="w-5 h-5 text-accent" />
          AI Advisor: {field.name}
        </CardTitle>
        <CardDescription>Expert properties for this specific field.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="cropType"
              render={({ field: formField }) => (
                <FormItem>
                  <FormLabel>Crop Type</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Tomato, Lavender..." {...formField} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? (
                <>
                  <Loader className="mr-2 h-4 w-4 animate-spin" />
                  Generating Advice...
                </>
              ) : (
                'Get Optimized Spacing'
              )}
            </Button>
          </form>
        </Form>

        {result && (
          <div className="mt-4 space-y-4 animate-in fade-in slide-in-from-top-2 duration-500">
            <div className="grid grid-cols-2 gap-2">
              <div className="p-3 bg-muted/50 rounded-lg border border-border/50 flex items-center gap-2">
                <Ruler className="w-4 h-4 text-primary shrink-0" />
                <div className="text-xs">
                  <div className="font-bold">{result.properties.rowSpacing}m</div>
                  <div className="text-muted-foreground">Row Gap</div>
                </div>
              </div>
              <div className="p-3 bg-muted/50 rounded-lg border border-border/50 flex items-center gap-2">
                <Ruler className="w-4 h-4 text-primary shrink-0" />
                <div className="text-xs">
                  <div className="font-bold">{result.properties.plantSpacing}m</div>
                  <div className="text-muted-foreground">Plant Gap</div>
                </div>
              </div>
              
              <div className="col-span-2 p-3 bg-muted/50 rounded-lg border border-border/50 flex items-center gap-3">
                <Sun className="w-5 h-5 text-accent shrink-0" />
                <div className="text-xs">
                  <div className="text-muted-foreground font-medium mb-0.5">Sunlight</div>
                  <div className="font-bold leading-tight">
                    {result.properties.sunlight}
                  </div>
                </div>
              </div>

              <div className="col-span-2 p-3 bg-muted/50 rounded-lg border border-border/50 flex items-center gap-3">
                <Droplets className="w-5 h-5 text-blue-500 shrink-0" />
                <div className="text-xs">
                  <div className="text-muted-foreground font-medium mb-0.5">Water</div>
                  <div className="font-bold leading-tight">
                    {result.properties.water}
                  </div>
                </div>
              </div>
            </div>

            <Alert className="bg-primary/5 border-primary/20">
              <Sprout className="h-4 w-4 text-primary" />
              <AlertTitle className="text-sm font-semibold">Agronomist Tips</AlertTitle>
              <AlertDescription className="text-xs leading-relaxed mt-1 text-muted-foreground">
                {result.recommendations}
              </AlertDescription>
            </Alert>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

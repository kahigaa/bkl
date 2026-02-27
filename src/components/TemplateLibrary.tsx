'use client';

import useLocalStorage from '@/hooks/useLocalStorage';
import type { PastryTemplate } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';

interface TemplateLibraryProps {
  onApplyTemplate?: (template: PastryTemplate) => void;
}

export default function TemplateLibrary({ onApplyTemplate }: TemplateLibraryProps) {
  const [templates] = useLocalStorage<PastryTemplate[]>('pastry-templates', []);

  if (!templates.length) {
    return (
      <Card className="w-full max-w-4xl mx-auto shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Saved Templates</CardTitle>
          <CardDescription>No templates saved yet. Create a log and save it as a template to see it here.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-4xl mx-auto shadow-lg">
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Saved Templates</CardTitle>
        <CardDescription>Review your saved pastry templates and quickly apply them to new logs.</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="max-h-[500px] pr-4">
          <div className="space-y-4">
            {templates.map(template => (
              <div key={template.id} className="border rounded-lg p-4 hover:border-primary transition-colors">
                <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                  <div>
                    <h3 className="text-xl font-headline">{template.pastryType}</h3>
                    <p className="text-sm text-muted-foreground">Ingredients</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => onApplyTemplate?.(template)}>
                    Use Template
                  </Button>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {template.ingredients.map((ingredient, idx) => (
                    <Badge key={`${template.id}-${ingredient.name}-${idx}`} variant="secondary">
                      {ingredient.name} ({ingredient.unit} / {ingredient.costUnit})
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}


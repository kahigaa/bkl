'use client';

import useLocalStorage from '@/hooks/useLocalStorage';
import type { LogEntry } from '@/lib/types';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { format } from 'date-fns';
import { formatCurrency, calculateIngredientCost } from '@/lib/utils';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { ScrollArea } from './ui/scroll-area';
import { Inbox } from 'lucide-react';
import React from 'react';

export default function LogViewer() {
  const [logs] = useLocalStorage<LogEntry[]>('pastry-logs', []);

  const sortedLogs = React.useMemo(() => {
    return [...logs].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [logs]);

  if (sortedLogs.length === 0) {
    return (
      <div className="text-center py-16 px-4 border-2 border-dashed rounded-lg">
        <Inbox className="mx-auto h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-lg font-medium font-headline">No Logs Yet</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          You haven&apos;t saved any pastry logs. Go create one!
        </p>
      </div>
    )
  }

  return (
    <div className="w-full max-w-3xl mx-auto">
      <Accordion type="single" collapsible className="w-full space-y-4">
        {sortedLogs.map((log) => (
          <AccordionItem value={log.id} key={log.id} className="border-b-0">
            <Card className="shadow-md transition-shadow hover:shadow-lg">
              <AccordionTrigger className="p-6 text-left hover:no-underline">
                <div className="flex justify-between items-center w-full">
                  <div>
                    <h3 className="text-xl font-headline">{log.pastryType}</h3>
                    <p className="text-sm text-muted-foreground">{format(new Date(log.date), 'PPP')}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold text-accent-foreground">{formatCurrency(log.totalCost)}</p>
                    <p className="text-xs text-muted-foreground">Total Cost</p>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="px-6 pb-6">
                  <h4 className="font-semibold mb-2 font-headline">Ingredient Details</h4>
                  <ScrollArea className="h-60 w-full rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Ingredient</TableHead>
                          <TableHead className="text-center">Quantity Used</TableHead>
                          <TableHead className="text-right">Unit Cost</TableHead>
                          <TableHead className="text-right">Cost Used</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {log.ingredients.map((ing) => (
                          <TableRow key={ing.id}>
                            <TableCell>{ing.name}</TableCell>
                            <TableCell className="text-center">{ing.quantity} {ing.unit}</TableCell>
                            <TableCell className="text-right">{`${formatCurrency(ing.unitCost)} / ${ing.costUnit}`}</TableCell>
                            <TableCell className="text-right font-medium">{formatCurrency(calculateIngredientCost(ing.quantity, ing.unit, ing.unitCost, ing.costUnit))}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </ScrollArea>
                </div>
              </AccordionContent>
            </Card>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}

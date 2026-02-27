'use client';

import { useMemo, useState } from 'react';
import useLocalStorage from '@/hooks/useLocalStorage';
import type { LogEntry } from '@/lib/types';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { format, parseISO, startOfDay, startOfMonth } from 'date-fns';
import { calculateIngredientCost, formatCurrency } from '@/lib/utils';
import { ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';

function toDateKey(date: Date) {
  return format(date, 'yyyy-MM-dd');
}

export default function CalendarLogViewer() {
  const [logs] = useLocalStorage<LogEntry[]>('pastry-logs', []);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);

  const logsByDate = useMemo(() => {
    return logs.reduce<Record<string, LogEntry[]>>((acc, log) => {
      const key = toDateKey(startOfDay(new Date(log.date)));
      acc[key] = acc[key] ? [...acc[key], log] : [log];
      return acc;
    }, {});
  }, [logs]);

  const dateKeys = useMemo(() => Object.keys(logsByDate), [logsByDate]);
  const highlightedDates = useMemo(() => dateKeys.map(dateStr => parseISO(dateStr)), [dateKeys]);
  const activeKey = selectedDate ? toDateKey(startOfDay(selectedDate)) : undefined;
  const activeLogs = useMemo(() => {
    if (!activeKey) {
      return [];
    }

    return logsByDate[activeKey] ?? [];
  }, [activeKey, logsByDate]);
  const totalCostForDay = useMemo(() => {
    return activeLogs.reduce((sum, log) => sum + log.totalCost, 0);
  }, [activeLogs]);

  const [monthCursor, setMonthCursor] = useState<Date>(selectedDate ? startOfMonth(selectedDate) : startOfMonth(new Date()));

  const totalCostForMonth = useMemo(() => {
    const monthKey = format(monthCursor, 'yyyy-MM');
    return logs.reduce((sum, log) => {
      const logMonthKey = format(startOfMonth(new Date(log.date)), 'yyyy-MM');
      return logMonthKey === monthKey ? sum + log.totalCost : sum;
    }, 0);
  }, [logs, monthCursor]);

  const handleMonthChange = (month: Date) => {
    setMonthCursor(startOfMonth(month));
  };

  const downloadMonthLogs = () => {
    const monthKey = format(monthCursor, 'yyyy-MM');
    const monthLogs = logs.filter(log => {
      const logMonthKey = format(startOfMonth(new Date(log.date)), 'yyyy-MM');
      return logMonthKey === monthKey;
    });

    if (monthLogs.length === 0) {
      return;
    }

    const header = ['Date', 'Time', 'Pastry Type', 'Total Cost', 'Ingredients'].join(',');
    const rows = monthLogs.map(log => {
      const dateObj = new Date(log.date);
      const dateStr = format(dateObj, 'yyyy-MM-dd');
      const timeStr = format(dateObj, 'HH:mm');
      const ingredientsStr = log.ingredients
        .map(ing => `${ing.name} (${ing.quantity} ${ing.unit} @ ${ing.unitCost}/${ing.costUnit})`)
        .join(' | ');

      const cells = [dateStr, timeStr, log.pastryType, log.totalCost.toFixed(2), ingredientsStr];
      return cells
        .map(cell => {
          const safe = String(cell).replace(/"/g, '""');
          return `"${safe}"`;
        })
        .join(',');
    });

    const csvContent = [header, ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `pastrylog-${monthKey}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const toggleExpanded = (logId: string) => {
    setExpandedLogId(prev => (prev === logId ? null : logId));
  };

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="font-headline text-3xl">View Logs</CardTitle>
        <CardDescription>Select a date to review all logs created that day.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6 md:grid-cols-[320px,1fr]">
        <div className="space-y-4">
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={setSelectedDate}
            month={monthCursor}
            onMonthChange={handleMonthChange}
            modifiers={{ hasLog: highlightedDates }}
            modifiersClassNames={{
              hasLog: 'bg-primary/30 text-primary-foreground hover:bg-primary/40',
            }}
            className="rounded-md border"
          />
          <div className="rounded-lg border bg-card/60 p-4 text-sm flex items-center justify-between gap-4">
            <div className="font-semibold">
              <p className="text-muted-foreground">Monthly total</p>
              <p className="text-lg text-foreground">
                {format(monthCursor, 'MMMM yyyy')}
              </p>
              <p className="text-xl text-accent-foreground mt-1">{formatCurrency(totalCostForMonth)}</p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={downloadMonthLogs}>
              Download month (.csv)
            </Button>
          </div>
        </div>
        <div className="space-y-4">
          {activeLogs.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center rounded-lg border border-dashed p-6 text-center text-muted-foreground">
              No logs recorded for this date.
            </div>
          ) : (
            <div className="flex flex-col h-[500px] rounded-lg border bg-card/60 p-4 shadow-inner">
              <ScrollArea className="flex-1 pr-4">
                <div className="space-y-4">
                  {activeLogs
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .map(log => {
                      const isExpanded = expandedLogId === log.id;
                      return (
                        <div key={log.id} className="rounded-lg border shadow-sm">
                          <button
                            type="button"
                            className="w-full px-4 py-3 flex items-center justify-between text-left"
                            onClick={() => toggleExpanded(log.id)}
                            aria-expanded={isExpanded}
                          >
                            <div>
                              <h3 className="text-xl font-headline">{log.pastryType}</h3>
                              <p className="text-sm text-muted-foreground">{format(new Date(log.date), 'p')}</p>
                            </div>
                            <div className="flex items-center gap-3">
                              <div className="text-right">
                                <p className="text-lg font-semibold text-accent-foreground">{formatCurrency(log.totalCost)}</p>
                                <p className="text-xs text-muted-foreground">Total Cost</p>
                              </div>
                              <ChevronDown
                                className={`h-5 w-5 text-muted-foreground transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                              />
                            </div>
                          </button>
                          {isExpanded && (
                            <div className="px-4 pb-4">
                              <Separator className="my-3" />
                              <div className="space-y-2">
                                {log.ingredients.map(ingredient => (
                                  <div key={ingredient.id} className="flex items-center justify-between text-sm">
                                    <span className="font-medium">{ingredient.name}</span>
                                    <span className="text-muted-foreground">
                                      {ingredient.quantity} {ingredient.unit} ·{' '}
                                      {formatCurrency(
                                        calculateIngredientCost(
                                          ingredient.quantity,
                                          ingredient.unit,
                                          ingredient.unitCost,
                                          ingredient.costUnit,
                                        ),
                                      )}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>
              </ScrollArea>
              <Separator className="my-4" />
              <div className="flex items-center justify-between text-sm font-semibold">
                <span>Combined daily total</span>
                <span className="text-lg text-accent-foreground">{formatCurrency(totalCostForDay)}</span>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}


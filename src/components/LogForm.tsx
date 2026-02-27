'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import * as z from 'zod';
import { CalendarIcon, PlusCircle, Save, Trash2, WandSparkles } from 'lucide-react';
import { format } from 'date-fns';
import { cn, formatCurrency, calculateIngredientCost } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { suggestIngredients } from '@/app/actions';
import { useState, useMemo, useCallback, useEffect } from 'react';
import type { LogEntry, PastryTemplate } from '@/lib/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import useLocalStorage from '@/hooks/useLocalStorage';

const ingredientSchema = z.object({
  id: z.string(),
  name: z.string().min(1, 'Ingredient name is required.'),
  quantity: z.coerce.number().min(0, 'Quantity must be positive.'),
  unit: z.string().min(1, 'Unit is required.'),
  unitCost: z.coerce.number().min(0, 'Unit cost must be positive.'),
  costUnit: z.string().min(1, 'Cost unit is required.'),
});

const logSchema = z.object({
  pastryType: z.string().min(1, 'Pastry type is required.'),
  date: z.date({ required_error: 'A date is required.' }),
  ingredients: z.array(ingredientSchema).min(1, 'At least one ingredient is required.'),
});

type LogFormValues = z.infer<typeof logSchema>;

const createDefaultIngredients = () => [
  { name: 'Flour', unit: 'g', costUnit: 'kg' },
  { name: 'Sugar', unit: 'g', costUnit: 'kg' },
  { name: 'Butter', unit: 'g', costUnit: 'kg' },
  { name: 'Eggs', unit: 'pcs', costUnit: 'pcs' },
  { name: 'Milk', unit: 'ml', costUnit: 'l' },
  { name: 'Vanilla Extract', unit: 'ml', costUnit: 'l' },
  { name: 'Baking Powder', unit: 'g', costUnit: 'kg' },
  { name: 'Salt', unit: 'g', costUnit: 'kg' },
].map(ing => ({ ...ing, id: crypto.randomUUID(), quantity: 0, unitCost: 0 }));

const initialDefaultValues: LogFormValues = {
  pastryType: '',
  date: new Date(),
  ingredients: createDefaultIngredients(),
};

interface LogFormProps {
  logs: LogEntry[];
  setLogs: (value: LogEntry[] | ((val: LogEntry[]) => LogEntry[])) => void;
  templateToApply?: PastryTemplate | null;
  onTemplateApplied?: () => void;
}

export default function LogForm({ logs, setLogs, templateToApply, onTemplateApplied }: LogFormProps) {
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [templates, setTemplates] = useLocalStorage<PastryTemplate[]>('pastry-templates', []);
  const { toast } = useToast();

  const form = useForm<LogFormValues>({
    resolver: zodResolver(logSchema),
    defaultValues: initialDefaultValues,
  });

  const { fields, append, remove, replace } = useFieldArray({
    control: form.control,
    name: 'ingredients',
  });

  const { reset, getValues } = form;
  const watchedIngredients = useWatch({
    control: form.control,
    name: 'ingredients',
  });
  const applyTemplate = useCallback(
    (template: PastryTemplate) => {
      const newIngredients = template.ingredients.map(ing => ({
        ...ing,
        id: crypto.randomUUID(),
        quantity: 0,
        unitCost: 0,
      }));

      const currentValues = getValues();
      reset({
        ...currentValues,
        pastryType: template.pastryType,
        ingredients: newIngredients,
      });

      toast({
        title: 'Template Applied!',
        description: `Applied the "${template.pastryType}" template.`,
      });
    },
    [getValues, reset, toast],
  );

  const handleTemplateApply = useCallback(
    (pastryType: string | undefined) => {
      if (!pastryType) {
        return;
      }

      const matchedTemplate = templates.find(t => t.pastryType.toLowerCase() === pastryType.toLowerCase());

      if (!matchedTemplate) {
        return;
      }

      applyTemplate(matchedTemplate);
    },
    [templates, applyTemplate],
  );

  useEffect(() => {
    if (templateToApply) {
      applyTemplate(templateToApply);
      onTemplateApplied?.();
    }
  }, [templateToApply, applyTemplate, onTemplateApplied]);


  const handleSuggestIngredients = async () => {
    const pastryType = form.getValues('pastryType');
    if (!pastryType) {
      form.setError('pastryType', { type: 'manual', message: 'Please enter a pastry type to get suggestions.' });
      return;
    }

    setIsSuggesting(true);
    const result = await suggestIngredients({ pastryType });
    setIsSuggesting(false);

    if (result.success && result.data) {
      const newIngredients = result.data.ingredients.map(name => ({
        id: crypto.randomUUID(),
        name,
        quantity: 0,
        unit: 'g',
        unitCost: 0,
        costUnit: 'kg'
      }));
      replace(newIngredients);
      toast({
        title: 'Ingredients Suggested!',
        description: `We've added some ingredient suggestions for ${pastryType}.`,
      })
    } else {
      toast({
        variant: 'destructive',
        title: 'Suggestion Failed',
        description: result.error,
      })
    }
  };

  const totalCost = useMemo(() => (watchedIngredients || []).reduce((acc, ingredient) => {
    const { quantity, unit, unitCost, costUnit } = ingredient;
    return acc + calculateIngredientCost(Number(quantity) || 0, unit, Number(unitCost) || 0, costUnit);
  }, 0), [watchedIngredients]);

  const onSubmit = (data: LogFormValues) => {
    const newLog: LogEntry = {
      id: crypto.randomUUID(),
      pastryType: data.pastryType,
      date: data.date.toISOString(),
      ingredients: data.ingredients,
      totalCost: totalCost,
    };

    setLogs([newLog, ...logs]);
    toast({
      title: 'Log Saved!',
      description: `Your log for ${data.pastryType} has been saved.`,
    });
    form.reset(initialDefaultValues);
  };

  const saveAsTemplate = useCallback(() => {
    const data = form.getValues();
    if (!data.pastryType) {
      form.setError('pastryType', { message: 'Pastry type is required to save a template.' });
      return;
    }
    const existingTemplateIndex = templates.findIndex(t => t.pastryType.toLowerCase() === data.pastryType.toLowerCase());

    const newTemplate: PastryTemplate = {
      id: existingTemplateIndex !== -1 ? templates[existingTemplateIndex].id : crypto.randomUUID(),
      pastryType: data.pastryType,
      ingredients: data.ingredients.map(({ name, unit, costUnit }) => ({ name, unit, costUnit })),
    };

    if (existingTemplateIndex !== -1) {
      const updatedTemplates = [...templates];
      updatedTemplates[existingTemplateIndex] = newTemplate;
      setTemplates(updatedTemplates);
      toast({ title: 'Template Updated!', description: `The template for ${data.pastryType} has been updated.` });
    } else {
      setTemplates([newTemplate, ...templates]);
      toast({ title: 'Template Saved!', description: `A new template for ${data.pastryType} has been saved.` });
    }
  }, [form, templates, setTemplates, toast]);
  

  return (
    <Card className="w-full max-w-4xl mx-auto shadow-lg">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardHeader>
            <CardTitle className="font-headline text-3xl">Create New Log</CardTitle>
            <CardDescription>Fill in the details of your pastry creation.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="pastryType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Pastry Type</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., Vanilla Cake"
                        {...field}
                        onBlur={event => {
                          field.onBlur();
                          handleTemplateApply(event.target.value);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={'outline'}
                            className={cn('w-full pl-3 text-left font-normal', !field.value && 'text-muted-foreground')}
                          >
                            {field.value ? format(field.value, 'PPP') : <span>Pick a date</span>}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-semibold font-headline">Ingredients</h3>
                <Button type="button" variant="outline" size="sm" onClick={handleSuggestIngredients} disabled={isSuggesting}>
                  <WandSparkles className="mr-2 h-4 w-4" />
                  Suggest with AI
                </Button>
              </div>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-1/4">Ingredient</TableHead>
                      <TableHead>Quantity Used</TableHead>
                      <TableHead>Unit</TableHead>
                      <TableHead className="w-1/3">Unit Cost</TableHead>
                      <TableHead className="text-right">Cost Used</TableHead>
                      <TableHead className="w-[50px]"> </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {fields.map((item, index) => {
                      const watchedIngredient = watchedIngredients?.[index];
                      const costUsed = watchedIngredient ? calculateIngredientCost(
                        Number(watchedIngredient.quantity) || 0,
                        watchedIngredient.unit,
                        Number(watchedIngredient.unitCost) || 0,
                        watchedIngredient.costUnit
                      ) : 0;

                      return (
                        <TableRow key={item.id}>
                          <TableCell>
                            <FormField control={form.control} name={`ingredients.${index}.name`} render={({ field }) => <Input {...field} />} />
                          </TableCell>
                          <TableCell>
                            <FormField control={form.control} name={`ingredients.${index}.quantity`} render={({ field }) => <Input type="number" step="0.01" {...field} />} />
                          </TableCell>
                          <TableCell>
                            <FormField
                              control={form.control}
                              name={`ingredients.${index}.unit`}
                              render={({ field }) => (
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="kg">kg</SelectItem>
                                    <SelectItem value="g">g</SelectItem>
                                    <SelectItem value="l">l</SelectItem>
                                    <SelectItem value="ml">ml</SelectItem>
                                    <SelectItem value="pcs">pcs</SelectItem>
                                    <SelectItem value="tsp">tsp</SelectItem>
                                  </SelectContent>
                                </Select>
                              )}
                            />
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <FormField control={form.control} name={`ingredients.${index}.unitCost`} render={({ field }) => <Input type="number" step="0.01" {...field} className="w-20" />} />
                              <span className="text-muted-foreground">/</span>
                              <FormField
                                control={form.control}
                                name={`ingredients.${index}.costUnit`}
                                render={({ field }) => (
                                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                      <SelectTrigger><SelectValue /></SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                      <SelectItem value="kg">kg</SelectItem>
                                      <SelectItem value="g">g</SelectItem>
                                      <SelectItem value="l">l</SelectItem>
                                      <SelectItem value="ml">ml</SelectItem>
                                      <SelectItem value="pcs">pcs</SelectItem>
                                      <SelectItem value="tsp">tsp</SelectItem>
                                    </SelectContent>
                                  </Select>
                                )}
                              />
                            </div>
                          </TableCell>
                          <TableCell className="text-right font-medium">
                            {formatCurrency(costUsed)}
                          </TableCell>
                          <TableCell>
                            <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={() => append({ id: crypto.randomUUID(), name: '', quantity: 0, unit: 'g', unitCost: 0, costUnit: 'kg' })} className="mt-2">
                <PlusCircle className="h-4 w-4 mr-2" />
                Add Ingredient
              </Button>
            </div>

            <div className="flex justify-end items-center pt-4">
              <div className="text-right">
                <p className="text-muted-foreground">Total Cost</p>
                <p className="text-3xl font-bold text-accent-foreground bg-accent/50 px-3 py-1 rounded-md">{formatCurrency(totalCost)}</p>
              </div>
            </div>

          </CardContent>
          <CardFooter className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={saveAsTemplate}>
              <Save className="mr-2 h-4 w-4" /> Save as Template
            </Button>
            <Button type="submit">
              Save Log
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}

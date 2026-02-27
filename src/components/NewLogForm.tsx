'use client';

import { useState } from 'react';
import useLocalStorage from '@/hooks/useLocalStorage';
import type { LogEntry, PastryTemplate } from '@/lib/types';
import LogForm from './LogForm';
import TemplateLibrary from './TemplateLibrary';
import CalendarLogViewer from './CalendarLogViewer';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';

export default function NewLogForm() {
  const [logs, setLogs] = useLocalStorage<LogEntry[]>('pastry-logs', []);
  const [templates] = useLocalStorage<PastryTemplate[]>('pastry-templates', []);
  const [activeTab, setActiveTab] = useState<'create' | 'templates' | 'logs'>('create');
  const [templateToApply, setTemplateToApply] = useState<PastryTemplate | null>(null);

  const handleTemplateSelect = (template: PastryTemplate) => {
    setTemplateToApply(template);
    setActiveTab('create');
  };

  const handleDownloadAll = () => {
    if (!logs.length && !templates.length) {
      return;
    }

    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      logs,
      templates,
    };

    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `pastrylog-backup-${timestamp}.json`;

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <Tabs value={activeTab} onValueChange={value => setActiveTab(value as 'create' | 'templates' | 'logs')} className="space-y-6">
      <div className="flex flex-col gap-3 items-stretch md:flex-row md:items-center md:justify-between">
        <TabsList className="grid w-full max-w-3xl grid-cols-3 mx-auto md:mx-0">
          <TabsTrigger value="create">Create Log</TabsTrigger>
          <TabsTrigger value="templates">Saved Templates</TabsTrigger>
          <TabsTrigger value="logs">View Logs</TabsTrigger>
        </TabsList>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="self-center md:self-auto"
          onClick={handleDownloadAll}
        >
          Download all data
        </Button>
      </div>
      <TabsContent value="create">
        <LogForm
          logs={logs}
          setLogs={setLogs}
          templateToApply={templateToApply}
          onTemplateApplied={() => setTemplateToApply(null)}
        />
      </TabsContent>
      <TabsContent value="templates">
        <TemplateLibrary onApplyTemplate={handleTemplateSelect} />
      </TabsContent>
      <TabsContent value="logs">
        <CalendarLogViewer />
      </TabsContent>
    </Tabs>
  );
}

import LogViewer from '@/components/LogViewer';

export default function LogsPage() {
  return (
    <div className="container mx-auto py-8 px-4">
      <header className="text-center mb-12">
        <h1 className="text-5xl font-headline text-primary-foreground tracking-tight mb-2">My Pastry Logs</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          A delicious history of your baking adventures, sorted by date.
        </p>
      </header>
      <LogViewer />
    </div>
  );
}

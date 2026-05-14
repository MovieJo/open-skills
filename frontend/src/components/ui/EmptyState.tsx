import { Card } from "./card";

type EmptyStateProps = {
  title: string;
  detail: string;
};

export function EmptyState({ title, detail }: EmptyStateProps) {
  return (
    <Card className="px-5 py-8 text-center">
      <div className="font-semibold text-foreground">{title}</div>
      <div className="mt-1 text-sm text-muted-foreground">{detail}</div>
    </Card>
  );
}

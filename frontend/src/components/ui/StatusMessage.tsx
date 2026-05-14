import { Alert, AlertDescription } from "./alert";

type StatusMessageProps = {
  tone: "error" | "success" | "info";
  children: string;
};

export function StatusMessage({ tone, children }: StatusMessageProps) {
  const variant = tone === "error" ? "destructive" : tone === "success" ? "success" : "default";

  return (
    <Alert variant={variant}>
      <AlertDescription>{children}</AlertDescription>
    </Alert>
  );
}

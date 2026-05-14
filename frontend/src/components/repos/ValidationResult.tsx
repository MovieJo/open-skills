import type { ValidationResult as ValidationResultType } from "../../lib/types";
import { Badge } from "../ui/badge";
import { Card } from "../ui/card";
import { StatusMessage } from "../ui/StatusMessage";

type ValidationResultProps = {
  result: ValidationResultType | null;
};

export function ValidationResult({ result }: ValidationResultProps) {
  if (!result) {
    return null;
  }

  if (!result.ok) {
    return <StatusMessage tone="error">{result.error || "Validation failed."}</StatusMessage>;
  }

  return (
    <Card className="p-4">
      <StatusMessage tone="success">
        {`Validated ${result.skills.length} skill${result.skills.length === 1 ? "" : "s"} at ${result.commit_sha}`}
      </StatusMessage>
      <div className="mt-4 grid gap-3">
        {result.skills.map((skill) => (
          <div key={`${skill.skill_path}-${skill.name}`} className="rounded-md border p-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-foreground">{skill.name}</span>
              {skill.is_internal ? <Badge>internal</Badge> : null}
              <Badge variant="secondary">{skill.skill_path}</Badge>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{skill.description}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}

import { Check, Copy } from "lucide-react";
import { useMemo, useState } from "react";

import { buildInstallCommand } from "../../lib/installCommand";
import type { SkillCopyResponse } from "../../lib/types";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { StatusMessage } from "../ui/StatusMessage";
import { AgentSelector } from "./AgentSelector";

type InstallCommandBoxProps = {
  repoUrl: string;
  repoBranch: string;
  skillPath: string;
  skillName: string;
  copyCount: number;
  onCopy: (payload: { agent: string; is_global: boolean }) => Promise<SkillCopyResponse>;
};

export function InstallCommandBox({
  repoUrl,
  repoBranch,
  skillPath,
  skillName,
  copyCount,
  onCopy,
}: InstallCommandBoxProps) {
  const [selectedAgent, setSelectedAgent] = useState("codex");
  const [customAgent, setCustomAgent] = useState("");
  const [isGlobal, setIsGlobal] = useState(true);
  const [copied, setCopied] = useState(false);
  const [localCopyCount, setLocalCopyCount] = useState(copyCount);
  const [copyError, setCopyError] = useState<string | null>(null);
  const [compatibility, setCompatibility] = useState<{
    ok: boolean;
    kind: string;
    message: string;
  } | null>(null);

  const effectiveAgent = selectedAgent === "custom" ? customAgent.trim() : selectedAgent;
  const command = useMemo(
    () =>
      buildInstallCommand(
        repoUrl,
        skillName,
        effectiveAgent || "codex",
        isGlobal,
        repoBranch,
        skillPath,
      ),
    [effectiveAgent, isGlobal, repoBranch, repoUrl, skillName, skillPath],
  );

  async function handleCopy() {
    try {
      setCopyError(null);
      const response = await onCopy({ agent: effectiveAgent || "codex", is_global: isGlobal });
      await navigator.clipboard?.writeText(response.command);
      setLocalCopyCount(response.copy_count);
      setCompatibility({
        ok: response.compatibility_ok,
        kind: response.command_kind,
        message: response.compatibility_message,
      });
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1300);
    } catch (err) {
      setCopyError(err instanceof Error ? err.message : "Failed to copy install command.");
    }
  }

  return (
    <Card className="p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-semibold text-foreground">Install command</div>
          <div className="text-sm text-muted-foreground">{localCopyCount} copies</div>
        </div>
        <label className="flex items-center gap-2 text-sm font-medium text-foreground">
          <input
            type="checkbox"
            checked={isGlobal}
            onChange={(event) => setIsGlobal(event.target.checked)}
          />
          Global
        </label>
      </div>
      <div className="mt-4">
        <AgentSelector
          selectedAgent={selectedAgent}
          customAgent={customAgent}
          onSelectedAgentChange={setSelectedAgent}
          onCustomAgentChange={setCustomAgent}
        />
      </div>
      <pre className="code-block mt-4">{command}</pre>
      {copyError ? (
        <div className="mt-3">
          <StatusMessage tone="error">{copyError}</StatusMessage>
        </div>
      ) : null}
      {compatibility ? (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <Badge variant={compatibility.ok ? "secondary" : "destructive"}>{compatibility.kind}</Badge>
          <span>{compatibility.message}</span>
        </div>
      ) : (
        <div className="mt-2 text-xs text-muted-foreground">
          {effectiveAgent === "hermes"
            ? "Hermes uses its own `hermes skills install` command with a direct SKILL.md URL."
            : "Generated for the documented `npx skills add` command shape."}
        </div>
      )}
      <Button className="mt-4" type="button" onClick={handleCopy}>
        {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        {copied ? "Copied" : "Copy command"}
      </Button>
    </Card>
  );
}

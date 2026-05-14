import { Check, Copy } from "lucide-react";
import { useMemo, useState } from "react";

import { buildInstallCommand } from "../../lib/installCommand";
import type { SkillCopyResponse } from "../../lib/types";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { AgentSelector } from "./AgentSelector";

type InstallCommandBoxProps = {
  repoUrl: string;
  skillName: string;
  copyCount: number;
  onCopy: (payload: { agent: string; is_global: boolean }) => Promise<SkillCopyResponse>;
};

export function InstallCommandBox({
  repoUrl,
  skillName,
  copyCount,
  onCopy,
}: InstallCommandBoxProps) {
  const [selectedAgent, setSelectedAgent] = useState("codex");
  const [customAgent, setCustomAgent] = useState("");
  const [isGlobal, setIsGlobal] = useState(true);
  const [copied, setCopied] = useState(false);
  const [localCopyCount, setLocalCopyCount] = useState(copyCount);

  const effectiveAgent = selectedAgent === "custom" ? customAgent.trim() : selectedAgent;
  const command = useMemo(
    () => buildInstallCommand(repoUrl, skillName, effectiveAgent || "codex", isGlobal),
    [effectiveAgent, isGlobal, repoUrl, skillName],
  );

  async function handleCopy() {
    const response = await onCopy({ agent: effectiveAgent || "codex", is_global: isGlobal });
    await navigator.clipboard?.writeText(response.command);
    setLocalCopyCount(response.copy_count);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1300);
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
      <Button className="mt-4" type="button" onClick={handleCopy}>
        {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        {copied ? "Copied" : "Copy command"}
      </Button>
    </Card>
  );
}

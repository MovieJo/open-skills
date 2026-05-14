import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { SelectNative } from "../ui/select";

const AGENT_OPTIONS = [
  { value: "codex", label: "codex" },
  { value: "claude-code", label: "claude-code" },
  { value: "cursor", label: "cursor" },
  { value: "opencode", label: "opencode" },
  { value: "universal", label: "universal" },
  { value: "hermes", label: "hermes" },
  { value: "custom", label: "custom" },
];

type AgentSelectorProps = {
  selectedAgent: string;
  customAgent: string;
  onSelectedAgentChange: (value: string) => void;
  onCustomAgentChange: (value: string) => void;
};

export function AgentSelector({
  selectedAgent,
  customAgent,
  onSelectedAgentChange,
  onCustomAgentChange,
}: AgentSelectorProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-[220px_1fr]">
      <div className="grid gap-2">
        <Label htmlFor="agent">Agent</Label>
        <SelectNative
          id="agent"
          value={selectedAgent}
          onChange={(event) => onSelectedAgentChange(event.target.value)}
        >
          {AGENT_OPTIONS.map((agent) => (
            <option key={agent.value} value={agent.value}>
              {agent.label}
            </option>
          ))}
        </SelectNative>
      </div>
      {selectedAgent === "custom" ? (
        <div className="grid gap-2">
          <Label htmlFor="custom-agent">Custom agent</Label>
          <Input
            id="custom-agent"
            value={customAgent}
            onChange={(event) => onCustomAgentChange(event.target.value)}
            placeholder="agent name"
          />
        </div>
      ) : null}
    </div>
  );
}

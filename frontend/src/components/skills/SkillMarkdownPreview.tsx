import { Streamdown } from "streamdown";

import { Card } from "../ui/card";
import { Table, TableBody, TableCell, TableRow } from "../ui/table";

type FrontmatterRow = {
  key: string;
  value: string;
  isBlock: boolean;
};

type ParsedSkillMarkdown = {
  frontmatterRows: FrontmatterRow[];
  body: string;
};

type SkillMarkdownPreviewProps = {
  content: string | null;
};

export function SkillMarkdownPreview({ content }: SkillMarkdownPreviewProps) {
  const parsed = parseSkillMarkdown(content || "");

  return (
    <div className="grid gap-4">
      {parsed.frontmatterRows.length > 0 ? (
        <Card>
          <Table>
            <TableBody>
              {parsed.frontmatterRows.map((row) => (
                <TableRow key={row.key}>
                  <TableCell className="w-44 align-top font-medium text-muted-foreground">
                    {row.key}
                  </TableCell>
                  <TableCell>
                    {row.isBlock ? (
                      <pre className="overflow-x-auto rounded-md bg-muted p-3 text-xs text-foreground">
                        <code className="language-yaml">{row.value}</code>
                      </pre>
                    ) : (
                      row.value
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      ) : null}
      <Card className="p-6">
        <div className="skill-markdown">
          <Streamdown skipHtml>{parsed.body || "No preview available."}</Streamdown>
        </div>
      </Card>
    </div>
  );
}

function parseSkillMarkdown(content: string): ParsedSkillMarkdown {
  const normalized = content.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) {
    return { frontmatterRows: [], body: normalized };
  }
  const endIndex = normalized.indexOf("\n---\n", 4);
  if (endIndex === -1) {
    return { frontmatterRows: [], body: normalized };
  }

  const frontmatter = normalized.slice(4, endIndex);
  const body = normalized.slice(endIndex + 5).trimStart();
  return {
    frontmatterRows: parseFrontmatterRows(frontmatter),
    body,
  };
}

function parseFrontmatterRows(frontmatter: string): FrontmatterRow[] {
  const rows: FrontmatterRow[] = [];
  const lines = frontmatter.split("\n");
  let current: FrontmatterRow | null = null;

  for (const line of lines) {
    const topLevelMatch = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);
    if (topLevelMatch) {
      current = {
        key: topLevelMatch[1],
        value: topLevelMatch[2] || "",
        isBlock: topLevelMatch[2] === "",
      };
      rows.push(current);
      continue;
    }
    if (current) {
      current.isBlock = true;
      current.value = `${current.value ? `${current.value}\n` : ""}${line}`;
    }
  }

  return rows.map((row) => ({
    ...row,
    value: row.value.trimEnd() || "-",
  }));
}

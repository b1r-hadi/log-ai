import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, Edit, Sparkles } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkBreaks from "remark-breaks";

interface LogEntryProps {
  entry: {
    id: string;
    raw_line: string;
    refined_document: string | null;
    tags: string | null;
    created_at: string;
  };
}

const LogEntry = ({ entry }: LogEntryProps) => {
  const formatDateTime = (timestamp: string) => {
    const date = new Date(timestamp);

    const formattedDate = date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    const formattedTime = date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });

    return `${formattedDate} • ${formattedTime}`;
  };

  const parseTags = (tags: string | null) => {
    if (!tags) return [];
    return tags.split(",").map((tag) => tag.trim()).filter(Boolean);
  };

  // ✅ Custom Markdown renderers
  const markdownComponents = {
    h1: ({ children }: { children: React.ReactNode }) => (
      <h1 className="text-xl font-bold mt-4 mb-2">{children}</h1>
    ),
    h2: ({ children }: { children: React.ReactNode }) => (
      <h2 className="text-lg font-bold mt-3 mb-1">{children}</h2>
    ),
    h3: ({ children }: { children: React.ReactNode }) => (
      <h3 className="text-md font-bold mt-2 mb-1">{children}</h3>
    ),
    a: ({ href, children }: { href?: string; children: React.ReactNode }) => (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-blue-600 underline hover:text-blue-800"
      >
        {children}
      </a>
    ),
    li: ({ children }: { children: React.ReactNode }) => (
      <li className="mb-1">{children}</li>
    ),
  };

  return (
    <Card className="bg-gradient-card border-border/50 shadow-soft transition-smooth hover:shadow-medium">
      <CardContent className="p-6">
        <div className="flex items-start gap-3 mb-4">
          <div className="p-1.5 bg-muted rounded-lg">
            <Edit className="w-4 h-4 text-muted-foreground" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                {formatDateTime(entry.created_at)}
              </span>
            </div>

            {/* ✅ Markdown with custom components */}
            <div className="prose prose-sm max-w-none text-foreground">
              <ReactMarkdown
                remarkPlugins={[remarkGfm, remarkBreaks]}
                components={markdownComponents}
              >
                {entry.raw_line}
              </ReactMarkdown>
            </div>
          </div>
        </div>

        {entry.refined_document && (
          <div className="border-t border-border/50 pt-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1 bg-gradient-primary rounded">
                <Sparkles className="w-3 h-3 text-primary-foreground" />
              </div>
              <span className="text-xs font-medium text-primary">
                AI Enhanced
              </span>
            </div>

            {/* ✅ Markdown with custom components */}
            <div className="prose prose-sm max-w-none text-foreground mb-4">
              <ReactMarkdown
                remarkPlugins={[remarkGfm, remarkBreaks]}
                components={markdownComponents}
              >
                {entry.refined_document}
              </ReactMarkdown>
            </div>

            {entry.tags && (
              <div className="flex flex-wrap gap-2">
                {parseTags(entry.tags).map((tag, index) => (
                  <Badge
                    key={index}
                    variant="secondary"
                    className="text-xs bg-accent/50 text-accent-foreground border-0"
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default LogEntry;

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, Edit, Sparkles } from "lucide-react";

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
  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const parseTags = (tags: string | null) => {
    if (!tags) return [];
    return tags.split(",").map(tag => tag.trim()).filter(Boolean);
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
                {formatTime(entry.created_at)}
              </span>
            </div>
            <p className="text-sm text-foreground font-medium leading-relaxed">
              {entry.raw_line}
            </p>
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
            <p className="text-sm text-foreground leading-relaxed mb-4">
              {entry.refined_document}
            </p>
            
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
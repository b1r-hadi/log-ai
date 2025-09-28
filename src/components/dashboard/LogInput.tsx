import React, { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import {
  Send,
  Loader2,
  Sparkles,
  Info,
  Bold,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

interface LogInputProps {
  onEntryAdded: () => void;
  userId: string;
}

const LogInput = ({ onEntryAdded, userId }: LogInputProps) => {
  const [rawLine, setRawLine] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const { toast } = useToast();

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!rawLine.trim()) {
      toast({
        title: "Error",
        description: "Please enter some text before submitting",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const { data: logEntry, error: insertError } = await supabase
        .from("user_logs")
        .insert({
          user_id: userId,
          raw_line: rawLine.trim(),
        })
        .select()
        .single();

      if (insertError) {
        throw insertError;
      }

      const { error: aiError } = await supabase.functions.invoke(
        "process-log-entry",
        {
          body: {
            entryId: logEntry.id,
            rawLine: rawLine.trim(),
          },
        }
      );

      if (aiError) {
        console.error("AI processing error:", aiError);
        toast({
          title: "Entry saved",
          description:
            "Your entry was saved but AI enhancement failed. It will be processed later.",
        });
      } else {
        toast({
          title: "Success!",
          description: "Your entry has been enhanced and saved",
        });
      }

      setRawLine("");
      onEntryAdded();
    } catch (error) {
      console.error("Error submitting entry:", error);
      toast({
        title: "Error",
        description: "Failed to save your entry. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const applyFormat = (format: "bold") => {
    const ta = textareaRef.current ?? document.querySelector("textarea");
    if (!ta) return;

    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const selected = rawLine.slice(start, end);

    const placeholder = selected || "bold text";
    const formatted = `**${placeholder}**`;

    const newText = rawLine.slice(0, start) + formatted + rawLine.slice(end);
    setRawLine(newText);

    setTimeout(() => {
      const taAfter = textareaRef.current ?? document.querySelector("textarea");
      if (!taAfter) return;
      taAfter.focus();

      if (!selected) {
        taAfter.setSelectionRange(start + 2, start + 2 + placeholder.length);
      } else {
        taAfter.setSelectionRange(start + formatted.length, start + formatted.length);
      }
    }, 0);
  };

  return (
    <Card className="bg-gradient-card border-border/50 shadow-medium">
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="p-1 bg-gradient-primary rounded">
              <Sparkles className="w-4 h-4 text-primary-foreground" />
            </div>
            <h3 className="font-medium text-foreground">Add to your journey</h3>
          </div>

          <Textarea
            ref={textareaRef}
            value={rawLine}
            onChange={(e) => setRawLine(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Jot down what you've been working on today... (Cmd/Ctrl + Enter to submit)"
            rows={4}
            className="resize-none transition-smooth focus:shadow-soft bg-background/50"
          />

          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              AI will enhance and organize your entry automatically
            </p>
            <div className="flex items-center gap-2">
              {/* Bold Button */}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Bold"
                title="Bold (wrap selection in **)"
                onClick={() => applyFormat("bold")}
              >
                <Bold className="w-4 h-4" />
              </Button>

              {/* Markdown Guide Button */}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setShowGuide(true)}
                aria-label="Formatting guide"
                title="Formatting guide"
              >
                <Info className="w-4 h-4" />
              </Button>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={isSubmitting || !rawLine.trim()}
                className="bg-gradient-primary hover:shadow-glow transition-smooth"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Submit
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>
      </CardContent>

      {/* Markdown Guide Popup */}
      <Dialog open={showGuide} onOpenChange={setShowGuide}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Markdown Formatting Guide</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              Quick tips to format your entries
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2 text-sm">
            <p>
              <strong>Headers:</strong> <code>#</code>, <code>##</code>, <code>###</code>
            </p>
            <p>
              <strong>Bold:</strong> <code>**bold**</code> • <strong>Italic:</strong>{" "}
              <code>*italic*</code>
            </p>
            <p>
              <strong>Lists:</strong> <code>- item</code> or <code>1. item</code>
            </p>
            <p>
              <strong>Code:</strong> Inline <code>`code`</code> or fenced <code>```js</code>
              ...
              <code>```</code>
            </p>
            <p>
              <strong>Quote:</strong> <code>&gt; quoted text</code>
            </p>
            <p>
              <strong>Links:</strong> <code>[text](url)</code>
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default LogInput;

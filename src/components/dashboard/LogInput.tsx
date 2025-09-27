import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Send, Loader2, Sparkles } from "lucide-react";

interface LogInputProps {
  onEntryAdded: () => void;
  userId: string;
}

const LogInput = ({ onEntryAdded, userId }: LogInputProps) => {
  const [rawLine, setRawLine] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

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
      // First, save the raw entry to the database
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

      // Call the AI processing edge function
      const { data: aiResult, error: aiError } = await supabase.functions.invoke(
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
          description: "Your entry was saved but AI enhancement failed. It will be processed later.",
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
        </form>
      </CardContent>
    </Card>
  );
};

export default LogInput;
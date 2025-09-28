import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import LogInput from "@/components/dashboard/LogInput";
import LogEntry from "@/components/dashboard/LogEntry";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, FileText, Sparkles } from "lucide-react";

interface LogEntryType {
  id: string;
  raw_line: string;
  refined_document: string | null;
  tags: string | null;
  created_at: string;
}

const DashboardPage = () => {
  const [user, setUser] = useState<User | null>(null);
  const [entries, setEntries] = useState<LogEntryType[]>([]);
  const [todayEntries, setTodayEntries] = useState<LogEntryType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (session?.user) {
          setUser(session.user);
        } else {
          navigate("/auth");
        }
      }
    );

    // Initial session check
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user);
      } else {
        navigate("/auth");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  useEffect(() => {
    if (user) {
      fetchEntries();
    }
  }, [user]);

  const fetchEntries = async () => {
    if (!user) return;

    setIsLoading(true);
    const { data, error } = await supabase
      .from("user_logs")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching entries:", error);
    } else {
      setEntries(data || []);

      // Filter today's entries
      const today = new Date().toDateString();
      const todaysEntries = (data || []).filter((entry) => {
        const entryDate = new Date(entry.created_at).toDateString();
        return entryDate === today;
      });
      setTodayEntries(todaysEntries);
    }
    setIsLoading(false);
  };

  const handleEntryAdded = () => {
    fetchEntries();
  };

  const formatFullDocument = () => {
    return entries
      .filter((entry) => entry.refined_document)
      .map((entry) => entry.refined_document)
      .join("\n\n");
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-subtle flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <DashboardHeader userEmail={user.email} />
      
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Input Section */}
          <div className="lg:col-span-2">
            <div className="mb-8">
              <LogInput onEntryAdded={handleEntryAdded} userId={user.id} />
            </div>

            {/* Entries Display */}
            <Tabs defaultValue="today" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="today" className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Today ({todayEntries.length})
                </TabsTrigger>
                <TabsTrigger value="all" className="flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  All Entries ({entries.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="today" className="space-y-4">
                {isLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <Card key={i}>
                        <CardContent className="p-6">
                          <Skeleton className="h-4 w-3/4 mb-3" />
                          <Skeleton className="h-16 w-full" />
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : todayEntries.length > 0 ? (
                  todayEntries.map((entry) => (
                    <LogEntry key={entry.id} entry={entry} />
                  ))
                ) : (
                  <Card className="bg-gradient-card border-border/50 shadow-soft">
                    <CardContent className="p-8 text-center">
                      <div className="p-4 bg-muted rounded-full w-fit mx-auto mb-4">
                        <Sparkles className="w-8 h-8 text-muted-foreground" />
                      </div>
                      <h3 className="font-medium text-foreground mb-2">No entries today</h3>
                      <p className="text-sm text-muted-foreground">
                        Start your journey by adding your first entry above
                      </p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="all" className="space-y-4">
                {isLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Card key={i}>
                        <CardContent className="p-6">
                          <Skeleton className="h-4 w-3/4 mb-3" />
                          <Skeleton className="h-16 w-full" />
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : entries.length > 0 ? (
                  entries.map((entry) => (
                    <LogEntry key={entry.id} entry={entry} />
                  ))
                ) : (
                  <Card className="bg-gradient-card border-border/50 shadow-soft">
                    <CardContent className="p-8 text-center">
                      <div className="p-4 bg-muted rounded-full w-fit mx-auto mb-4">
                        <FileText className="w-8 h-8 text-muted-foreground" />
                      </div>
                      <h3 className="font-medium text-foreground mb-2">No entries yet</h3>
                      <p className="text-sm text-muted-foreground">
                        Begin documenting your journey today
                      </p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            </Tabs>
          </div>

          {/* Knowledge Base Summary */}
          <div className="lg:col-span-1">
            <Card className="bg-gradient-card border-border/50 shadow-medium sticky top-8">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <div className="p-1 bg-gradient-primary rounded">
                    <FileText className="w-4 h-4 text-primary-foreground" />
                  </div>
                  Detailed Documentation
                </CardTitle>
              </CardHeader>
              <CardContent className="max-h-96 overflow-y-auto">
                {formatFullDocument() ? (
                  <div className="prose prose-sm max-w-none">
                    {/* ✅ Preserve line breaks here */}
                    <p className="text-sm text-foreground leading-relaxed whitespace-pre-line">
                      {formatFullDocument()}
                    </p>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="p-3 bg-muted rounded-full w-fit mx-auto mb-3">
                      <Sparkles className="w-6 h-6 text-muted-foreground" />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Your enhanced entries will appear here as your knowledge base grows
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default DashboardPage;

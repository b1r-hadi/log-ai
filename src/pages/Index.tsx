import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Book, Sparkles, ArrowRight, Zap, FileText, Brain } from "lucide-react";

const Index = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user);
        navigate("/dashboard");
      } else {
        setIsLoading(false);
      }
    });

    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (session?.user) {
          setUser(session.user);
          navigate("/dashboard");
        } else {
          setUser(null);
          setIsLoading(false);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, [navigate]);

  if (isLoading) {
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
      {/* Hero Section */}
      <section className="px-6 py-16 lg:py-24">
        <div className="max-w-4xl mx-auto text-center">
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="p-4 bg-gradient-primary rounded-2xl shadow-glow">
              <Book className="w-10 h-10 text-primary-foreground" />
            </div>
            <Sparkles className="w-8 h-8 text-primary animate-pulse" />
          </div>
          
          <h1 className="text-4xl lg:text-6xl font-bold bg-gradient-primary bg-clip-text text-transparent mb-6">
            Journey Log
          </h1>
          
          <p className="text-xl lg:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto">
            Transform your daily work notes into a comprehensive documentation base with 
            <span className="text-primary font-medium"> AI-powered enhancement</span>
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              className="bg-gradient-primary hover:shadow-glow transition-smooth text-lg px-8 py-6"
              onClick={() => navigate("/auth")}
            >
              Start Your Journey
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-6 py-16">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">
            How It Works
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="bg-gradient-card border-border/50 shadow-medium transition-smooth hover:shadow-glow">
              <CardHeader className="text-center">
                <div className="p-3 bg-gradient-primary rounded-xl w-fit mx-auto mb-4">
                  <FileText className="w-8 h-8 text-primary-foreground" />
                </div>
                <CardTitle>Quick Capture</CardTitle>
                <CardDescription>
                  Jot down your work notes, thoughts, and discoveries in seconds
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-gradient-card border-border/50 shadow-medium transition-smooth hover:shadow-glow">
              <CardHeader className="text-center">
                <div className="p-3 bg-gradient-primary rounded-xl w-fit mx-auto mb-4">
                  <Brain className="w-8 h-8 text-primary-foreground" />
                </div>
                <CardTitle>AI Enhancement</CardTitle>
                <CardDescription>
                  Our AI transforms your notes into detailed, professional documentation
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-gradient-card border-border/50 shadow-medium transition-smooth hover:shadow-glow">
              <CardHeader className="text-center">
                <div className="p-3 bg-gradient-primary rounded-xl w-fit mx-auto mb-4">
                  <Zap className="w-8 h-8 text-primary-foreground" />
                </div>
                <CardTitle>documentation Base</CardTitle>
                <CardDescription>
                  Build a searchable, organized repository of your work and learnings
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-6 py-16 bg-gradient-card">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-6">Ready to Transform Your Notes?</h2>
          <p className="text-xl text-muted-foreground mb-8">
            Join thousands of professionals who are building their documentation with Journey Log
          </p>
          <Button 
            size="lg" 
            className="bg-gradient-primary hover:shadow-glow transition-smooth text-lg px-8 py-6"
            onClick={() => navigate("/auth")}
          >
            Get Started Now
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </div>
      </section>
    </div>
  );
};

export default Index;

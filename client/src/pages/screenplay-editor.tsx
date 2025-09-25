import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Save, Download } from "lucide-react";
import ScreenplayEditorComponent from "@/components/screenplay/editor";
import Sidebar from "@/components/screenplay/sidebar";
import StatusBar from "@/components/screenplay/status-bar";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { countElements } from "@/lib/screenplay-parser";

export default function ScreenplayEditor() {
  const [content, setContent] = useState("");
  const [currentScreenplayId, setCurrentScreenplayId] = useState<string | null>(null);
  const [title, setTitle] = useState("سيناريو جديد");
  const [stats, setStats] = useState({
    scenes: 0,
    words: 0,
    pages: 1,
    lastSaved: "لم يتم الحفظ بعد"
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Auto-save mutation
  const saveMutation = useMutation({
    mutationFn: async ({ title, content }: { title: string; content: string }) => {
      if (currentScreenplayId) {
        // Update existing screenplay
        const response = await apiRequest('PUT', `/api/screenplays/${currentScreenplayId}`, {
          title,
          content
        });
        return response.json();
      } else {
        // Create new screenplay
        const response = await apiRequest('POST', '/api/screenplays', {
          title,
          content
        });
        return response.json();
      }
    },
    onSuccess: (data) => {
      if (!currentScreenplayId) {
        setCurrentScreenplayId(data.id);
      }
      setStats(prev => ({
        ...prev,
        lastSaved: "تم الحفظ للتو"
      }));
      queryClient.invalidateQueries({ queryKey: ['/api/screenplays'] });
    },
    onError: () => {
      toast({
        title: "خطأ في الحفظ",
        description: "فشل في حفظ السيناريو",
        variant: "destructive"
      });
    }
  });

  const handleSave = () => {
    saveMutation.mutate({ title, content });
    toast({
      title: "جاري الحفظ...",
      description: "يتم حفظ السيناريو",
    });
  };

  const handleExport = () => {
    // TODO: Implement export functionality
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'screenplay.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast({
      title: "تم التصدير",
      description: "تم تصدير السيناريو بنجاح",
    });
  };

  const updateStats = (newContent: string) => {
    setContent(newContent);
    
    // Use the improved countElements function
    const { scenes, words, pages } = countElements(newContent);
    
    setStats(prev => ({
      ...prev,
      scenes,
      words,
      pages
    }));
  };

  // Auto-save every 30 seconds if content has changed
  useEffect(() => {
    if (!content.trim()) return;
    
    const autoSaveInterval = setInterval(() => {
      if (content.trim()) {
        saveMutation.mutate({ title, content });
      }
    }, 30000); // Auto-save every 30 seconds
    
    return () => clearInterval(autoSaveInterval);
  }, [content, title, saveMutation]);

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Header */}
      <header className="bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4 space-x-reverse">
              <h1 className="text-xl font-bold text-primary" data-testid="title-main">
                محرر السيناريو العربي
              </h1>
              <span className="text-sm text-muted-foreground">Arabic Screenplay Editor</span>
              <span className="text-xs text-muted-foreground">| {title}</span>
            </div>
            <div className="flex items-center space-x-2 space-x-reverse">
              <Button 
                onClick={handleSave} 
                disabled={saveMutation.isPending}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
                data-testid="button-save"
              >
                <Save className="w-4 h-4 ml-2" />
                {saveMutation.isPending ? "جاري الحفظ..." : "حفظ"}
              </Button>
              <Button 
                variant="secondary" 
                onClick={handleExport}
                data-testid="button-export"
              >
                <Download className="w-4 h-4 ml-2" />
                تصدير
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Sidebar stats={stats} onContentUpdate={updateStats} />
          </div>

          {/* Main Editor */}
          <div className="lg:col-span-3">
            <Card className="overflow-hidden">
              <ScreenplayEditorComponent 
                content={content}
                onContentChange={updateStats}
              />
            </Card>
          </div>
        </div>
      </div>

      {/* Status Bar */}
      <StatusBar stats={stats} />
    </div>
  );
}

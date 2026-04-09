import { useState } from "react";
import { useClerk, useUser } from "@clerk/react";
import { Button } from "@/components/ui/button";
import { LogOut, BookOpen, PenLine, Clock, BarChart3, Sprout } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import NewEntryTab from "@/components/journal/new-entry-tab";
import PastEntriesTab from "@/components/journal/past-entries-tab";
import InsightsTab from "@/components/journal/insights-tab";
import GardenTab from "@/components/journal/garden-tab";
import { Entry } from "@workspace/api-client-react/src/generated/api.schemas";

export default function Journal() {
  const { signOut } = useClerk();
  const { user } = useUser();
  const [activeTab, setActiveTab] = useState("new");
  const [editingEntry, setEditingEntry] = useState<Entry | null>(null);

  const handleEditEntry = (entry: Entry) => {
    setEditingEntry(entry);
    setActiveTab("new");
  };

  const handleCancelEdit = () => {
    setEditingEntry(null);
  };

  const handleEntrySaved = () => {
    setEditingEntry(null);
    setActiveTab("past");
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans pb-20 md:pb-0">
      <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-serif text-lg font-medium text-foreground">
            <BookOpen className="w-5 h-5 text-primary" />
            <span>Studio Log</span>
          </div>
          
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground hidden sm:inline-block">
              {user?.firstName ? `Hi, ${user.firstName}` : 'Hello'}
            </span>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => signOut()}
              className="text-muted-foreground hover:text-foreground h-9 px-3 rounded-full"
            >
              <LogOut className="w-4 h-4 sm:mr-2" />
              <span className="hidden sm:inline-block">Sign out</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8">
            <div>
              <h1 className="text-3xl font-serif font-medium tracking-tight mb-2">
                {activeTab === "new" ? (editingEntry ? "Edit Entry" : "New Entry") : 
                 activeTab === "past" ? "Past Entries" :
                 activeTab === "insights" ? "Insights" : "Garden"}
              </h1>
              <p className="text-muted-foreground">
                {activeTab === "new" ? "Record your creative session." : 
                 activeTab === "past" ? "Look back at what you've done." :
                 activeTab === "insights" ? "Understand your practice patterns." :
                 "Every session you log grows a flower."}
              </p>
            </div>
            
            <TabsList className="grid w-full sm:w-auto grid-cols-4 p-1 bg-card border border-border shadow-sm rounded-full h-12">
              <TabsTrigger value="new" className="rounded-full text-sm font-medium data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all">
                <PenLine className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline-block">Log</span>
              </TabsTrigger>
              <TabsTrigger value="past" className="rounded-full text-sm font-medium data-[state=active]:bg-card-foreground data-[state=active]:text-background transition-all dark:data-[state=active]:bg-secondary-foreground dark:data-[state=active]:text-background">
                <Clock className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline-block">History</span>
              </TabsTrigger>
              <TabsTrigger value="insights" className="rounded-full text-sm font-medium data-[state=active]:bg-card-foreground data-[state=active]:text-background transition-all dark:data-[state=active]:bg-secondary-foreground dark:data-[state=active]:text-background">
                <BarChart3 className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline-block">Insights</span>
              </TabsTrigger>
              <TabsTrigger value="garden" className="rounded-full text-sm font-medium data-[state=active]:bg-card-foreground data-[state=active]:text-background transition-all dark:data-[state=active]:bg-secondary-foreground dark:data-[state=active]:text-background">
                <Sprout className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline-block">Garden</span>
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="bg-card border border-card-border shadow-sm rounded-3xl p-6 sm:p-8 min-h-[60vh]">
            <TabsContent value="new" className="mt-0 focus-visible:outline-none focus-visible:ring-0">
              <NewEntryTab 
                entry={editingEntry} 
                onCancel={handleCancelEdit} 
                onSaved={handleEntrySaved} 
              />
            </TabsContent>
            
            <TabsContent value="past" className="mt-0 focus-visible:outline-none focus-visible:ring-0">
              <PastEntriesTab onEdit={handleEditEntry} />
            </TabsContent>
            
            <TabsContent value="insights" className="mt-0 focus-visible:outline-none focus-visible:ring-0">
              <InsightsTab />
            </TabsContent>

            <TabsContent value="garden" className="mt-0 focus-visible:outline-none focus-visible:ring-0">
              <GardenTab />
            </TabsContent>
          </div>
        </Tabs>
      </main>
    </div>
  );
}

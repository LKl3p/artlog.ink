import { useState } from "react";
import { format } from "date-fns";
import { PenSquare, Trash2, CalendarDays, Clock } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { 
  useListEntries, 
  useDeleteEntry,
  getListEntriesQueryKey,
  getGetInsightsSummaryQueryKey
} from "@workspace/api-client-react";
import { Entry } from "@workspace/api-client-react/src/generated/api.schemas";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";

const MOODS: Record<string, { emoji: string; label: string }> = {
  "fire": { emoji: "🔥", label: "on fire!" },
  "happy": { emoji: "😊", label: "happy with it" },
  "flow": { emoji: "🌊", label: "in the flow" },
  "thinking": { emoji: "🤔", label: "thinking about it" },
  "frustrated": { emoji: "😤", label: "frustrated" },
  "unmotivated": { emoji: "😴", label: "not motivated" },
  "excited": { emoji: "🤩", label: "excited!" },
};

const TYPE_COLORS: Record<string, string> = {
  "personal": "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800",
  "project": "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800",
  "client": "bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:border-yellow-800",
};

type FilterType = "all" | "projectType" | "material" | "duration" | "feeling";

interface PastEntriesTabProps {
  onEdit: (entry: Entry) => void;
}

export default function PastEntriesTab({ onEdit }: PastEntriesTabProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");
  const [entryToDelete, setEntryToDelete] = useState<number | null>(null);

  const { data: entries = [], isLoading } = useListEntries(
    { groupBy: activeFilter === "all" ? undefined : activeFilter },
    { query: { enabled: true, queryKey: getListEntriesQueryKey({ groupBy: activeFilter === "all" ? undefined : activeFilter }) } }
  );

  const deleteEntry = useDeleteEntry();

  const handleDelete = async () => {
    if (!entryToDelete) return;

    try {
      await deleteEntry.mutateAsync({ id: entryToDelete });
      toast({
        title: "Entry deleted",
        description: "The journal entry has been permanently removed.",
      });
      queryClient.invalidateQueries({ queryKey: getListEntriesQueryKey() });
      queryClient.invalidateQueries({ queryKey: getGetInsightsSummaryQueryKey() });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete the entry. Please try again.",
        variant: "destructive",
      });
    } finally {
      setEntryToDelete(null);
    }
  };

  const FILTERS: { value: FilterType; label: string; colorClass: string }[] = [
    { value: "all", label: "All", colorClass: "bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700" },
    { value: "projectType", label: "Project Type", colorClass: "bg-blue-100 text-blue-700 hover:bg-blue-200 border-blue-200 dark:bg-blue-900/40 dark:text-blue-400 dark:border-blue-800" },
    { value: "material", label: "Material", colorClass: "bg-purple-100 text-purple-700 hover:bg-purple-200 border-purple-200 dark:bg-purple-900/40 dark:text-purple-400 dark:border-purple-800" },
    { value: "duration", label: "Duration", colorClass: "bg-orange-100 text-orange-700 hover:bg-orange-200 border-orange-200 dark:bg-orange-900/40 dark:text-orange-400 dark:border-orange-800" },
    { value: "feeling", label: "Feeling", colorClass: "bg-pink-100 text-pink-700 hover:bg-pink-200 border-pink-200 dark:bg-pink-900/40 dark:text-pink-400 dark:border-pink-800" },
  ];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex gap-2 mb-8 animate-pulse">
          <div className="h-8 w-16 bg-muted rounded-full"></div>
          <div className="h-8 w-24 bg-muted rounded-full"></div>
          <div className="h-8 w-20 bg-muted rounded-full"></div>
        </div>
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-48 bg-muted/50 rounded-2xl animate-pulse"></div>
        ))}
      </div>
    );
  }

  // Handle "All" view with grouped entries by Date (descending)
  const isAllView = activeFilter === "all";
  
  // Group entries logically if not already grouped by API
  // For 'all' view, we just list them, but we might want to show a total count
  const totalCount = entries.length;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-3 mb-8">
        {FILTERS.map((filter) => (
          <button
            key={filter.value}
            onClick={() => setActiveFilter(filter.value)}
            className={cn(
              "px-4 py-1.5 rounded-full text-xs font-medium border transition-all duration-200",
              activeFilter === filter.value 
                ? "ring-2 ring-offset-2 ring-offset-card ring-ring scale-105" 
                : "opacity-60 grayscale-[40%]",
              filter.colorClass
            )}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {isAllView && (
        <div className="mb-6 pb-6 border-b border-border">
          <h3 className="text-2xl font-serif text-muted-foreground">
            <span className="text-foreground font-medium">{totalCount}</span> entries logged
          </h3>
        </div>
      )}

      {totalCount === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4 opacity-50">🪴</div>
          <h3 className="text-xl font-serif font-medium text-foreground mb-2">Your studio awaits</h3>
          <p className="text-muted-foreground">You haven't logged any sessions yet.</p>
        </div>
      ) : (
        <div className="space-y-6">
          <AnimatePresence>
            {entries.map((entry, index) => {
              const mood = MOODS[entry.feeling] || { emoji: "📝", label: entry.feeling };
              const typeColor = TYPE_COLORS[entry.projectType] || "bg-gray-100 text-gray-700 border-gray-200";
              
              return (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="bg-background border border-border rounded-2xl p-5 sm:p-6 hover:shadow-md transition-shadow group"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={cn("px-2.5 py-0.5 rounded-full text-[10px] font-medium uppercase tracking-wider border", typeColor)}>
                          {entry.projectType}
                        </span>
                        <div className="flex items-center text-xs text-muted-foreground">
                          <CalendarDays className="w-3.5 h-3.5 mr-1" />
                          {format(new Date(entry.date), "MMM d, yyyy")}
                        </div>
                        <div className="flex items-center text-xs text-muted-foreground">
                          <Clock className="w-3.5 h-3.5 mr-1 text-orange-500" />
                          {entry.durationMinutes} min
                        </div>
                      </div>
                      
                      {entry.title && (
                        <h4 className="text-lg font-serif font-medium text-foreground">{entry.title}</h4>
                      )}
                    </div>

                    <div className="flex items-center gap-2 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onEdit(entry)}
                        className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10"
                      >
                        <PenSquare className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setEntryToDelete(entry.id)}
                        className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <p className="text-muted-foreground text-sm sm:text-base leading-relaxed mb-5">
                    {entry.workDescription}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-border/50">
                    <div className="flex flex-wrap gap-2">
                      {entry.materials.map((mat, i) => (
                        <span 
                          key={i} 
                          className="px-2.5 py-1 rounded-full text-xs font-medium bg-purple-50 text-purple-700 border border-purple-100 dark:bg-purple-900/20 dark:text-purple-400 dark:border-purple-800"
                        >
                          {mat}
                        </span>
                      ))}
                    </div>
                    
                    <div className="flex items-center gap-2 bg-background border border-border px-3 py-1.5 rounded-full">
                      <span className="text-lg leading-none">{mood.emoji}</span>
                      <span className="text-xs font-medium text-muted-foreground">{mood.label}</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      <AlertDialog open={!!entryToDelete} onOpenChange={(open) => !open && setEntryToDelete(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this entry?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently remove this journal entry.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90 rounded-xl"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

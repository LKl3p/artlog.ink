import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { 
  useCreateEntry, 
  useUpdateEntry,
  getListEntriesQueryKey,
  getGetInsightsSummaryQueryKey
} from "@workspace/api-client-react";
import { Entry } from "@workspace/api-client-react/src/generated/api.schemas";
import { GrowingPlant } from "./growing-plant";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";

const MOODS = [
  { key: "fire", emoji: "🔥", label: "on fire!" },
  { key: "happy", emoji: "😊", label: "happy with it" },
  { key: "flow", emoji: "🌊", label: "in the flow" },
  { key: "thinking", emoji: "🤔", label: "unsure" },
  { key: "frustrated", emoji: "😤", label: "frustrated" },
  { key: "unmotivated", emoji: "😴", label: "not motivated" },
  { key: "excited", emoji: "🤩", label: "excited!" },
];

const formSchema = z.object({
  projectType: z.enum(["personal", "project", "client"], {
    required_error: "Please select a project type.",
  }),
  title: z.string().max(100).optional(),
  workDescription: z.string()
    .min(1, "Please describe what you worked on.")
    .max(150, "Description must be 150 characters or less."),
  durationMinutes: z.coerce.number().min(1, "Duration must be at least 1 minute."),
  date: z.date({
    required_error: "A date is required.",
  }),
  feeling: z.string({
    required_error: "Please select how you felt.",
  }),
  materialsText: z.string().optional(),
});

interface NewEntryTabProps {
  entry?: Entry | null;
  onCancel: () => void;
  onSaved: () => void;
}

export default function NewEntryTab({ entry, onCancel, onSaved }: NewEntryTabProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createEntry = useCreateEntry();
  const updateEntry = useUpdateEntry();

  const isEditing = !!entry;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      projectType: undefined,
      title: "",
      workDescription: "",
      durationMinutes: 60,
      date: new Date(),
      feeling: "",
      materialsText: "",
    },
  });

  useEffect(() => {
    if (entry) {
      form.reset({
        projectType: entry.projectType as "personal" | "project" | "client",
        title: entry.title || "",
        workDescription: entry.workDescription,
        durationMinutes: entry.durationMinutes,
        date: new Date(entry.date),
        feeling: entry.feeling,
        materialsText: entry.materials.join(", "),
      });
    } else {
      form.reset({
        projectType: undefined,
        title: "",
        workDescription: "",
        durationMinutes: 60,
        date: new Date(),
        feeling: "",
        materialsText: "",
      });
    }
  }, [entry, form]);

  const watchedValues = form.watch();
  const workDescValue = watchedValues.workDescription;
  const materialsTextValue = watchedValues.materialsText || "";

  const parsedMaterials = materialsTextValue
    .split(",")
    .map(t => t.trim())
    .filter(t => t.length > 0)
    .slice(0, 10);

  // Calculate form progress (0–1) based on filled fields
  const filledFields = [
    !!watchedValues.projectType,
    (watchedValues.workDescription?.length ?? 0) > 0,
    (watchedValues.durationMinutes ?? 0) > 0,
    !!watchedValues.date,
    !!watchedValues.feeling,
    (watchedValues.title?.length ?? 0) > 0,
    parsedMaterials.length > 0,
  ];
  const progress = filledFields.filter(Boolean).length / filledFields.length;

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    const materials = values.materialsText
      ? values.materialsText.split(",").map(t => t.trim()).filter(t => t.length > 0).slice(0, 10)
      : [];

    const entryData = {
      projectType: values.projectType,
      title: values.title || null,
      workDescription: values.workDescription,
      durationMinutes: values.durationMinutes,
      date: format(values.date, "yyyy-MM-dd"),
      feeling: values.feeling,
      materials,
    };

    try {
      if (isEditing) {
        await updateEntry.mutateAsync({ id: entry.id, data: entryData });
        toast({ title: "Entry updated", description: "Your journal entry has been updated successfully." });
      } else {
        await createEntry.mutateAsync({ data: entryData });
        toast({ title: "Session logged", description: "Your creative session has been added to your journal." });
      }

      queryClient.invalidateQueries({ queryKey: getListEntriesQueryKey() });
      queryClient.invalidateQueries({ queryKey: getGetInsightsSummaryQueryKey() });
      onSaved();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save the entry. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Growing plant progress graphic */}
      <div className="flex flex-col items-center mb-6 select-none">
        <GrowingPlant progress={progress} />
        <div className="mt-1 text-xs text-muted-foreground font-medium">
          tend your creative practice
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">

          <FormField
            control={form.control}
            name="projectType"
            render={({ field }) => (
              <FormItem className="space-y-3">
                <FormLabel className="text-[#3B82F6] font-medium text-base">Project Type</FormLabel>
                <FormControl>
                  <div className="flex flex-wrap gap-3">
                    {[
                      { value: "personal", label: "Personal", colorClass: "bg-blue-100 text-blue-700 hover:bg-blue-200 border-blue-200 dark:bg-blue-900/40 dark:text-blue-400 dark:border-blue-800" },
                      { value: "project", label: "Project", colorClass: "bg-green-100 text-green-700 hover:bg-green-200 border-green-200 dark:bg-green-900/40 dark:text-green-400 dark:border-green-800" },
                      { value: "client", label: "Client", colorClass: "bg-yellow-100 text-yellow-700 hover:bg-yellow-200 border-yellow-200 dark:bg-yellow-900/40 dark:text-yellow-400 dark:border-yellow-800" },
                    ].map((type) => (
                      <button
                        key={type.value}
                        type="button"
                        onClick={() => field.onChange(type.value)}
                        className={cn(
                          "px-5 py-2 rounded-full text-sm font-medium border transition-all duration-200",
                          field.value === type.value
                            ? "ring-2 ring-offset-2 ring-offset-card ring-ring scale-[1.02]"
                            : "opacity-70 grayscale-[30%]",
                          type.colorClass
                        )}
                      >
                        {type.label}
                      </button>
                    ))}
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-foreground font-medium text-base">
                  Entry Title <span className="text-muted-foreground font-normal text-sm">(optional)</span>
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder="e.g. Morning warm-up sketches"
                    className="bg-background/50 border-input h-12 text-base rounded-xl"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="workDescription"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-foreground font-medium text-base">What did you work on?</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Textarea
                      placeholder="Describe your session, thoughts, or progress..."
                      className="resize-none min-h-[120px] bg-background/50 border-input rounded-xl text-base p-4"
                      {...field}
                    />
                    <div className="absolute bottom-3 right-3 text-xs text-muted-foreground font-medium">
                      {workDescValue?.length || 0} / 150
                    </div>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Duration + Date inline row */}
          <div className="flex flex-wrap items-start gap-6">
            <FormField
              control={form.control}
              name="durationMinutes"
              render={({ field }) => (
                <FormItem className="flex-shrink-0">
                  <FormLabel className="text-[#F97316] font-medium text-base">Duration (minutes)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min="1"
                      className="bg-background/50 border-input h-12 text-base rounded-xl w-[130px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem className="flex flex-col flex-shrink-0">
                  <FormLabel className="text-[#22C55E] font-medium text-base">Date</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "h-12 w-[200px] pl-4 text-left font-normal bg-background/50 border-input rounded-xl hover:bg-background",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                          <CalendarIcon className="ml-auto h-5 w-5 text-muted-foreground" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) => date > new Date() || date < new Date("1900-01-01")}
                        initialFocus
                        className="bg-popover rounded-xl"
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="feeling"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[#EC4899] font-medium text-base">How did it feel?</FormLabel>
                <FormControl>
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-3">
                    {MOODS.map((mood) => (
                      <button
                        key={mood.key}
                        type="button"
                        onClick={() => field.onChange(mood.key)}
                        className={cn(
                          "flex flex-col items-center justify-center p-3 rounded-2xl border transition-all duration-200",
                          field.value === mood.key
                            ? "bg-pink-50 border-pink-200 shadow-sm ring-1 ring-pink-400 dark:bg-pink-900/20 dark:border-pink-800 scale-105"
                            : "bg-background/50 border-border hover:bg-background opacity-70 grayscale-[20%]"
                        )}
                      >
                        <span className="text-3xl mb-2">{mood.emoji}</span>
                        <span className="text-[10px] font-medium text-center text-muted-foreground leading-tight">
                          {mood.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="materialsText"
            render={({ field }) => (
              <FormItem>
                <div className="flex items-center justify-between">
                  <FormLabel className="text-[#A855F7] font-medium text-base">Materials / Tags</FormLabel>
                  <span className="text-xs text-muted-foreground font-medium">{parsedMaterials.length} / 10 tags</span>
                </div>
                <FormControl>
                  <Input
                    placeholder="e.g. watercolor, 140lb paper, flat brush (comma separated)"
                    className="bg-background/50 border-input h-12 text-base rounded-xl"
                    {...field}
                  />
                </FormControl>
                <AnimatePresence>
                  {parsedMaterials.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="flex flex-wrap gap-2 pt-2"
                    >
                      {parsedMaterials.map((tag, idx) => (
                        <span key={idx} className="px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700 border border-purple-200 dark:bg-purple-900/30 dark:text-purple-400 dark:border-purple-800">
                          {tag}
                        </span>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="pt-4 flex flex-col gap-4">
            <Button
              type="submit"
              size="lg"
              className="w-full h-14 rounded-xl text-lg bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm transition-all"
              disabled={createEntry.isPending || updateEntry.isPending}
            >
              {createEntry.isPending || updateEntry.isPending ? "Saving..." : isEditing ? "Update Entry" : "Log Entry"}
            </Button>

            {isEditing && (
              <Button
                type="button"
                variant="ghost"
                onClick={onCancel}
                className="text-muted-foreground"
              >
                Cancel
              </Button>
            )}
          </div>
        </form>
      </Form>
    </motion.div>
  );
}

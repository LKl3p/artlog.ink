import { useListEntries, getListEntriesQueryKey } from "@workspace/api-client-react";
import { GrowingPlant } from "./growing-plant";
import { motion } from "framer-motion";
import { format } from "date-fns";

const PROJECT_TYPE_COLORS: Record<string, string> = {
  personal: "bg-blue-100 text-blue-700 border-blue-200",
  project: "bg-green-100 text-green-700 border-green-200",
  client: "bg-yellow-100 text-yellow-700 border-yellow-200",
};

const MOOD_EMOJIS: Record<string, string> = {
  fire: "🔥",
  happy: "😊",
  flow: "🌊",
  thinking: "🤔",
  frustrated: "😤",
  unmotivated: "😴",
  excited: "🤩",
};

export default function GardenTab() {
  const { data: entries = [], isLoading } = useListEntries(
    {},
    { query: { queryKey: getListEntriesQueryKey({}) } }
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24 text-muted-foreground text-sm">
        Watering your garden...
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
        <GrowingPlant progress={0.15} />
        <p className="text-muted-foreground text-sm max-w-xs">
          Your garden is waiting. Log your first creative session to plant your first flower.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        {entries.length} {entries.length === 1 ? "plant" : "plants"} in your garden — one for every session logged.
      </p>

      {/* Garden bed */}
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4">
        {entries.map((entry, index) => (
          <motion.div
            key={entry.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: index * 0.04, ease: "easeOut" }}
            className="flex flex-col items-center gap-1 group"
          >
            {/* Plant */}
            <div className="relative">
              <GrowingPlant progress={1} />
              {/* Mood bubble */}
              <div className="absolute -top-1 -right-1 text-sm leading-none opacity-0 group-hover:opacity-100 transition-opacity">
                {MOOD_EMOJIS[entry.feeling] ?? "✨"}
              </div>
            </div>

            {/* Info below */}
            <div className="flex flex-col items-center gap-1 w-full px-1">
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-medium border capitalize ${PROJECT_TYPE_COLORS[entry.projectType] ?? "bg-muted text-muted-foreground border-border"}`}
              >
                {entry.projectType}
              </span>
              <span className="text-[10px] text-muted-foreground text-center leading-tight line-clamp-2">
                {entry.title || entry.workDescription.slice(0, 28) + (entry.workDescription.length > 28 ? "…" : "")}
              </span>
              <span className="text-[10px] text-muted-foreground/60">
                {(() => {
                  try {
                    return format(new Date(entry.date), "MMM d");
                  } catch {
                    return entry.date;
                  }
                })()}
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Ground line */}
      <div className="border-t-2 border-dashed border-border/50 mt-2 pt-2 text-center text-xs text-muted-foreground/50 italic">
        your creative garden
      </div>
    </div>
  );
}

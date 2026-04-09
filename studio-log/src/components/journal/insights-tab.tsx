import { useState } from "react";
import { BarChart3 } from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from "recharts";
import { 
  useGetInsightsSummary,
  useGetInsightsDurationOverTime,
  useGetInsightsByProjectType,
  useGetInsightsByFeeling,
  useGetInsightsByMaterial,
  getGetInsightsSummaryQueryKey,
  getGetInsightsDurationOverTimeQueryKey,
  getGetInsightsByProjectTypeQueryKey,
  getGetInsightsByFeelingQueryKey,
  getGetInsightsByMaterialQueryKey
} from "@workspace/api-client-react";
import { cn } from "@/lib/utils";

type FilterType = "week" | "month" | "projectType" | "feeling" | "material" | "duration";

export default function InsightsTab() {
  const [activeFilter, setActiveFilter] = useState<FilterType>("week");
  const period = activeFilter === "week" || activeFilter === "month" ? activeFilter : undefined;

  // Fetch all necessary data
  const { data: summary } = useGetInsightsSummary(
    { period },
    { query: { queryKey: getGetInsightsSummaryQueryKey({ period }) } }
  );

  const { data: durationData = [] } = useGetInsightsDurationOverTime(
    { period },
    { query: { enabled: activeFilter === "duration" || activeFilter === "week" || activeFilter === "month", queryKey: getGetInsightsDurationOverTimeQueryKey({ period }) } }
  );

  const { data: typeData = [] } = useGetInsightsByProjectType(
    { period },
    { query: { enabled: activeFilter === "projectType", queryKey: getGetInsightsByProjectTypeQueryKey({ period }) } }
  );

  const { data: feelingData = [] } = useGetInsightsByFeeling(
    { period },
    { query: { enabled: activeFilter === "feeling", queryKey: getGetInsightsByFeelingQueryKey({ period }) } }
  );

  const { data: materialData = [] } = useGetInsightsByMaterial(
    { period },
    { query: { enabled: activeFilter === "material", queryKey: getGetInsightsByMaterialQueryKey({ period }) } }
  );

  const FILTERS: { value: FilterType; label: string; colorClass: string }[] = [
    { value: "week", label: "This Week", colorClass: "bg-green-100 text-green-700 hover:bg-green-200 border-green-200 dark:bg-green-900/40 dark:text-green-400 dark:border-green-800" },
    { value: "month", label: "This Month", colorClass: "bg-blue-100 text-blue-700 hover:bg-blue-200 border-blue-200 dark:bg-blue-900/40 dark:text-blue-400 dark:border-blue-800" },
    { value: "projectType", label: "Project Type", colorClass: "bg-blue-100 text-blue-700 hover:bg-blue-200 border-blue-200 dark:bg-blue-900/40 dark:text-blue-400 dark:border-blue-800" },
    { value: "feeling", label: "Feeling", colorClass: "bg-pink-100 text-pink-700 hover:bg-pink-200 border-pink-200 dark:bg-pink-900/40 dark:text-pink-400 dark:border-pink-800" },
    { value: "material", label: "Material", colorClass: "bg-purple-100 text-purple-700 hover:bg-purple-200 border-purple-200 dark:bg-purple-900/40 dark:text-purple-400 dark:border-purple-800" },
    { value: "duration", label: "Duration", colorClass: "bg-orange-100 text-orange-700 hover:bg-orange-200 border-orange-200 dark:bg-orange-900/40 dark:text-orange-400 dark:border-orange-800" },
  ];

  // Determine which data to show based on active filter
  let chartData: any[] = [];
  let dataKey = "totalMinutes";
  let xAxisKey = "date";
  let chartColor = "hsl(var(--primary))";

  if (activeFilter === "week" || activeFilter === "month" || activeFilter === "duration") {
    chartData = durationData;
    dataKey = "totalMinutes";
    xAxisKey = "date";
    chartColor = "hsl(var(--chart-1))"; // amber
  } else if (activeFilter === "projectType") {
    chartData = typeData;
    dataKey = "count";
    xAxisKey = "label";
    chartColor = "hsl(var(--chart-3))"; // blue
  } else if (activeFilter === "feeling") {
    chartData = feelingData;
    dataKey = "count";
    xAxisKey = "label";
    chartColor = "hsl(var(--chart-4))"; // pink
  } else if (activeFilter === "material") {
    chartData = materialData;
    dataKey = "count";
    xAxisKey = "label";
    chartColor = "hsl(var(--chart-5))"; // purple
  }

  // Format date for display if it's duration data
  const formattedChartData = chartData.map(d => {
    if (xAxisKey === "date" && d.date) {
      try {
        const dateObj = new Date(d.date);
        return { ...d, displayDate: dateObj.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }) };
      } catch (e) {
        return { ...d, displayDate: d.date };
      }
    }
    return d;
  });

  const displayXAxisKey = xAxisKey === "date" ? "displayDate" : xAxisKey;

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border border-border p-3 rounded-xl shadow-lg">
          <p className="font-medium text-sm mb-1">{label}</p>
          <p className="text-primary font-bold">
            {payload[0].value} {dataKey === "totalMinutes" ? "minutes" : "entries"}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-background border border-border rounded-2xl p-4 flex flex-col items-center justify-center text-center">
          <span className="text-3xl font-serif text-foreground mb-1">{summary?.totalEntries || 0}</span>
          <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Total Entries</span>
        </div>
        <div className="bg-background border border-border rounded-2xl p-4 flex flex-col items-center justify-center text-center">
          <span className="text-3xl font-serif text-orange-500 mb-1">{summary?.totalMinutes || 0}</span>
          <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Minutes Logged</span>
        </div>
        <div className="bg-background border border-border rounded-2xl p-4 flex flex-col items-center justify-center text-center">
          <span className="text-3xl font-serif text-pink-500 mb-1">
            {summary?.mostCommonFeeling ? MOODS[summary.mostCommonFeeling]?.emoji || '✨' : '—'}
          </span>
          <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Top Feeling</span>
        </div>
        <div className="bg-background border border-border rounded-2xl p-4 flex flex-col items-center justify-center text-center">
          <span className="text-xl font-serif text-purple-600 dark:text-purple-400 mb-1 truncate w-full px-2">
            {summary?.mostUsedMaterial || '—'}
          </span>
          <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Top Material</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 pt-4">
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

      <div className="bg-background border border-border rounded-3xl p-6 pt-8 h-[400px]">
        {formattedChartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={formattedChartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
              <XAxis 
                dataKey={displayXAxisKey} 
                axisLine={false}
                tickLine={false}
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                dy={10}
              />
              <YAxis 
                axisLine={false}
                tickLine={false}
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: "hsl(var(--muted) / 0.4)" }} />
              <Bar 
                dataKey={dataKey} 
                radius={[4, 4, 0, 0]} 
                maxBarSize={40}
              >
                {formattedChartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={chartColor} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full w-full flex flex-col items-center justify-center text-muted-foreground">
            <BarChart3 className="w-12 h-12 mb-4 opacity-20" />
            <p>Not enough data to show insights for this filter.</p>
          </div>
        )}
      </div>
    </div>
  );
}

const MOODS: Record<string, { emoji: string; label: string }> = {
  "fire": { emoji: "🔥", label: "on fire!" },
  "happy": { emoji: "😊", label: "happy with it" },
  "flow": { emoji: "🌊", label: "in the flow" },
  "thinking": { emoji: "🤔", label: "thinking about it" },
  "frustrated": { emoji: "😤", label: "frustrated" },
  "unmotivated": { emoji: "😴", label: "not motivated" },
  "excited": { emoji: "🤩", label: "excited!" },
};
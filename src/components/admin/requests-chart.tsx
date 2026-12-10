"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";

// Palette validée (daltonisme, contraste) en clair et en sombre : vert marque + bleu.
const config = {
  messages: { label: "Messages", color: "#0f9d68" },
  candidatures: { label: "Candidatures", color: "#2a6fdb" },
} satisfies ChartConfig;

export function RequestsChart({ data }: { data: { week: string; messages: number; candidatures: number }[] }) {
  return (
    <ChartContainer config={config} className="aspect-auto h-64 w-full">
      <BarChart data={data} margin={{ left: -20, right: 4, top: 8 }} barCategoryGap="28%">
        <CartesianGrid vertical={false} strokeOpacity={0.5} />
        <XAxis dataKey="week" tickLine={false} axisLine={false} tickMargin={8} fontSize={11} />
        <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={11} width={40} />
        <ChartTooltip cursor={{ fillOpacity: 0.06 }} content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey="messages" stackId="a" fill="var(--color-messages)" stroke="var(--card)" strokeWidth={2} />
        <Bar dataKey="candidatures" stackId="a" fill="var(--color-candidatures)" stroke="var(--card)" strokeWidth={2} radius={[4, 4, 0, 0]} />
      </BarChart>
    </ChartContainer>
  );
}

import { Building2, Zap, ClipboardList } from "lucide-react";
import { Building as BuildingType } from "@shared/schema";

interface StatsOverviewProps {
  buildings: BuildingType[];
}

const StatsOverview = ({ buildings }: StatsOverviewProps) => {
  const totalBuildings = buildings.length;

  const completedBuildings = buildings.filter(building => building.status === "Complete").length;
  const energySavingsPercentage = totalBuildings > 0
    ? Math.round((completedBuildings / totalBuildings) * 30)
    : 0;

  const lastReportDate = buildings.length > 0
    ? new Date(Math.max(...buildings.filter(b => b.updatedAt).map(b =>
        new Date(b.updatedAt as Date).getTime()
      ) || [Date.now()]))
    : new Date();

  const formattedDate = lastReportDate.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });

  const stats = [
    {
      label: "Total Buildings",
      value: totalBuildings,
      suffix: "",
      icon: Building2,
      description: "Profiled facilities",
    },
    {
      label: "Est. Energy Savings",
      value: `${energySavingsPercentage}%`,
      suffix: "",
      icon: Zap,
      description: "Across completed profiles",
      highlight: true,
    },
    {
      label: "Last Updated",
      value: formattedDate,
      suffix: "",
      icon: ClipboardList,
      description: "Most recent activity",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
      {stats.map((stat, i) => {
        const Icon = stat.icon;
        const isHighlight = stat.highlight;
        return (
          <div
            key={i}
            className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 flex items-start gap-4 hover:shadow-md transition-shadow"
          >
            <div
              className="rounded-lg p-3 flex-shrink-0"
              style={{
                backgroundColor: isHighlight ? "#C5E64D" : "#EBF5B0",
              }}
            >
              <Icon
                className="h-5 w-5"
                style={{ color: "#1D2F53" }}
              />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                {stat.label}
              </p>
              <p
                className="text-2xl font-bold leading-tight"
                style={{ color: "#1D2F53" }}
              >
                {stat.value}{stat.suffix}
              </p>
              <p className="text-xs text-gray-400 mt-1">{stat.description}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default StatsOverview;

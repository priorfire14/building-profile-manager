import { Building2, Zap, ClipboardList } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Building as BuildingType } from "@shared/schema";

interface StatsOverviewProps {
  buildings: BuildingType[];
}

const StatsOverview = ({ buildings }: StatsOverviewProps) => {
  // Calculate statistics
  const totalBuildings = buildings.length;
  
  // Calculate energy savings (in a real app, this would be based on actual data)
  // For demonstration purposes, we're calculating a percentage based on complete buildings
  const completedBuildings = buildings.filter(building => building.status === "Complete").length;
  const energySavingsPercentage = totalBuildings > 0 
    ? Math.round((completedBuildings / totalBuildings) * 30) // Assume up to 30% savings when all buildings are complete
    : 0;
  
  // Get date of last updated building
  const lastReportDate = buildings.length > 0 
    ? new Date(Math.max(...buildings.filter(b => b.updatedAt).map(b => 
        new Date(b.updatedAt as Date).getTime()
      ) || [Date.now()]))
    : new Date();
  
  const formattedDate = lastReportDate.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="rounded-full bg-primary-100 p-3">
              <Building2 className="h-6 w-6 text-primary-500" />
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-neutral-900">Total Buildings</h3>
              <p className="mt-1 text-3xl font-semibold text-primary-500">{totalBuildings}</p>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="rounded-full bg-secondary-100 p-3">
              <Zap className="h-6 w-6 text-secondary-500" />
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-neutral-900">Energy Savings</h3>
              <p className="mt-1 text-3xl font-semibold text-secondary-500">{energySavingsPercentage}%</p>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="rounded-full bg-amber-100 p-3">
              <ClipboardList className="h-6 w-6 text-amber-500" />
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-neutral-900">Last Report</h3>
              <p className="mt-1 text-xl font-semibold text-neutral-800">{formattedDate}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default StatsOverview;

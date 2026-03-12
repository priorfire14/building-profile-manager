import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Search, Plus, Upload, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import StatsOverview from "@/components/building/StatsOverview";
import BuildingList from "@/components/building/BuildingList";
import BulkBuildingImport from "@/components/building/BulkBuildingImport";
import QuickBuildingAdd from "@/components/building/QuickBuildingAdd";
import CSVBuildingImport from "@/components/building/CSVBuildingImport";
import { Building } from "@shared/schema";

const Dashboard = () => {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [showCSVImport, setShowCSVImport] = useState(false);

  const childrensHospitalData = {
    name: "Shawn Jenkins Children's Hospital and Pearl Tourville Women's Pavilion",
    code: "SJCH",
    type: "Medical",
    yearBuilt: 2017,
    squareFootage: 625000,
    floors: 10,
    location: "10 McClennan Banks Drive",
    description: "State-of-the-art 250 bed hospital serving pediatrics and obstetrics. Features the state's largest Level 4 NICU with over 80 licensed beds, 70 cancer and medical-surgical beds, 57 PICU and cardiac ICU beds, 17 Labor & Delivery rooms, 36 mother/baby post-partum rooms, 2 obstetrical operating suites, Children's Emergency Room, indoor/outdoor play areas, family respite areas with showers and laundry facilities, and dedicated cafeteria overlooking the Ashley River.",
    status: "Active"
  };

  const { data: buildings, isLoading, error } = useQuery<Building[]>({
    queryKey: ['/api/buildings'],
  });

  const filteredBuildings = buildings?.filter(building =>
    building.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (building.code || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (building.type || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleNewBuilding = () => {
    setLocation("/buildings/new");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between mb-8 gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: "#C5E64D", letterSpacing: "0.14em" }}>
            PORTFOLIO MANAGEMENT
          </p>
          <h1 className="text-2xl font-bold" style={{ color: "#1D2F53" }}>
            Building Profiles
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage facility profiles for energy savings analysis
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Search */}
          <div className="relative">
            <Input
              type="text"
              placeholder="Search buildings..."
              className="pl-9 bg-white border-gray-200 focus:border-gray-400 text-sm min-w-[200px]"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Search className="h-4 w-4 text-gray-400 absolute left-3 top-2.5" />
          </div>

          <Button
            onClick={() => setShowCSVImport(true)}
            variant="outline"
            className="flex items-center gap-2 border-gray-200 text-gray-600 hover:bg-gray-50 text-sm"
          >
            <FileText className="h-4 w-4" />
            CSV Import
          </Button>

          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                className="flex items-center gap-2 border-gray-200 text-gray-600 hover:bg-gray-50 text-sm"
              >
                <Upload className="h-4 w-4" />
                Bulk Import
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Import Multiple Buildings</DialogTitle>
                <DialogDescription>
                  Add multiple buildings from your facilities data with photos and square footage information.
                </DialogDescription>
              </DialogHeader>
              <BulkBuildingImport />
            </DialogContent>
          </Dialog>

          <Button
            onClick={handleNewBuilding}
            className="flex items-center gap-2 text-sm font-semibold text-white hover:opacity-90 transition-opacity"
            style={{ backgroundColor: "#1D2F53" }}
          >
            <Plus className="h-4 w-4" />
            New Building
          </Button>
        </div>
      </div>

      {/* Stats */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-28 rounded-xl" />
        </div>
      ) : (
        <StatsOverview buildings={buildings || []} />
      )}

      {/* Building List */}
      {isLoading ? (
        <div className="bg-white shadow-sm rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-4 w-1/2 mt-2" />
          </div>
          <div className="p-6 space-y-4">
            <Skeleton className="h-16 w-full rounded-lg" />
            <Skeleton className="h-16 w-full rounded-lg" />
            <Skeleton className="h-16 w-full rounded-lg" />
          </div>
        </div>
      ) : error ? (
        <div className="bg-white shadow-sm rounded-xl p-6 border border-gray-200">
          <p className="text-red-500 text-sm">Error loading buildings: {(error as Error).message}</p>
        </div>
      ) : (
        <BuildingList buildings={filteredBuildings || []} />
      )}

      {/* Quick Add Dialog */}
      {showQuickAdd && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <QuickBuildingAdd
            onClose={() => setShowQuickAdd(false)}
            initialData={childrensHospitalData}
          />
        </div>
      )}

      {/* CSV Import Dialog */}
      {showCSVImport && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto m-4">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
              <h2 className="text-lg font-semibold" style={{ color: "#1D2F53" }}>
                CSV Building Import
              </h2>
              <Button variant="ghost" size="sm" onClick={() => setShowCSVImport(false)} className="text-gray-500">
                ✕
              </Button>
            </div>
            <div className="p-6">
              <CSVBuildingImport />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;

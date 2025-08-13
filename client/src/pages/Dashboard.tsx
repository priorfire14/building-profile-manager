import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Search, Plus, Upload, Building2, FileText } from "lucide-react";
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
  
  // Pre-fill Children's Hospital data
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
  
  // Filter buildings based on search query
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
      {/* Dashboard Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-neutral-900">Building Profiles</h2>
          <p className="mt-1 text-sm text-neutral-500">Manage your building profiles for energy savings analysis</p>
        </div>
        <div className="mt-4 md:mt-0 flex space-x-3">
          <div className="relative">
            <Input
              type="text"
              placeholder="Search buildings..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Search className="h-5 w-5 text-neutral-400 absolute left-3 top-2.5" />
          </div>
          
          <Button
            onClick={() => setShowQuickAdd(true)}
            variant="outline"
            className="flex items-center gap-2"
          >
            <Building2 className="h-4 w-4" />
            Add Children's Hospital
          </Button>

          <Button
            onClick={() => setShowCSVImport(true)}
            variant="outline"
            className="flex items-center gap-2"
          >
            <FileText className="h-4 w-4" />
            CSV Import
          </Button>

          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" className="flex items-center gap-2">
                <Upload className="h-4 w-4" />
                Bulk Import
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Import Multiple Buildings</DialogTitle>
                <DialogDescription>
                  Add multiple buildings from your MUSC Facilities data with photos and square footage information.
                </DialogDescription>
              </DialogHeader>
              <BulkBuildingImport />
            </DialogContent>
          </Dialog>

          <Button
            onClick={handleNewBuilding}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium"
          >
            <Plus className="h-5 w-5 mr-2" />
            New Building
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
      ) : (
        <StatsOverview buildings={buildings || []} />
      )}

      {/* Building List */}
      {isLoading ? (
        <div className="bg-white shadow rounded-lg overflow-hidden border border-neutral-100">
          <div className="px-4 py-5 sm:px-6 border-b border-neutral-200 bg-neutral-50">
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-4 w-1/2 mt-2" />
          </div>
          <div className="p-6 space-y-4">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        </div>
      ) : error ? (
        <div className="bg-white shadow rounded-lg p-6 border border-neutral-100">
          <p className="text-red-500">Error loading buildings: {(error as Error).message}</p>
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
          <div className="bg-white rounded-lg shadow-lg max-w-6xl w-full max-h-[90vh] overflow-y-auto m-4">
            <div className="sticky top-0 bg-white border-b p-4 flex justify-between items-center">
              <h2 className="text-xl font-semibold">CSV Building Import</h2>
              <Button variant="ghost" onClick={() => setShowCSVImport(false)}>
                ×
              </Button>
            </div>
            <div className="p-4">
              <CSVBuildingImport />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;

import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { 
  ArrowLeft, 
  Edit, 
  FileDown, 
  Printer,
  Building,
  Info,
  Upload,
  Brain
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Building as BuildingType } from "@shared/schema";
import { generateExcelReport } from "@/lib/excel";
import AhuDetail from "@/components/building/AhuDetail";
import PumpDetail from "@/components/building/PumpDetail";
import CoolingDetail from "@/components/building/CoolingDetail";
import HeatingDetail from "@/components/building/HeatingDetail";
import ZoneControlDetail from "@/components/building/ZoneControlDetail";
import EnergyUsageDetail from "@/components/building/EnergyUsageDetail";
import MaintenanceDetail from "@/components/building/MaintenanceDetail";
import DocumentDetail from "@/components/building/DocumentDetail";
import ChatTab from "@/components/building/ChatTab";
import EquipmentImport from "@/components/equipment/EquipmentPDFImport";
import BMSAnalysisDetail from "@/components/building/BMSAnalysisDetail";
import FloorPlansTab from "@/components/building/FloorPlansTab";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const BuildingDetail = () => {
  const [location, setLocation] = useLocation();
  const [, params] = useRoute("/buildings/:id");
  
  const buildingId = params?.id ? parseInt(params.id) : 0;
  
  // Parse URL parameters for tab state
  const urlParams = new URLSearchParams(location.split('?')[1] || '');
  const urlTab = urlParams.get('tab');
  
  // Initialize active tab from URL or default to "about"
  const [activeTab, setActiveTab] = useState(urlTab || "about");
  
  // Update URL when tab changes
  const updateTabURL = (tab: string) => {
    const basePath = location.split('?')[0];
    const params = new URLSearchParams(location.split('?')[1] || '');
    
    if (tab && tab !== "about") {
      params.set('tab', tab);
    } else {
      params.delete('tab');
    }
    
    const newUrl = params.toString() ? `${basePath}?${params.toString()}` : basePath;
    setLocation(newUrl);
  };
  
  // Enhanced tab change handler with URL update
  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    updateTabURL(tab);
  };
  
  // Listen for tab navigation events from BMS analysis component
  useEffect(() => {
    const handleCustomTabChange = (event: CustomEvent) => {
      if (event.detail && event.detail.tab) {
        handleTabChange(event.detail.tab);
      }
    };

    window.addEventListener('changeTab', handleCustomTabChange as EventListener);
    
    return () => {
      window.removeEventListener('changeTab', handleCustomTabChange as EventListener);
    };
  }, []);
  
  // Effect to handle URL parameter changes
  useEffect(() => {
    if (urlTab && urlTab !== activeTab) {
      setActiveTab(urlTab);
    }
  }, [urlTab]);
  
  const { data: building, isLoading, error } = useQuery<BuildingType>({
    queryKey: [`/api/buildings/${buildingId}`],
    enabled: buildingId > 0
  });
  
  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center mb-6">
          <Button 
            variant="ghost" 
            className="mr-4 text-primary-500 hover:text-primary-700"
            onClick={() => setLocation("/")}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <Skeleton className="h-8 w-64" />
        </div>
        
        <div className="bg-white shadow rounded-lg mb-8 overflow-hidden border border-neutral-100">
          <Skeleton className="h-48 w-full" />
        </div>
        
        <Skeleton className="h-12 w-full mb-4" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }
  
  if (error || !building) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center mb-6">
          <Button 
            variant="ghost" 
            className="mr-4 text-primary-500 hover:text-primary-700"
            onClick={() => setLocation("/")}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h2 className="text-2xl font-bold text-neutral-900">Error</h2>
        </div>
        
        <Card>
          <CardContent className="pt-6">
            <p className="text-red-500">
              {error ? (error as Error).message : "Building not found"}
            </p>
            <Button 
              className="mt-4"
              onClick={() => setLocation("/")}
            >
              Return to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }
  
  const handleEdit = () => {
    setLocation(`/buildings/${buildingId}/edit`);
  };
  
  const handleExport = async () => {
    try {
      await generateExcelReport(buildingId);
    } catch (error) {
      console.error("Error exporting building:", error);
    }
  };

  const handlePrintReport = () => {
    const printWindow = window.open(`/api/buildings/${buildingId}/print`, '_blank');
    if (printWindow) {
      printWindow.onload = () => {
        printWindow.print();
      };
    }
  };
  
  const getStatusBadgeClass = (status: string) => {
    switch (status.toLowerCase()) {
      case 'complete':
        return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
      case 'active':
        return 'bg-blue-50 text-blue-700 border border-blue-200';
      case 'in progress':
        return 'bg-yellow-50 text-yellow-700 border border-yellow-200';
      case 'incomplete':
        return 'bg-red-50 text-red-700 border border-red-200';
      default:
        return 'bg-gray-50 text-gray-600 border border-gray-200';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center mb-6 gap-3">
        <Button
          variant="ghost"
          size="sm"
          className="text-gray-500 hover:text-gray-900 hover:bg-gray-100"
          onClick={() => setLocation("/")}
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back
        </Button>
        <div className="h-4 w-px bg-gray-200" />
        <div className="flex items-center gap-3">
          <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "#C5E64D", letterSpacing: "0.14em" }}>
            BUILDING
          </p>
          <h1 className="text-xl font-bold" style={{ color: "#1D2F53" }}>{building.name}</h1>
          {building.status && (
            <Badge className={`text-xs ${getStatusBadgeClass(building.status)}`}>
              {building.status}
            </Badge>
          )}
        </div>
      </div>

      {/* Building Summary */}
      <Card className="mb-8">
        <div className="md:flex">
          <div className="md:flex-shrink-0">
            <img 
              className="h-48 w-full object-cover md:w-48" 
              src={building.buildingPhoto || 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300'} 
              alt={building.name}
            />
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Building Code</h3>
                <p className="mt-1 text-lg font-semibold text-neutral-900">{building.code}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Building Type</h3>
                <p className="mt-1 text-lg font-semibold text-neutral-900">{building.type}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Year Built</h3>
                <p className="mt-1 text-lg font-semibold text-neutral-900">{building.yearBuilt || 'N/A'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Square Footage</h3>
                <p className="mt-1 text-lg font-semibold text-neutral-900">
                  {building.squareFootage ? `${building.squareFootage.toLocaleString()} sq.ft` : 'N/A'}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Number of Floors</h3>
                <p className="mt-1 text-lg font-semibold text-neutral-900">{building.floors || 'N/A'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Operating Hours</h3>
                <p className="mt-1 text-lg font-semibold text-neutral-900">
                  {building.operatingHoursStart && building.operatingHoursEnd ? 
                    `${building.operatingHoursStart} - ${building.operatingHoursEnd}` : 
                    'N/A'}
                </p>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-4">
              <Button
                className="text-white hover:opacity-90 transition-opacity"
                style={{ backgroundColor: "#1D2F53" }}
                onClick={handleEdit}
              >
                <Edit className="h-4 w-4 mr-2" />
                Edit Profile
              </Button>
              <Button 
                variant="outline"
                onClick={handleExport}
              >
                <FileDown className="h-4 w-4 mr-2" />
                Export to Excel
              </Button>
              <Button variant="outline" onClick={handlePrintReport}>
                <Printer className="h-4 w-4 mr-2" />
                Print Report
              </Button>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline">
                    <Upload className="h-4 w-4 mr-2" />
                    Import Equipment
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto" aria-describedby="equipment-import-description">
                  <DialogHeader>
                    <DialogTitle>Import Equipment</DialogTitle>
                    <div id="equipment-import-description" className="text-sm text-gray-600">
                      Upload PDF or Excel files containing facility condition assessments, equipment schedules, or maintenance reports to automatically extract HVAC equipment data.
                    </div>
                  </DialogHeader>
                  <EquipmentImport buildingId={buildingId} />
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </Card>

      {/* Equipment Tabs */}
      <Tabs value={activeTab} onValueChange={handleTabChange} className="mb-8">
        <TabsList className="mb-4 border-b border-neutral-200 w-full h-auto grid grid-cols-6 grid-rows-2 gap-0">
          {/* First Row */}
          <TabsTrigger value="about" className="py-3 px-2 sm:px-4 rounded-none data-[state=active]:border-primary-500 data-[state=active]:border-b-2 data-[state=active]:text-primary-600 text-xs sm:text-sm">
            About
          </TabsTrigger>
          <TabsTrigger value="air-handling-units" className="py-3 px-2 sm:px-4 rounded-none data-[state=active]:border-primary-500 data-[state=active]:border-b-2 data-[state=active]:text-primary-600 text-xs sm:text-sm">
            Air Handling Units
          </TabsTrigger>
          <TabsTrigger value="pump-systems" className="py-3 px-2 sm:px-4 rounded-none data-[state=active]:border-primary-500 data-[state=active]:border-b-2 data-[state=active]:text-primary-600 text-xs sm:text-sm">
            Pump Systems
          </TabsTrigger>
          <TabsTrigger value="cooling-systems" className="py-3 px-2 sm:px-4 rounded-none data-[state=active]:border-primary-500 data-[state=active]:border-b-2 data-[state=active]:text-primary-600 text-xs sm:text-sm">
            Cooling Systems
          </TabsTrigger>
          <TabsTrigger value="heating-systems" className="py-3 px-2 sm:px-4 rounded-none data-[state=active]:border-primary-500 data-[state=active]:border-b-2 data-[state=active]:text-primary-600 text-xs sm:text-sm">
            Heating Systems
          </TabsTrigger>
          <TabsTrigger value="zone-controls" className="py-3 px-2 sm:px-4 rounded-none data-[state=active]:border-primary-500 data-[state=active]:border-b-2 data-[state=active]:text-primary-600 text-xs sm:text-sm">
            Zone Controls
          </TabsTrigger>
          
          {/* Second Row */}
          <TabsTrigger value="energy-usage" className="py-3 px-2 sm:px-4 rounded-none data-[state=active]:border-primary-500 data-[state=active]:border-b-2 data-[state=active]:text-primary-600 text-xs sm:text-sm">
            Energy Usage
          </TabsTrigger>
          <TabsTrigger value="maintenance" className="py-3 px-2 sm:px-4 rounded-none data-[state=active]:border-primary-500 data-[state=active]:border-b-2 data-[state=active]:text-primary-600 text-xs sm:text-sm">
            Maintenance
          </TabsTrigger>
          <TabsTrigger value="documents" className="py-3 px-2 sm:px-4 rounded-none data-[state=active]:border-primary-500 data-[state=active]:border-b-2 data-[state=active]:text-primary-600 text-xs sm:text-sm">
            Attachments
          </TabsTrigger>
          <TabsTrigger value="chat" className="py-3 px-2 sm:px-4 rounded-none data-[state=active]:border-primary-500 data-[state=active]:border-b-2 data-[state=active]:text-primary-600 text-xs sm:text-sm">
            Chat
          </TabsTrigger>
          <TabsTrigger value="bms-analysis" className="py-3 px-2 sm:px-4 rounded-none data-[state=active]:border-primary-500 data-[state=active]:border-b-2 data-[state=active]:text-primary-600 text-xs sm:text-sm">
            <Brain className="h-4 w-4 mr-1 sm:mr-2" />
            BMS Analysis
          </TabsTrigger>
          <TabsTrigger value="floor-plans" className="py-3 px-2 sm:px-4 rounded-none data-[state=active]:border-primary-500 data-[state=active]:border-b-2 data-[state=active]:text-primary-600 text-xs sm:text-sm">
            Floor Plans
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="about" className="mt-0">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3 mb-4">
                <Info className="h-5 w-5 text-primary-500" />
                <h3 className="text-lg font-semibold text-neutral-900">Building Information</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-neutral-500 mb-1">Building Code</h4>
                    <p className="text-neutral-900">{building.code || 'Not specified'}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-neutral-500 mb-1">Building Type</h4>
                    <p className="text-neutral-900">{building.type || 'Not specified'}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-neutral-500 mb-1">Year Built</h4>
                    <p className="text-neutral-900">{building.yearBuilt || 'Not specified'}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-neutral-500 mb-1">Square Footage</h4>
                    <p className="text-neutral-900">{building.squareFootage ? building.squareFootage.toLocaleString() + ' sq ft' : 'Not specified'}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-neutral-500 mb-1">Number of Floors</h4>
                    <p className="text-neutral-900">{building.floors || 'Not specified'}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-neutral-500 mb-1">Operating Hours</h4>
                    <p className="text-neutral-900">
                      {building.operatingHoursStart && building.operatingHoursEnd 
                        ? `${building.operatingHoursStart} - ${building.operatingHoursEnd}`
                        : 'Not specified'}
                    </p>
                  </div>
                </div>
              </div>

              {building.occupantDensity && (
                <div className="mt-6 pt-6 border-t">
                  <h4 className="text-sm font-medium text-neutral-500 mb-1">Occupant Density</h4>
                  <p className="text-neutral-900">{building.occupantDensity}</p>
                </div>
              )}

              {building.controlSequence && (
                <div className="mt-4">
                  <h4 className="text-sm font-medium text-neutral-500 mb-2">Control Sequence</h4>
                  <p className="text-neutral-700 whitespace-pre-line">{building.controlSequence}</p>
                </div>
              )}

              {building.energyOpportunities && (
                <div className="mt-4">
                  <h4 className="text-sm font-medium text-neutral-500 mb-2">Energy Opportunities</h4>
                  <p className="text-neutral-700 whitespace-pre-line">{building.energyOpportunities}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="air-handling-units" className="mt-0">
          <AhuDetail buildingId={buildingId} />
        </TabsContent>
        
        <TabsContent value="pump-systems" className="mt-0">
          <PumpDetail buildingId={buildingId} />
        </TabsContent>
        
        <TabsContent value="cooling-systems" className="mt-0">
          <CoolingDetail buildingId={buildingId} />
        </TabsContent>
        
        <TabsContent value="heating-systems" className="mt-0">
          <HeatingDetail buildingId={buildingId} />
        </TabsContent>
        
        <TabsContent value="zone-controls" className="mt-0">
          <ZoneControlDetail buildingId={buildingId} />
        </TabsContent>
        
        <TabsContent value="energy-usage" className="mt-0">
          <EnergyUsageDetail buildingId={buildingId} />
        </TabsContent>
        
        <TabsContent value="maintenance" className="mt-0">
          <MaintenanceDetail buildingId={buildingId} />
        </TabsContent>

        <TabsContent value="documents">
          <DocumentDetail buildingId={buildingId} />
        </TabsContent>

        <TabsContent value="chat">
          <ChatTab buildingId={buildingId} buildingName={building.name} />
        </TabsContent>

        <TabsContent value="bms-analysis" className="mt-0">
          <BMSAnalysisDetail buildingId={buildingId} />
        </TabsContent>

        <TabsContent value="floor-plans" className="mt-0">
          <FloorPlansTab buildingId={buildingId} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default BuildingDetail;

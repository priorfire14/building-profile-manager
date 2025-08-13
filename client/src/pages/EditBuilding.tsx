import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import BuildingForm from "@/components/forms/BuildingForm";
import AhuForm from "@/components/forms/AhuForm";
import PumpForm from "@/components/forms/PumpForm";
import CoolingForm from "@/components/forms/CoolingForm";
import HeatingForm from "@/components/forms/HeatingForm";
import ZoneControlForm from "@/components/forms/ZoneControlForm";
import EnergyForm from "@/components/forms/EnergyForm";
import MaintenanceForm from "@/components/forms/MaintenanceForm";
import DocumentDetail from "@/components/building/DocumentDetail";
import { 
  Building,
  AirHandlingUnit,
  Pump,
  CoolingSystem,
  HeatingSystem,
  ZoneControl,
  EnergyUsage,
  Maintenance 
} from "@shared/schema";

const EditBuilding = () => {
  const [, params] = useRoute("/buildings/:id/edit");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("general");
  
  const buildingId = params?.id ? parseInt(params.id) : 0;
  
  const { data: building, isLoading: isBuildingLoading } = useQuery<Building>({
    queryKey: [`/api/buildings/${buildingId}`],
    enabled: buildingId > 0
  });
  
  const { data: ahus, isLoading: isAhusLoading } = useQuery<AirHandlingUnit[]>({
    queryKey: [`/api/buildings/${buildingId}/ahus`],
    enabled: buildingId > 0
  });
  
  const { data: pumps, isLoading: isPumpsLoading } = useQuery<Pump[]>({
    queryKey: [`/api/buildings/${buildingId}/pumps`],
    enabled: buildingId > 0
  });
  
  const { data: coolingSystems, isLoading: isCoolingLoading } = useQuery<CoolingSystem[]>({
    queryKey: [`/api/buildings/${buildingId}/cooling-systems`],
    enabled: buildingId > 0
  });
  
  const { data: heatingSystems, isLoading: isHeatingLoading } = useQuery<HeatingSystem[]>({
    queryKey: [`/api/buildings/${buildingId}/heating-systems`],
    enabled: buildingId > 0
  });
  
  const { data: zoneControls, isLoading: isZonesLoading } = useQuery<ZoneControl[]>({
    queryKey: [`/api/buildings/${buildingId}/zone-controls`],
    enabled: buildingId > 0
  });
  
  const { data: energyUsage, isLoading: isEnergyLoading } = useQuery<EnergyUsage>({
    queryKey: [`/api/buildings/${buildingId}/energy-usage`],
    enabled: buildingId > 0,
    onError: () => {
      // Silence 404 errors for energy data
    }
  });
  
  const { data: maintenance, isLoading: isMaintenanceLoading } = useQuery<Maintenance>({
    queryKey: [`/api/buildings/${buildingId}/maintenance`],
    enabled: buildingId > 0,
    onError: () => {
      // Silence 404 errors for maintenance data
    }
  });
  
  // Update Building Mutation
  const updateBuildingMutation = useMutation({
    mutationFn: (updatedBuilding: Partial<Building>) => {
      return apiRequest("PATCH", `/api/buildings/${buildingId}`, updatedBuilding);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}`] });
      queryClient.invalidateQueries({ queryKey: ['/api/buildings'] });
      toast({
        title: "Building updated successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error updating building",
        description: (error as Error).message,
        variant: "destructive",
      });
    }
  });

  // Delete Building Mutation
  const deleteBuildingMutation = useMutation({
    mutationFn: () => {
      return apiRequest("DELETE", `/api/buildings/${buildingId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/buildings'] });
      toast({
        title: "Building deleted successfully",
      });
      setLocation("/");
    },
    onError: (error) => {
      toast({
        title: "Error deleting building",
        description: (error as Error).message,
        variant: "destructive",
      });
    }
  });

  const handleDeleteBuilding = () => {
    if (window.confirm(`Are you sure you want to delete "${building?.name}"? This action cannot be undone.`)) {
      deleteBuildingMutation.mutate();
    }
  };
  
  // Update AHU Mutation
  const updateAhuMutation = useMutation({
    mutationFn: ({ id, data }: { id: number, data: Partial<AirHandlingUnit> }) => {
      return apiRequest("PATCH", `/api/ahus/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/ahus`] });
      toast({
        title: "AHU updated successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error updating AHU",
        description: (error as Error).message,
        variant: "destructive",
      });
    }
  });
  
  // Create AHU Mutation
  const createAhuMutation = useMutation({
    mutationFn: (newAhu: Omit<AirHandlingUnit, 'id' | 'createdAt' | 'updatedAt'>) => {
      return apiRequest("POST", "/api/ahus", newAhu);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/ahus`] });
      toast({
        title: "AHU added successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error adding AHU",
        description: (error as Error).message,
        variant: "destructive",
      });
    }
  });

  // Create Pump Mutation
  const createPumpMutation = useMutation({
    mutationFn: (newPump: Omit<Pump, 'id' | 'createdAt' | 'updatedAt'>) => {
      return apiRequest("POST", "/api/pumps", newPump);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/pumps`] });
      toast({
        title: "Pump added successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error adding pump",
        description: (error as Error).message,
        variant: "destructive",
      });
    }
  });

  // Create Cooling System Mutation
  const createCoolingSystemMutation = useMutation({
    mutationFn: (newCoolingSystem: Omit<CoolingSystem, 'id' | 'createdAt' | 'updatedAt'>) => {
      return apiRequest("POST", "/api/cooling-systems", newCoolingSystem);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/cooling-systems`] });
      toast({
        title: "Cooling system added successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error adding cooling system",
        description: (error as Error).message,
        variant: "destructive",
      });
    }
  });

  // Create Heating System Mutation
  const createHeatingSystemMutation = useMutation({
    mutationFn: (newHeatingSystem: Omit<HeatingSystem, 'id' | 'createdAt' | 'updatedAt'>) => {
      return apiRequest("POST", "/api/heating-systems", newHeatingSystem);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/heating-systems`] });
      toast({
        title: "Heating system added successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error adding heating system",
        description: (error as Error).message,
        variant: "destructive",
      });
    }
  });

  // Create Zone Control Mutation
  const createZoneControlMutation = useMutation({
    mutationFn: (newZoneControl: Omit<ZoneControl, 'id' | 'createdAt' | 'updatedAt'>) => {
      return apiRequest("POST", "/api/zone-controls", newZoneControl);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/zone-controls`] });
      toast({
        title: "Zone control added successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error adding zone control",
        description: (error as Error).message,
        variant: "destructive",
      });
    }
  });
  
  // Create/Update Energy Usage Mutation
  const upsertEnergyUsageMutation = useMutation({
    mutationFn: (data: Omit<EnergyUsage, 'id' | 'createdAt' | 'updatedAt'> | Partial<EnergyUsage>) => {
      if (energyUsage?.id) {
        return apiRequest("PATCH", `/api/energy-usage/${energyUsage.id}`, data);
      } else {
        return apiRequest("POST", "/api/energy-usage", {
          ...data,
          buildingId
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/energy-usage`] });
      toast({
        title: "Energy usage data saved successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error saving energy usage data",
        description: (error as Error).message,
        variant: "destructive",
      });
    }
  });
  
  // Create/Update Maintenance Mutation
  const upsertMaintenanceMutation = useMutation({
    mutationFn: (data: Omit<Maintenance, 'id' | 'createdAt' | 'updatedAt'> | Partial<Maintenance>) => {
      if (maintenance?.id) {
        return apiRequest("PATCH", `/api/maintenance/${maintenance.id}`, data);
      } else {
        return apiRequest("POST", "/api/maintenance", {
          ...data,
          buildingId
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/maintenance`] });
      toast({
        title: "Maintenance data saved successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error saving maintenance data",
        description: (error as Error).message,
        variant: "destructive",
      });
    }
  });
  
  // Handle Building Form Submit
  const handleBuildingSubmit = (data: Omit<Building, 'id' | 'createdAt' | 'updatedAt'>) => {
    updateBuildingMutation.mutate(data);
  };
  
  // Handle AHU Form Submit
  const handleAhuSubmit = (data: Omit<AirHandlingUnit, 'id' | 'createdAt' | 'updatedAt'>) => {
    createAhuMutation.mutate({
      ...data,
      buildingId
    });
  };

  // Handle Pump Form Submit
  const handlePumpSubmit = (data: Omit<Pump, 'id' | 'createdAt' | 'updatedAt'>) => {
    createPumpMutation.mutate({
      ...data,
      buildingId
    });
  };

  // Handle Cooling System Form Submit
  const handleCoolingSubmit = (data: Omit<CoolingSystem, 'id' | 'createdAt' | 'updatedAt'>) => {
    createCoolingSystemMutation.mutate({
      ...data,
      buildingId
    });
  };

  // Handle Heating System Form Submit
  const handleHeatingSubmit = (data: Omit<HeatingSystem, 'id' | 'createdAt' | 'updatedAt'>) => {
    createHeatingSystemMutation.mutate({
      ...data,
      buildingId
    });
  };

  // Handle Zone Control Form Submit
  const handleZoneControlSubmit = (data: Omit<ZoneControl, 'id' | 'createdAt' | 'updatedAt'>) => {
    createZoneControlMutation.mutate({
      ...data,
      buildingId
    });
  };
  
  // Handle Energy Usage Form Submit
  const handleEnergySubmit = (data: Omit<EnergyUsage, 'id' | 'createdAt' | 'updatedAt'>) => {
    upsertEnergyUsageMutation.mutate(data);
  };
  
  // Handle Maintenance Form Submit
  const handleMaintenanceSubmit = (data: Omit<Maintenance, 'id' | 'createdAt' | 'updatedAt'>) => {
    upsertMaintenanceMutation.mutate(data);
  };
  
  if (isBuildingLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center mb-6">
          <Skeleton className="h-10 w-10 rounded-full mr-4" />
          <Skeleton className="h-8 w-64" />
        </div>
        
        <Skeleton className="h-12 w-full mb-6" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }
  
  if (!building) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <p className="text-neutral-500 mb-4">Building not found.</p>
              <Button 
                onClick={() => setLocation("/")}
                variant="outline"
              >
                Return to Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }
  
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <Button 
            variant="ghost" 
            className="mr-4 text-primary-500 hover:text-primary-700"
            onClick={() => setLocation(`/buildings/${buildingId}`)}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h2 className="text-2xl font-bold text-neutral-900">Edit {building.name}</h2>
        </div>
        
        <Button 
          variant="destructive"
          onClick={handleDeleteBuilding}
          disabled={deleteBuildingMutation.isPending}
          className="flex items-center gap-2"
        >
          <Trash2 className="h-4 w-4" />
          {deleteBuildingMutation.isPending ? "Deleting..." : "Delete Building"}
        </Button>
      </div>
      
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 w-full mb-6">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="ahu">AHUs</TabsTrigger>
          <TabsTrigger value="pumps">Pumps</TabsTrigger>
          <TabsTrigger value="cooling">Cooling</TabsTrigger>
          <TabsTrigger value="heating">Heating</TabsTrigger>
          <TabsTrigger value="zones">Zones</TabsTrigger>
          <TabsTrigger value="energy">Energy</TabsTrigger>
          <TabsTrigger value="documents">Attachments</TabsTrigger>
        </TabsList>
        
        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle>General Building Information</CardTitle>
            </CardHeader>
            <CardContent>
              <BuildingForm 
                initialData={building}
                onSubmit={handleBuildingSubmit}
                isSubmitting={updateBuildingMutation.isPending}
              />
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="ahu">
          <Card>
            <CardHeader>
              <CardTitle>Air Handling Units</CardTitle>
            </CardHeader>
            <CardContent>
              {isAhusLoading ? (
                <Skeleton className="h-64 w-full" />
              ) : (
                <div className="space-y-8">
                  <div>
                    <h3 className="text-lg font-medium mb-4">Add New AHU</h3>
                    <AhuForm 
                      onSubmit={handleAhuSubmit}
                      isSubmitting={createAhuMutation.isPending}
                    />
                  </div>
                  
                  {(ahus && ahus.length > 0) && (
                    <div>
                      <h3 className="text-lg font-medium mb-4">Existing AHUs</h3>
                      <div className="space-y-4">
                        {ahus.map(ahu => (
                          <div key={ahu.id} className="p-4 border rounded-md flex justify-between items-center">
                            <div>
                              <h4 className="font-medium">{ahu.ahuId}</h4>
                              <p className="text-sm text-neutral-500">{ahu.areasServed}</p>
                            </div>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => window.open(`/buildings/${buildingId}`, '_blank')}
                            >
                              View & Edit
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="pumps">
          <Card>
            <CardHeader>
              <CardTitle>Pump Systems</CardTitle>
            </CardHeader>
            <CardContent>
              {isPumpsLoading ? (
                <Skeleton className="h-64 w-full" />
              ) : (
                <div className="space-y-8">
                  <div>
                    <h3 className="text-lg font-medium mb-4">Add New Pump</h3>
                    <PumpForm 
                      onSubmit={handlePumpSubmit}
                      isSubmitting={createPumpMutation.isPending}
                    />
                  </div>
                  
                  {(pumps && pumps.length > 0) && (
                    <div>
                      <h3 className="text-lg font-medium mb-4">Existing Pumps</h3>
                      <div className="space-y-4">
                        {pumps.map(pump => (
                          <div key={pump.id} className="p-4 border rounded-md">
                            <h4 className="font-medium">{pump.pumpId}</h4>
                            <p className="text-sm text-neutral-500">{pump.type} - {pump.horsepower} HP</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="cooling">
          <Card>
            <CardHeader>
              <CardTitle>Cooling Systems</CardTitle>
            </CardHeader>
            <CardContent>
              {isCoolingLoading ? (
                <Skeleton className="h-64 w-full" />
              ) : (
                <div className="space-y-8">
                  <div>
                    <h3 className="text-lg font-medium mb-4">Add New Cooling System</h3>
                    <CoolingForm 
                      onSubmit={handleCoolingSubmit}
                      isSubmitting={createCoolingSystemMutation.isPending}
                    />
                  </div>
                  
                  {(coolingSystems && coolingSystems.length > 0) && (
                    <div>
                      <h3 className="text-lg font-medium mb-4">Existing Cooling Systems</h3>
                      <div className="space-y-4">
                        {coolingSystems.map(system => (
                          <div key={system.id} className="p-4 border rounded-md">
                            <h4 className="font-medium">{system.equipmentId}</h4>
                            <p className="text-sm text-neutral-500">{system.type} - {system.capacity}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="heating">
          <Card>
            <CardHeader>
              <CardTitle>Heating Systems</CardTitle>
            </CardHeader>
            <CardContent>
              {isHeatingLoading ? (
                <Skeleton className="h-64 w-full" />
              ) : (
                <div className="space-y-8">
                  <div>
                    <h3 className="text-lg font-medium mb-4">Add New Heating System</h3>
                    <HeatingForm 
                      onSubmit={handleHeatingSubmit}
                      isSubmitting={createHeatingSystemMutation.isPending}
                    />
                  </div>
                  
                  {(heatingSystems && heatingSystems.length > 0) && (
                    <div>
                      <h3 className="text-lg font-medium mb-4">Existing Heating Systems</h3>
                      <div className="space-y-4">
                        {heatingSystems.map(system => (
                          <div key={system.id} className="p-4 border rounded-md">
                            <h4 className="font-medium">{system.equipmentId}</h4>
                            <p className="text-sm text-neutral-500">{system.fuelType} - {system.capacity}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="zones">
          <Card>
            <CardHeader>
              <CardTitle>Zone Controls</CardTitle>
            </CardHeader>
            <CardContent>
              {isZonesLoading ? (
                <Skeleton className="h-64 w-full" />
              ) : (
                <div className="space-y-8">
                  <div>
                    <h3 className="text-lg font-medium mb-4">Add New Zone Control</h3>
                    <ZoneControlForm 
                      onSubmit={handleZoneControlSubmit}
                      isSubmitting={createZoneControlMutation.isPending}
                    />
                  </div>
                  
                  {(zoneControls && zoneControls.length > 0) && (
                    <div>
                      <h3 className="text-lg font-medium mb-4">Existing Zone Controls</h3>
                      <div className="space-y-4">
                        {zoneControls.map(zone => (
                          <div key={zone.id} className="p-4 border rounded-md">
                            <h4 className="font-medium">{zone.vavId}</h4>
                            <p className="text-sm text-neutral-500">{zone.controlType} - {zone.maxCfm} CFM max</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="energy">
          <Card>
            <CardHeader>
              <CardTitle>Energy Usage & Maintenance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-8">
                <div>
                  <h3 className="text-lg font-medium mb-4">Energy Usage Data</h3>
                  {isEnergyLoading ? (
                    <Skeleton className="h-48 w-full" />
                  ) : (
                    <EnergyForm 
                      initialData={energyUsage}
                      onSubmit={handleEnergySubmit}
                      isSubmitting={upsertEnergyUsageMutation.isPending}
                    />
                  )}
                </div>
                
                <div>
                  <h3 className="text-lg font-medium mb-4">Maintenance Data</h3>
                  {isMaintenanceLoading ? (
                    <Skeleton className="h-48 w-full" />
                  ) : (
                    <MaintenanceForm 
                      initialData={maintenance}
                      onSubmit={handleMaintenanceSubmit}
                      isSubmitting={upsertMaintenanceMutation.isPending}
                    />
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="documents">
          <DocumentDetail buildingId={buildingId} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EditBuilding;

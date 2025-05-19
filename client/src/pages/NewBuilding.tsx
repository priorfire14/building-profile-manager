import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  ArrowLeft,
  Building,
  Thermometer,
  Droplet,
  Wind,
  Flame,
  Smartphone,
  Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import FormStepper, { Step } from "@/components/forms/FormStepper";
import BuildingForm from "@/components/forms/BuildingForm";
import AhuForm from "@/components/forms/AhuForm";
import PumpForm from "@/components/forms/PumpForm";
import CoolingForm from "@/components/forms/CoolingForm";
import HeatingForm from "@/components/forms/HeatingForm";
import ZoneControlForm from "@/components/forms/ZoneControlForm";
import EnergyForm from "@/components/forms/EnergyForm";
import { 
  Building as BuildingType, 
  AirHandlingUnit, 
  Pump, 
  CoolingSystem, 
  HeatingSystem, 
  ZoneControl,
  EnergyUsage
} from "@shared/schema";

const NewBuilding = () => {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [buildingId, setBuildingId] = useState<number | null>(null);
  
  // Create mutation for building
  const createBuildingMutation = useMutation({
    mutationFn: (newBuilding: Omit<BuildingType, 'id' | 'createdAt' | 'updatedAt'>) => {
      return apiRequest("POST", "/api/buildings", newBuilding);
    },
    onSuccess: async (response) => {
      const data = await response.json();
      setBuildingId(data.id);
      toast({
        title: "Building created successfully",
        description: "You can now add equipment details",
      });
      setCurrentStepIndex(1); // Move to the next step
    },
    onError: (error) => {
      toast({
        title: "Error creating building",
        description: (error as Error).message,
        variant: "destructive",
      });
    }
  });
  
  // Create mutation for AHU
  const createAhuMutation = useMutation({
    mutationFn: (newAhu: Omit<AirHandlingUnit, 'id' | 'createdAt' | 'updatedAt'>) => {
      return apiRequest("POST", "/api/ahus", newAhu);
    },
    onSuccess: () => {
      toast({
        title: "AHU added successfully",
      });
      setCurrentStepIndex(2); // Move to pumps step
    },
    onError: (error) => {
      toast({
        title: "Error adding AHU",
        description: (error as Error).message,
        variant: "destructive",
      });
    }
  });
  
  // Create mutation for Pump
  const createPumpMutation = useMutation({
    mutationFn: (newPump: Omit<Pump, 'id' | 'createdAt' | 'updatedAt'>) => {
      return apiRequest("POST", "/api/pumps", newPump);
    },
    onSuccess: () => {
      toast({
        title: "Pump added successfully",
      });
      setCurrentStepIndex(3); // Move to cooling step
    },
    onError: (error) => {
      toast({
        title: "Error adding Pump",
        description: (error as Error).message,
        variant: "destructive",
      });
    }
  });
  
  // Create mutation for Cooling System
  const createCoolingSystemMutation = useMutation({
    mutationFn: (newSystem: Omit<CoolingSystem, 'id' | 'createdAt' | 'updatedAt'>) => {
      return apiRequest("POST", "/api/cooling-systems", newSystem);
    },
    onSuccess: () => {
      toast({
        title: "Cooling system added successfully",
      });
      setCurrentStepIndex(4); // Move to heating step
    },
    onError: (error) => {
      toast({
        title: "Error adding cooling system",
        description: (error as Error).message,
        variant: "destructive",
      });
    }
  });
  
  // Create mutation for Heating System
  const createHeatingSystemMutation = useMutation({
    mutationFn: (newSystem: Omit<HeatingSystem, 'id' | 'createdAt' | 'updatedAt'>) => {
      return apiRequest("POST", "/api/heating-systems", newSystem);
    },
    onSuccess: () => {
      toast({
        title: "Heating system added successfully",
      });
      setCurrentStepIndex(5); // Move to zone controls step
    },
    onError: (error) => {
      toast({
        title: "Error adding heating system",
        description: (error as Error).message,
        variant: "destructive",
      });
    }
  });
  
  // Create mutation for Zone Control
  const createZoneControlMutation = useMutation({
    mutationFn: (newZone: Omit<ZoneControl, 'id' | 'createdAt' | 'updatedAt'>) => {
      return apiRequest("POST", "/api/zone-controls", newZone);
    },
    onSuccess: () => {
      toast({
        title: "Zone control added successfully",
      });
      setCurrentStepIndex(6); // Move to energy step
    },
    onError: (error) => {
      toast({
        title: "Error adding zone control",
        description: (error as Error).message,
        variant: "destructive",
      });
    }
  });
  
  // Create mutation for Energy Usage
  const createEnergyUsageMutation = useMutation({
    mutationFn: (newEnergy: Omit<EnergyUsage, 'id' | 'createdAt' | 'updatedAt'>) => {
      return apiRequest("POST", "/api/energy-usage", newEnergy);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/buildings'] });
      toast({
        title: "Energy usage data added successfully",
        description: "Building profile complete!",
      });
      
      // Update building status to complete
      if (buildingId) {
        apiRequest("PATCH", `/api/buildings/${buildingId}`, { 
          status: "complete"
        });
      }
      
      // Redirect to building detail page
      setLocation(buildingId ? `/buildings/${buildingId}` : "/");
    },
    onError: (error) => {
      toast({
        title: "Error adding energy usage data",
        description: (error as Error).message,
        variant: "destructive",
      });
    }
  });
  
  // Handle form submissions
  const handleBuildingSubmit = (data: Omit<BuildingType, 'id' | 'createdAt' | 'updatedAt'>) => {
    createBuildingMutation.mutate(data);
  };
  
  const handleAhuSubmit = (data: Omit<AirHandlingUnit, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (buildingId) {
      createAhuMutation.mutate({
        ...data,
        buildingId
      });
    }
  };
  
  const handlePumpSubmit = (data: Omit<Pump, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (buildingId) {
      createPumpMutation.mutate({
        ...data,
        buildingId
      });
    }
  };
  
  const handleCoolingSubmit = (data: Omit<CoolingSystem, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (buildingId) {
      createCoolingSystemMutation.mutate({
        ...data,
        buildingId
      });
    }
  };
  
  const handleHeatingSubmit = (data: Omit<HeatingSystem, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (buildingId) {
      createHeatingSystemMutation.mutate({
        ...data,
        buildingId
      });
    }
  };
  
  const handleZoneControlSubmit = (data: Omit<ZoneControl, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (buildingId) {
      createZoneControlMutation.mutate({
        ...data,
        buildingId
      });
    }
  };
  
  const handleEnergySubmit = (data: Omit<EnergyUsage, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (buildingId) {
      createEnergyUsageMutation.mutate({
        ...data,
        buildingId
      });
    }
  };
  
  const handleSkipStep = () => {
    // Skip current step and move to next
    setCurrentStepIndex(currentStepIndex + 1);
    
    // If we're on the last step, finalize the building
    if (currentStepIndex === 6) {
      // Update building status to complete
      if (buildingId) {
        apiRequest("PATCH", `/api/buildings/${buildingId}`, { 
          status: "complete"
        });
      }
      
      // Redirect to building detail page
      setLocation(buildingId ? `/buildings/${buildingId}` : "/");
    }
  };
  
  // Define the steps
  const steps: Step[] = [
    {
      id: "building-info",
      title: "Building Info",
      description: "General building details",
      component: (
        <div>
          <h2 className="text-xl font-semibold mb-6">General Building Information</h2>
          <BuildingForm 
            onSubmit={handleBuildingSubmit} 
            isSubmitting={createBuildingMutation.isPending} 
          />
        </div>
      )
    },
    {
      id: "air-handling",
      title: "Air Handling Units",
      description: "HVAC systems",
      component: (
        <div>
          <h2 className="text-xl font-semibold mb-6">Air Handling Unit Information</h2>
          {buildingId ? (
            <>
              <AhuForm 
                onSubmit={handleAhuSubmit} 
                isSubmitting={createAhuMutation.isPending} 
              />
              <div className="mt-4 text-center">
                <Button variant="link" onClick={handleSkipStep}>
                  Skip this step
                </Button>
              </div>
            </>
          ) : (
            <div className="p-6 text-center">
              <p className="text-neutral-500">Please complete the building information first.</p>
            </div>
          )}
        </div>
      )
    },
    {
      id: "pumps",
      title: "Pump Systems",
      description: "Water circulation",
      component: (
        <div>
          <h2 className="text-xl font-semibold mb-6">Pump System Information</h2>
          {buildingId ? (
            <>
              <PumpForm 
                onSubmit={handlePumpSubmit} 
                isSubmitting={createPumpMutation.isPending} 
              />
              <div className="mt-4 text-center">
                <Button variant="link" onClick={handleSkipStep}>
                  Skip this step
                </Button>
              </div>
            </>
          ) : (
            <div className="p-6 text-center">
              <p className="text-neutral-500">Please complete the building information first.</p>
            </div>
          )}
        </div>
      )
    },
    {
      id: "cooling",
      title: "Cooling Systems",
      description: "Chillers, cooling towers",
      component: (
        <div>
          <h2 className="text-xl font-semibold mb-6">Cooling System Information</h2>
          {buildingId ? (
            <>
              <CoolingForm 
                onSubmit={handleCoolingSubmit} 
                isSubmitting={createCoolingSystemMutation.isPending} 
              />
              <div className="mt-4 text-center">
                <Button variant="link" onClick={handleSkipStep}>
                  Skip this step
                </Button>
              </div>
            </>
          ) : (
            <div className="p-6 text-center">
              <p className="text-neutral-500">Please complete the building information first.</p>
            </div>
          )}
        </div>
      )
    },
    {
      id: "heating",
      title: "Heating Systems",
      description: "Boilers, steam systems",
      component: (
        <div>
          <h2 className="text-xl font-semibold mb-6">Heating System Information</h2>
          {buildingId ? (
            <>
              <HeatingForm 
                onSubmit={handleHeatingSubmit} 
                isSubmitting={createHeatingSystemMutation.isPending} 
              />
              <div className="mt-4 text-center">
                <Button variant="link" onClick={handleSkipStep}>
                  Skip this step
                </Button>
              </div>
            </>
          ) : (
            <div className="p-6 text-center">
              <p className="text-neutral-500">Please complete the building information first.</p>
            </div>
          )}
        </div>
      )
    },
    {
      id: "zone-controls",
      title: "Zone Controls",
      description: "Terminal units, VAVs",
      component: (
        <div>
          <h2 className="text-xl font-semibold mb-6">Zone Control Information</h2>
          {buildingId ? (
            <>
              <ZoneControlForm 
                onSubmit={handleZoneControlSubmit} 
                isSubmitting={createZoneControlMutation.isPending} 
              />
              <div className="mt-4 text-center">
                <Button variant="link" onClick={handleSkipStep}>
                  Skip this step
                </Button>
              </div>
            </>
          ) : (
            <div className="p-6 text-center">
              <p className="text-neutral-500">Please complete the building information first.</p>
            </div>
          )}
        </div>
      )
    },
    {
      id: "energy",
      title: "Energy Usage",
      description: "Monitoring, consumption",
      component: (
        <div>
          <h2 className="text-xl font-semibold mb-6">Energy Usage Information</h2>
          {buildingId ? (
            <>
              <EnergyForm 
                onSubmit={handleEnergySubmit} 
                isSubmitting={createEnergyUsageMutation.isPending} 
              />
              <div className="mt-4 text-center">
                <Button variant="link" onClick={handleSkipStep}>
                  Skip this step
                </Button>
              </div>
            </>
          ) : (
            <div className="p-6 text-center">
              <p className="text-neutral-500">Please complete the building information first.</p>
            </div>
          )}
        </div>
      )
    }
  ];
  
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center mb-8">
        <Button 
          variant="ghost" 
          className="mr-4 text-primary-500 hover:text-primary-700"
          onClick={() => setLocation("/")}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h2 className="text-2xl font-bold text-neutral-900">Add New Building Profile</h2>
      </div>
      
      <FormStepper 
        steps={steps} 
        onComplete={() => setLocation(buildingId ? `/buildings/${buildingId}` : "/")}
        currentStepIndex={currentStepIndex}
        setCurrentStepIndex={setCurrentStepIndex}
        isSubmitting={
          createBuildingMutation.isPending ||
          createAhuMutation.isPending ||
          createPumpMutation.isPending ||
          createCoolingSystemMutation.isPending ||
          createHeatingSystemMutation.isPending ||
          createZoneControlMutation.isPending ||
          createEnergyUsageMutation.isPending
        }
      />
    </div>
  );
};

export default NewBuilding;

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EnergyUsage } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import EnergyForm from "@/components/forms/EnergyForm";

interface EnergyUsageDetailProps {
  buildingId: number;
}

const EnergyUsageDetail = ({ buildingId }: EnergyUsageDetailProps) => {
  const [isFormDialogOpen, setIsFormDialogOpen] = useState(false);
  
  const queryClient = useQueryClient();
  
  const { data: energyUsage, isLoading } = useQuery<EnergyUsage>({
    queryKey: [`/api/buildings/${buildingId}/energy-usage`],
    enabled: buildingId > 0
  });
  
  const createEnergyUsageMutation = useMutation({
    mutationFn: (newEnergyUsage: Omit<EnergyUsage, 'id' | 'createdAt' | 'updatedAt'>) => {
      return apiRequest("POST", "/api/energy-usage", newEnergyUsage);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/energy-usage`] });
      setIsFormDialogOpen(false);
    }
  });
  
  const updateEnergyUsageMutation = useMutation({
    mutationFn: (updatedEnergyUsage: Partial<EnergyUsage>) => {
      return apiRequest("PATCH", `/api/energy-usage/${energyUsage?.id}`, updatedEnergyUsage);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/energy-usage`] });
      setIsFormDialogOpen(false);
    }
  });
  
  const handleSubmitEnergyUsage = async (formData: Omit<EnergyUsage, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      if (energyUsage) {
        // Update existing energy usage data
        await updateEnergyUsageMutation.mutateAsync({
          ...formData
        });
      } else {
        // Create new energy usage data
        await createEnergyUsageMutation.mutateAsync({
          ...formData,
          buildingId
        });
      }
    } catch (error) {
      console.error("Error saving energy usage:", error);
    }
  };
  
  if (isLoading) {
    return (
      <Card>
        <CardHeader className="border-b border-neutral-200 bg-neutral-50">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-24 mt-2" />
        </CardHeader>
        <CardContent className="p-6">
          <Skeleton className="h-48 w-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="border-b border-neutral-200 bg-neutral-50 flex flex-row justify-between items-center">
        <div>
          <CardTitle>Energy Usage & Monitoring</CardTitle>
          <CardDescription>Energy consumption data and monitoring points</CardDescription>
        </div>
        <Button 
          size="sm"
          className="bg-primary-500 hover:bg-primary-600"
          onClick={() => setIsFormDialogOpen(true)}
        >
          {energyUsage ? (
            <>
              <Edit className="h-4 w-4 mr-1" />
              Edit Energy Data
            </>
          ) : (
            <>
              <Plus className="h-4 w-4 mr-1" />
              Add Energy Data
            </>
          )}
        </Button>
      </CardHeader>
      <CardContent className="p-6">
        {energyUsage ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-neutral-50 rounded-lg p-4 border border-neutral-200">
              <h3 className="text-md font-medium text-neutral-900 mb-4">Energy Consumption</h3>
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium text-neutral-500">Metering Points</h4>
                  <p className="mt-1 text-neutral-900">{energyUsage.meteringPoints || 'Not specified'}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-neutral-500">Monthly kWh Usage</h4>
                  <p className="mt-1 text-neutral-900">{energyUsage.monthlyKwh || 'Not specified'}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-neutral-500">Monthly MMBtu Usage</h4>
                  <p className="mt-1 text-neutral-900">{energyUsage.monthlyMmbtu || 'Not specified'}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-neutral-500">Energy Baseline</h4>
                  <p className="mt-1 text-neutral-900">{energyUsage.energyBaseline || 'Not specified'}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-neutral-50 rounded-lg p-4 border border-neutral-200">
              <h3 className="text-md font-medium text-neutral-900 mb-4">Monitoring Data Points</h3>
              <div className="space-y-4">
                <div className="flex items-center">
                  <div className={`h-3 w-3 rounded-full mr-2 ${energyUsage.temperatureDataPoints ? 'bg-green-500' : 'bg-red-300'}`}></div>
                  <span className="text-neutral-900">Temperature Data Points</span>
                </div>
                <div className="flex items-center">
                  <div className={`h-3 w-3 rounded-full mr-2 ${energyUsage.humidityDataPoints ? 'bg-green-500' : 'bg-red-300'}`}></div>
                  <span className="text-neutral-900">Humidity Data Points</span>
                </div>
                <div className="flex items-center">
                  <div className={`h-3 w-3 rounded-full mr-2 ${energyUsage.pressureDataPoints ? 'bg-green-500' : 'bg-red-300'}`}></div>
                  <span className="text-neutral-900">Pressure Data Points</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-neutral-500 mb-4">No energy usage data has been added yet.</p>
            <Button 
              onClick={() => setIsFormDialogOpen(true)}
              className="bg-primary-500 hover:bg-primary-600"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Energy Usage Data
            </Button>
          </div>
        )}
      </CardContent>
      
      {/* Add/Edit Energy Usage Dialog */}
      <Dialog open={isFormDialogOpen} onOpenChange={setIsFormDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {energyUsage ? 'Edit Energy Usage Data' : 'Add Energy Usage Data'}
            </DialogTitle>
            <DialogDescription>
              {energyUsage 
                ? 'Update the energy consumption and monitoring data for this building.'
                : 'Enter energy consumption and monitoring data for this building.'}
            </DialogDescription>
          </DialogHeader>
          <EnergyForm 
            initialData={energyUsage} 
            onSubmit={handleSubmitEnergyUsage} 
            isSubmitting={createEnergyUsageMutation.isPending || updateEnergyUsageMutation.isPending} 
          />
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default EnergyUsageDetail;

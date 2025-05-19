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
import { Maintenance } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import MaintenanceForm from "@/components/forms/MaintenanceForm";

interface MaintenanceDetailProps {
  buildingId: number;
}

const MaintenanceDetail = ({ buildingId }: MaintenanceDetailProps) => {
  const [isFormDialogOpen, setIsFormDialogOpen] = useState(false);
  
  const queryClient = useQueryClient();
  
  const { data: maintenance, isLoading } = useQuery<Maintenance>({
    queryKey: [`/api/buildings/${buildingId}/maintenance`],
    enabled: buildingId > 0
  });
  
  const createMaintenanceMutation = useMutation({
    mutationFn: (newMaintenance: Omit<Maintenance, 'id' | 'createdAt' | 'updatedAt'>) => {
      return apiRequest("POST", "/api/maintenance", newMaintenance);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/maintenance`] });
      setIsFormDialogOpen(false);
    }
  });
  
  const updateMaintenanceMutation = useMutation({
    mutationFn: (updatedMaintenance: Partial<Maintenance>) => {
      return apiRequest("PATCH", `/api/maintenance/${maintenance?.id}`, updatedMaintenance);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/maintenance`] });
      setIsFormDialogOpen(false);
    }
  });
  
  const handleSubmitMaintenance = async (formData: Omit<Maintenance, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      if (maintenance) {
        // Update existing maintenance data
        await updateMaintenanceMutation.mutateAsync({
          ...formData
        });
      } else {
        // Create new maintenance data
        await createMaintenanceMutation.mutateAsync({
          ...formData,
          buildingId
        });
      }
    } catch (error) {
      console.error("Error saving maintenance data:", error);
    }
  };
  
  // Function to safely display JSON data
  const displayJsonData = (jsonData: any) => {
    if (!jsonData) return 'None';
    
    try {
      if (typeof jsonData === 'string') {
        return JSON.parse(jsonData);
      }
      return jsonData;
    } catch (error) {
      return 'Invalid data format';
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
          <CardTitle>Maintenance & Operational Data</CardTitle>
          <CardDescription>Maintenance schedules, logs, and operational information</CardDescription>
        </div>
        <Button 
          size="sm"
          className="bg-primary-500 hover:bg-primary-600"
          onClick={() => setIsFormDialogOpen(true)}
        >
          {maintenance ? (
            <>
              <Edit className="h-4 w-4 mr-1" />
              Edit Maintenance Data
            </>
          ) : (
            <>
              <Plus className="h-4 w-4 mr-1" />
              Add Maintenance Data
            </>
          )}
        </Button>
      </CardHeader>
      <CardContent className="p-6">
        {maintenance ? (
          <div className="space-y-6">
            <div className="bg-neutral-50 rounded-lg p-4 border border-neutral-200">
              <h3 className="text-md font-medium text-neutral-900 mb-4">Known Issues & Retrofits</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-medium text-neutral-500">Known Issues</h4>
                  <p className="mt-1 text-neutral-900 whitespace-pre-line">
                    {maintenance.knownIssues || 'None documented'}
                  </p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-neutral-500">Retrofits</h4>
                  <p className="mt-1 text-neutral-900 whitespace-pre-line">
                    {maintenance.retrofits || 'None documented'}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-neutral-50 rounded-lg p-4 border border-neutral-200">
              <h3 className="text-md font-medium text-neutral-900 mb-4">Maintenance Schedule</h3>
              <pre className="text-sm overflow-auto p-2 bg-neutral-100 rounded">
                {JSON.stringify(displayJsonData(maintenance.maintenanceSchedule), null, 2)}
              </pre>
            </div>
            
            <div className="bg-neutral-50 rounded-lg p-4 border border-neutral-200">
              <h3 className="text-md font-medium text-neutral-900 mb-4">Maintenance Logs</h3>
              <pre className="text-sm overflow-auto p-2 bg-neutral-100 rounded">
                {JSON.stringify(displayJsonData(maintenance.logs), null, 2)}
              </pre>
            </div>
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-neutral-500 mb-4">No maintenance data has been added yet.</p>
            <Button 
              onClick={() => setIsFormDialogOpen(true)}
              className="bg-primary-500 hover:bg-primary-600"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Maintenance Data
            </Button>
          </div>
        )}
      </CardContent>
      
      {/* Add/Edit Maintenance Dialog */}
      <Dialog open={isFormDialogOpen} onOpenChange={setIsFormDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {maintenance ? 'Edit Maintenance Data' : 'Add Maintenance Data'}
            </DialogTitle>
            <DialogDescription>
              {maintenance 
                ? 'Update the maintenance and operational data for this building.'
                : 'Enter maintenance schedules, logs, and operational data for this building.'}
            </DialogDescription>
          </DialogHeader>
          <MaintenanceForm 
            initialData={maintenance} 
            onSubmit={handleSubmitMaintenance} 
            isSubmitting={createMaintenanceMutation.isPending || updateMaintenanceMutation.isPending} 
          />
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default MaintenanceDetail;

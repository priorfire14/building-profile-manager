import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Eye, Edit, Trash2 } from "lucide-react";
import { EquipmentMoveDropdown } from './EquipmentMoveDropdown';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Pump } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import PumpForm from "@/components/forms/PumpForm";

interface PumpDetailProps {
  buildingId: number;
}

const PumpDetail = ({ buildingId }: PumpDetailProps) => {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedPump, setSelectedPump] = useState<Pump | null>(null);
  const [editingPump, setEditingPump] = useState<Pump | null>(null);
  
  const queryClient = useQueryClient();
  
  const { data: pumps, isLoading } = useQuery<Pump[]>({
    queryKey: [`/api/buildings/${buildingId}/pumps`],
    enabled: buildingId > 0
  });
  
  const createPumpMutation = useMutation({
    mutationFn: (newPump: Omit<Pump, 'id' | 'createdAt' | 'updatedAt'>) => {
      return apiRequest("POST", "/api/pumps", newPump);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/pumps`] });
      setIsAddDialogOpen(false);
    }
  });

  const deletePumpMutation = useMutation({
    mutationFn: (pumpId: number) => {
      return apiRequest("DELETE", `/api/pumps/${pumpId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/pumps`] });
    }
  });

  const updatePumpMutation = useMutation({
    mutationFn: ({ id, data }: { id: number, data: Partial<Pump> }) => {
      return apiRequest("PATCH", `/api/pumps/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/pumps`] });
      setEditingPump(null);
    }
  });
  
  const handleAddPump = async (formData: Omit<Pump, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      await createPumpMutation.mutateAsync({
        ...formData,
        buildingId
      });
    } catch (error) {
      console.error("Error adding pump:", error);
    }
  };

  const handleEditPump = async (formData: Omit<Pump, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (!editingPump) return;
    try {
      await updatePumpMutation.mutateAsync({
        id: editingPump.id,
        data: formData
      });
    } catch (error) {
      console.error("Error updating pump:", error);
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
          <Skeleton className="h-32 w-full mb-4" />
          <Skeleton className="h-32 w-full mb-4" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="border-b border-neutral-200 bg-neutral-50 flex flex-row justify-between items-center">
        <div>
          <CardTitle>Pump Systems</CardTitle>
          <CardDescription>{pumps?.length || 0} pumps documented</CardDescription>
        </div>
        <Button 
          size="sm"
          className="bg-primary-500 hover:bg-primary-600"
          onClick={() => setIsAddDialogOpen(true)}
        >
          <Plus className="h-4 w-4 mr-1" />
          Add Pump
        </Button>
      </CardHeader>
      <CardContent className="p-6">
        {pumps && pumps.length > 0 ? (
          <div className="space-y-6">
            {pumps.map((pump) => (
              <div key={pump.id} className="bg-neutral-50 rounded-lg p-4 border border-neutral-200">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                  <div>
                    <h4 className="text-lg font-medium text-neutral-900">{pump.pumpId}</h4>
                    <p className="text-sm text-neutral-500">{pump.type || 'Unspecified Type'}</p>
                  </div>
                  <div className="mt-2 md:mt-0 flex items-center">
                    <Badge className="mr-2 bg-blue-100 text-blue-800">
                      {pump.controlType || 'Unknown Control'}
                    </Badge>
                    <div className="flex gap-2">
                      <Button 
                        variant="ghost"
                        size="icon"
                        className="text-primary-500 hover:text-primary-700"
                        onClick={() => setSelectedPump(pump)}
                      >
                        <Eye className="h-5 w-5" />
                      </Button>
                      <Button 
                        variant="ghost"
                        size="icon"
                        className="text-primary-500 hover:text-primary-700"
                        onClick={() => setEditingPump(pump)}
                      >
                        <Edit className="h-5 w-5" />
                      </Button>
                      <EquipmentMoveDropdown
                        equipmentId={pump.id}
                        equipmentName={pump.pumpId}
                        currentType="pump"
                        buildingId={buildingId}
                      />
                      <Button 
                        variant="ghost"
                        size="icon"
                        className="text-red-500 hover:text-red-700"
                        onClick={() => {
                          if (confirm(`Are you sure you want to delete ${pump.pumpId}?`)) {
                            deletePumpMutation.mutate(pump.id);
                          }
                        }}
                        disabled={deletePumpMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <h5 className="text-xs font-medium text-neutral-500">Manufacturer & Model</h5>
                    <p className="mt-1 text-sm font-medium text-neutral-900">
                      {(pump.manufacturer && pump.model) ? 
                        `${pump.manufacturer} ${pump.model}` : 
                        'Not specified'}
                    </p>
                  </div>
                  <div>
                    <h5 className="text-xs font-medium text-neutral-500">Horsepower</h5>
                    <p className="mt-1 text-sm font-medium text-neutral-900">{pump.horsepower || 'N/A'}</p>
                  </div>
                  <div>
                    <h5 className="text-xs font-medium text-neutral-500">Flow Rate (GPM)</h5>
                    <p className="mt-1 text-sm font-medium text-neutral-900">{pump.flowRate || 'N/A'}</p>
                  </div>
                  <div>
                    <h5 className="text-xs font-medium text-neutral-500">Control Type</h5>
                    <p className="mt-1 text-sm font-medium text-neutral-900">{pump.controlType || 'N/A'}</p>
                  </div>
                  <div>
                    <h5 className="text-xs font-medium text-neutral-500">Operating Hours</h5>
                    <p className="mt-1 text-sm font-medium text-neutral-900">{pump.operatingHours || 'N/A'}</p>
                  </div>
                </div>

                {pump.image && (
                  <div className="mt-4 flex">
                    <img className="h-20 w-20 object-cover rounded" src={pump.image} alt={`${pump.pumpId} Image`} />
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-neutral-500 mb-4">No pump systems have been added yet.</p>
            <Button 
              onClick={() => setIsAddDialogOpen(true)}
              className="bg-primary-500 hover:bg-primary-600"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add First Pump
            </Button>
          </div>
        )}
      </CardContent>
      
      {/* Add Pump Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Pump</DialogTitle>
            <DialogDescription>
              Enter the details of the pump system to add it to this building profile.
            </DialogDescription>
          </DialogHeader>
          <PumpForm onSubmit={handleAddPump} isSubmitting={createPumpMutation.isPending} />
        </DialogContent>
      </Dialog>
      
      {/* View Pump Details Dialog */}
      <Dialog open={!!selectedPump} onOpenChange={() => setSelectedPump(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedPump?.pumpId} Details</DialogTitle>
            <DialogDescription>
              Complete information for this pump system.
            </DialogDescription>
          </DialogHeader>
          {selectedPump && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Pump ID</h3>
                <p className="text-neutral-900">{selectedPump.pumpId}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Type</h3>
                <p className="text-neutral-900">{selectedPump.type || 'N/A'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Manufacturer</h3>
                <p className="text-neutral-900">{selectedPump.manufacturer || 'N/A'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Model</h3>
                <p className="text-neutral-900">{selectedPump.model || 'N/A'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Horsepower</h3>
                <p className="text-neutral-900">{selectedPump.horsepower || 'N/A'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Flow Rate (GPM)</h3>
                <p className="text-neutral-900">{selectedPump.flowRate || 'N/A'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Control Type</h3>
                <p className="text-neutral-900">{selectedPump.controlType || 'N/A'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Operating Hours</h3>
                <p className="text-neutral-900">{selectedPump.operatingHours || 'N/A'}</p>
              </div>
              
              {selectedPump.image && (
                <div className="col-span-2 mt-4">
                  <h3 className="text-sm font-medium text-neutral-500 mb-2">Pump Image</h3>
                  <img className="max-h-64 rounded" src={selectedPump.image} alt={`${selectedPump.pumpId} Image`} />
                </div>
              )}
            </div>
          )}
          <div className="flex justify-end mt-4">
            <Button variant="outline" onClick={() => setSelectedPump(null)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Pump Dialog */}
      <Dialog open={!!editingPump} onOpenChange={() => setEditingPump(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Pump: {editingPump?.pumpId}</DialogTitle>
            <DialogDescription>
              Update the pump system information.
            </DialogDescription>
          </DialogHeader>
          {editingPump && (
            <PumpForm 
              initialData={editingPump}
              onSubmit={handleEditPump}
              isSubmitting={updatePumpMutation.isPending}
            />
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default PumpDetail;

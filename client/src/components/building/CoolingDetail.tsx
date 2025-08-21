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
import { CoolingSystem } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import CoolingForm from "@/components/forms/CoolingForm";

interface CoolingDetailProps {
  buildingId: number;
}

const CoolingDetail = ({ buildingId }: CoolingDetailProps) => {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedSystem, setSelectedSystem] = useState<CoolingSystem | null>(null);
  const [editingSystem, setEditingSystem] = useState<CoolingSystem | null>(null);
  
  const queryClient = useQueryClient();
  
  const { data: coolingSystems, isLoading } = useQuery<CoolingSystem[]>({
    queryKey: [`/api/buildings/${buildingId}/cooling-systems`],
    enabled: buildingId > 0
  });
  
  const createCoolingSystemMutation = useMutation({
    mutationFn: (newSystem: Omit<CoolingSystem, 'id' | 'createdAt' | 'updatedAt'>) => {
      return apiRequest("POST", "/api/cooling-systems", newSystem);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/cooling-systems`] });
      setIsAddDialogOpen(false);
    }
  });

  const deleteCoolingSystemMutation = useMutation({
    mutationFn: (systemId: number) => {
      return apiRequest("DELETE", `/api/cooling-systems/${systemId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/cooling-systems`] });
    }
  });

  const updateCoolingSystemMutation = useMutation({
    mutationFn: ({ id, data }: { id: number, data: Partial<CoolingSystem> }) => {
      return apiRequest("PATCH", `/api/cooling-systems/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/cooling-systems`] });
      setEditingSystem(null);
    }
  });
  
  const handleAddCoolingSystem = async (formData: Omit<CoolingSystem, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      await createCoolingSystemMutation.mutateAsync({
        ...formData,
        buildingId
      });
    } catch (error) {
      console.error("Error adding cooling system:", error);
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
          <CardTitle>Cooling Systems</CardTitle>
          <CardDescription>{coolingSystems?.length || 0} systems documented</CardDescription>
        </div>
        <Button 
          size="sm"
          className="bg-primary-500 hover:bg-primary-600"
          onClick={() => setIsAddDialogOpen(true)}
        >
          <Plus className="h-4 w-4 mr-1" />
          Add Cooling System
        </Button>
      </CardHeader>
      <CardContent className="p-6">
        {coolingSystems && coolingSystems.length > 0 ? (
          <div className="space-y-6">
            {coolingSystems.map((system) => (
              <div key={system.id} className="bg-neutral-50 rounded-lg p-4 border border-neutral-200">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                  <div>
                    <h4 className="text-lg font-medium text-neutral-900">{system.equipmentId}</h4>
                    <p className="text-sm text-neutral-500">{system.type || 'Unspecified Type'}</p>
                  </div>
                  <div className="mt-2 md:mt-0 flex items-center">
                    <Badge className="mr-2 bg-cyan-100 text-cyan-800">
                      {system.capacity ? `${system.capacity} Capacity` : 'Unknown Capacity'}
                    </Badge>
                    <div className="flex gap-2">
                      <Button 
                        variant="ghost"
                        size="icon"
                        className="text-primary-500 hover:text-primary-700"
                        onClick={() => setSelectedSystem(system)}
                      >
                        <Eye className="h-5 w-5" />
                      </Button>
                      <EquipmentMoveDropdown
                        equipmentId={system.id}
                        equipmentName={system.equipmentId}
                        currentType="cooling"
                        buildingId={buildingId}
                      />
                      <Button 
                        variant="ghost"
                        size="icon"
                        className="text-red-500 hover:text-red-700"
                        onClick={() => {
                          if (confirm(`Are you sure you want to delete ${system.equipmentId}?`)) {
                            deleteCoolingSystemMutation.mutate(system.id);
                          }
                        }}
                        disabled={deleteCoolingSystemMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <h5 className="text-xs font-medium text-neutral-500">Capacity</h5>
                    <p className="mt-1 text-sm font-medium text-neutral-900">{system.capacity || 'N/A'}</p>
                  </div>
                  <div>
                    <h5 className="text-xs font-medium text-neutral-500">Type</h5>
                    <p className="mt-1 text-sm font-medium text-neutral-900">{system.type || 'N/A'}</p>
                  </div>
                  <div>
                    <h5 className="text-xs font-medium text-neutral-500">Efficiency Rating</h5>
                    <p className="mt-1 text-sm font-medium text-neutral-900">{system.efficiencyRating || 'N/A'}</p>
                  </div>
                  <div>
                    <h5 className="text-xs font-medium text-neutral-500">Operating Hours</h5>
                    <p className="mt-1 text-sm font-medium text-neutral-900">{system.operatingHours || 'N/A'}</p>
                  </div>
                  <div>
                    <h5 className="text-xs font-medium text-neutral-500">Fan Control</h5>
                    <p className="mt-1 text-sm font-medium text-neutral-900">{system.fanControl || 'N/A'}</p>
                  </div>
                </div>

                {system.image && (
                  <div className="mt-4 flex">
                    <img className="h-20 w-20 object-cover rounded" src={system.image} alt={`${system.equipmentId} Image`} />
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-neutral-500 mb-4">No cooling systems have been added yet.</p>
            <Button 
              onClick={() => setIsAddDialogOpen(true)}
              className="bg-primary-500 hover:bg-primary-600"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add First Cooling System
            </Button>
          </div>
        )}
      </CardContent>
      
      {/* Add Cooling System Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Cooling System</DialogTitle>
            <DialogDescription>
              Enter the details of the cooling system to add it to this building profile.
            </DialogDescription>
          </DialogHeader>
          <CoolingForm onSubmit={handleAddCoolingSystem} isSubmitting={createCoolingSystemMutation.isPending} />
        </DialogContent>
      </Dialog>
      
      {/* View Cooling System Details Dialog */}
      <Dialog open={!!selectedSystem} onOpenChange={() => setSelectedSystem(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedSystem?.equipmentId} Details</DialogTitle>
            <DialogDescription>
              Complete information for this cooling system.
            </DialogDescription>
          </DialogHeader>
          {selectedSystem && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Equipment ID</h3>
                <p className="text-neutral-900">{selectedSystem.equipmentId}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Capacity</h3>
                <p className="text-neutral-900">{selectedSystem.capacity || 'N/A'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Type</h3>
                <p className="text-neutral-900">{selectedSystem.type || 'N/A'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Efficiency Rating</h3>
                <p className="text-neutral-900">{selectedSystem.efficiencyRating || 'N/A'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Operating Hours</h3>
                <p className="text-neutral-900">{selectedSystem.operatingHours || 'N/A'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Fan Control</h3>
                <p className="text-neutral-900">{selectedSystem.fanControl || 'N/A'}</p>
              </div>
              
              {selectedSystem.image && (
                <div className="col-span-2 mt-4">
                  <h3 className="text-sm font-medium text-neutral-500 mb-2">System Image</h3>
                  <img className="max-h-64 rounded" src={selectedSystem.image} alt={`${selectedSystem.equipmentId} Image`} />
                </div>
              )}
            </div>
          )}
          <div className="flex justify-end mt-4">
            <Button variant="outline" onClick={() => setSelectedSystem(null)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default CoolingDetail;

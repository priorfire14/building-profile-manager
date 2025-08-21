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
import { ZoneControl } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import ZoneControlForm from "@/components/forms/ZoneControlForm";

interface ZoneControlDetailProps {
  buildingId: number;
}

const ZoneControlDetail = ({ buildingId }: ZoneControlDetailProps) => {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedZone, setSelectedZone] = useState<ZoneControl | null>(null);
  const [editingZone, setEditingZone] = useState<ZoneControl | null>(null);
  
  const queryClient = useQueryClient();
  
  const { data: zones, isLoading } = useQuery<ZoneControl[]>({
    queryKey: [`/api/buildings/${buildingId}/zone-controls`],
    enabled: buildingId > 0
  });
  
  const createZoneControlMutation = useMutation({
    mutationFn: (newZone: Omit<ZoneControl, 'id' | 'createdAt' | 'updatedAt'>) => {
      return apiRequest("POST", "/api/zone-controls", newZone);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/zone-controls`] });
      setIsAddDialogOpen(false);
    }
  });

  const deleteZoneControlMutation = useMutation({
    mutationFn: (zoneId: number) => {
      return apiRequest("DELETE", `/api/zone-controls/${zoneId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/zone-controls`] });
    }
  });

  const updateZoneControlMutation = useMutation({
    mutationFn: ({ id, data }: { id: number, data: Partial<ZoneControl> }) => {
      return apiRequest("PATCH", `/api/zone-controls/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/zone-controls`] });
      setEditingZone(null);
    }
  });
  
  const handleAddZoneControl = async (formData: Omit<ZoneControl, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      await createZoneControlMutation.mutateAsync({
        ...formData,
        buildingId
      });
    } catch (error) {
      console.error("Error adding zone control:", error);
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
          <CardTitle>Zone-Level Controls</CardTitle>
          <CardDescription>{zones?.length || 0} controls documented</CardDescription>
        </div>
        <Button 
          size="sm"
          className="bg-primary-500 hover:bg-primary-600"
          onClick={() => setIsAddDialogOpen(true)}
        >
          <Plus className="h-4 w-4 mr-1" />
          Add Zone Control
        </Button>
      </CardHeader>
      <CardContent className="p-6">
        {zones && zones.length > 0 ? (
          <div className="space-y-6">
            {zones.map((zone) => (
              <div key={zone.id} className="bg-neutral-50 rounded-lg p-4 border border-neutral-200">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                  <div>
                    <h4 className="text-lg font-medium text-neutral-900">{zone.vavId}</h4>
                    <p className="text-sm text-neutral-500">{zone.controlType || 'Unspecified Control Type'}</p>
                  </div>
                  <div className="mt-2 md:mt-0 flex items-center">
                    <Badge className="mr-2 bg-purple-100 text-purple-800">
                      {zone.reheatCoil ? 'With Reheat' : 'No Reheat'}
                    </Badge>
                    <div className="flex gap-2">
                      <Button 
                        variant="ghost"
                        size="icon"
                        className="text-primary-500 hover:text-primary-700"
                        onClick={() => setSelectedZone(zone)}
                      >
                        <Eye className="h-5 w-5" />
                      </Button>
                      <EquipmentMoveDropdown
                        equipmentId={zone.id}
                        equipmentName={zone.vavId}
                        currentType="zone"
                        buildingId={buildingId}
                      />
                      <Button 
                        variant="ghost"
                        size="icon"
                        className="text-red-500 hover:text-red-700"
                        onClick={() => {
                          if (confirm(`Are you sure you want to delete ${zone.vavId}?`)) {
                            deleteZoneControlMutation.mutate(zone.id);
                          }
                        }}
                        disabled={deleteZoneControlMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <h5 className="text-xs font-medium text-neutral-500">Max CFM</h5>
                    <p className="mt-1 text-sm font-medium text-neutral-900">{zone.maxCfm || 'N/A'}</p>
                  </div>
                  <div>
                    <h5 className="text-xs font-medium text-neutral-500">Min CFM</h5>
                    <p className="mt-1 text-sm font-medium text-neutral-900">{zone.minCfm || 'N/A'}</p>
                  </div>
                  <div>
                    <h5 className="text-xs font-medium text-neutral-500">Reheat Coil</h5>
                    <p className="mt-1 text-sm font-medium text-neutral-900">{zone.reheatCoil ? 'Yes' : 'No'}</p>
                  </div>
                  <div>
                    <h5 className="text-xs font-medium text-neutral-500">Coil Type</h5>
                    <p className="mt-1 text-sm font-medium text-neutral-900">{zone.coilType || 'N/A'}</p>
                  </div>
                  <div>
                    <h5 className="text-xs font-medium text-neutral-500">Control Type</h5>
                    <p className="mt-1 text-sm font-medium text-neutral-900">{zone.controlType || 'N/A'}</p>
                  </div>
                  <div>
                    <h5 className="text-xs font-medium text-neutral-500">Occupancy Sensor</h5>
                    <p className="mt-1 text-sm font-medium text-neutral-900">{zone.occupancySensor ? 'Yes' : 'No'}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-neutral-500 mb-4">No zone controls have been added yet.</p>
            <Button 
              onClick={() => setIsAddDialogOpen(true)}
              className="bg-primary-500 hover:bg-primary-600"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add First Zone Control
            </Button>
          </div>
        )}
      </CardContent>
      
      {/* Add Zone Control Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Zone Control</DialogTitle>
            <DialogDescription>
              Enter the details of the zone control (VAV) to add it to this building profile.
            </DialogDescription>
          </DialogHeader>
          <ZoneControlForm onSubmit={handleAddZoneControl} isSubmitting={createZoneControlMutation.isPending} />
        </DialogContent>
      </Dialog>
      
      {/* View Zone Control Details Dialog */}
      <Dialog open={!!selectedZone} onOpenChange={() => setSelectedZone(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedZone?.vavId} Details</DialogTitle>
            <DialogDescription>
              Complete information for this zone control.
            </DialogDescription>
          </DialogHeader>
          {selectedZone && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div>
                <h3 className="text-sm font-medium text-neutral-500">VAV ID</h3>
                <p className="text-neutral-900">{selectedZone.vavId}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Max CFM</h3>
                <p className="text-neutral-900">{selectedZone.maxCfm || 'N/A'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Min CFM</h3>
                <p className="text-neutral-900">{selectedZone.minCfm || 'N/A'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Reheat Coil</h3>
                <p className="text-neutral-900">{selectedZone.reheatCoil ? 'Yes' : 'No'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Coil Type</h3>
                <p className="text-neutral-900">{selectedZone.coilType || 'N/A'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Control Type</h3>
                <p className="text-neutral-900">{selectedZone.controlType || 'N/A'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Occupancy Sensor</h3>
                <p className="text-neutral-900">{selectedZone.occupancySensor ? 'Yes' : 'No'}</p>
              </div>
            </div>
          )}
          <div className="flex justify-end mt-4">
            <Button variant="outline" onClick={() => setSelectedZone(null)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default ZoneControlDetail;

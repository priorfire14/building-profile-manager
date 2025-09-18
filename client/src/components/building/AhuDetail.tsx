import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Eye, Edit, Trash2, Brain, Calendar, CheckCircle, AlertCircle, XCircle, Clock } from "lucide-react";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import { AirHandlingUnit, BmsAnalysis } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import AhuForm from "@/components/forms/AhuForm";

interface AhuDetailProps {
  buildingId: number;
}

interface RelatedBmsAnalysesProps {
  equipmentId: number;
  equipmentType: string;
}

const RelatedBmsAnalyses = ({ equipmentId, equipmentType }: RelatedBmsAnalysesProps) => {
  const { data: bmsAnalyses, isLoading: isLoadingBms } = useQuery<BmsAnalysis[]>({
    queryKey: [`/api/equipment/${equipmentType}/${equipmentId}/bms-analyses`],
    enabled: equipmentId > 0
  });

  const getStatusIcon = (status: string | null) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'rejected':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'pending':
      default:
        return <Clock className="h-4 w-4 text-yellow-500" />;
    }
  };

  const getConfidenceBadge = (confidence: number | null) => {
    if (!confidence) return <Badge variant="secondary">N/A</Badge>;
    
    if (confidence >= 80) {
      return <Badge className="bg-green-100 text-green-800">High ({confidence}%)</Badge>;
    } else if (confidence >= 60) {
      return <Badge className="bg-yellow-100 text-yellow-800">Medium ({confidence}%)</Badge>;
    } else {
      return <Badge className="bg-red-100 text-red-800">Low ({confidence}%)</Badge>;
    }
  };

  if (isLoadingBms) {
    return (
      <div className="mt-4 border-t border-neutral-200 pt-4">
        <div className="flex items-center gap-2 mb-3">
          <Brain className="h-5 w-5 text-blue-500" />
          <h6 className="text-sm font-medium text-neutral-900">Related BMS Analyses</h6>
        </div>
        <div className="space-y-2">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      </div>
    );
  }

  if (!bmsAnalyses || bmsAnalyses.length === 0) {
    return (
      <div className="mt-4 border-t border-neutral-200 pt-4">
        <div className="flex items-center gap-2 mb-3">
          <Brain className="h-5 w-5 text-blue-500" />
          <h6 className="text-sm font-medium text-neutral-900">Related BMS Analyses</h6>
        </div>
        <p className="text-sm text-neutral-500">No BMS analyses have been assigned to this equipment yet.</p>
      </div>
    );
  }

  return (
    <div className="mt-4 border-t border-neutral-200 pt-4">
      <div className="flex items-center gap-2 mb-3">
        <Brain className="h-5 w-5 text-blue-500" />
        <h6 className="text-sm font-medium text-neutral-900">Related BMS Analyses</h6>
        <Badge variant="secondary">{bmsAnalyses.length}</Badge>
      </div>
      
      <div className="space-y-3">
        {bmsAnalyses.map((analysis) => (
          <div key={analysis.id} className="bg-white rounded-md border border-neutral-200 p-3 hover:shadow-sm transition-shadow">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  {getStatusIcon(analysis.reviewStatus)}
                  <span className="text-xs font-medium text-neutral-600">
                    {analysis.reviewStatus ? 
                      analysis.reviewStatus.charAt(0).toUpperCase() + analysis.reviewStatus.slice(1) : 
                      'Pending'}
                  </span>
                  <Calendar className="h-3 w-3 text-neutral-400 ml-2" />
                  <span className="text-xs text-neutral-500">
                    {analysis.createdAt ? new Date(analysis.createdAt).toLocaleDateString() : 'Unknown'}
                  </span>
                </div>
                
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-medium text-neutral-500">Confidence:</span>
                  {getConfidenceBadge(analysis.confidence)}
                </div>
                
                {analysis.analysisText && (
                  <p className="text-xs text-neutral-600 line-clamp-2">
                    {analysis.analysisText.substring(0, 150)}
                    {analysis.analysisText.length > 150 ? '...' : ''}
                  </p>
                )}
              </div>
              
              <Button
                variant="ghost"
                size="sm"
                className="text-blue-600 hover:text-blue-800 ml-2"
                data-testid={`view-analysis-${analysis.id}`}
                onClick={() => {
                  // You could add a modal or navigate to a detailed analysis view
                  console.log('View analysis details:', analysis);
                }}
              >
                <Eye className="h-4 w-4 mr-1" />
                View
              </Button>
            </div>
            
            {analysis.detectedIssues && Array.isArray(analysis.detectedIssues) && (analysis.detectedIssues as any[]).length > 0 && (
              <div className="mt-2 pt-2 border-t border-neutral-100">
                <div className="flex items-center gap-1 mb-1">
                  <AlertCircle className="h-3 w-3 text-orange-500" />
                  <span className="text-xs font-medium text-neutral-600">Issues Detected:</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {(analysis.detectedIssues as any[]).slice(0, 3).map((issue: any, index: number) => (
                    <Badge key={index} variant="secondary" className="text-xs bg-orange-50 text-orange-700">
                      {typeof issue === 'string' ? issue : (issue?.type || issue?.description || 'Issue')}
                    </Badge>
                  ))}
                  {(analysis.detectedIssues as any[]).length > 3 && (
                    <Badge variant="secondary" className="text-xs">
                      +{(analysis.detectedIssues as any[]).length - 3} more
                    </Badge>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

const AhuDetail = ({ buildingId }: AhuDetailProps) => {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedAhu, setSelectedAhu] = useState<AirHandlingUnit | null>(null);
  const [editingAhu, setEditingAhu] = useState<AirHandlingUnit | null>(null);
  
  const queryClient = useQueryClient();
  
  const { data: ahus, isLoading } = useQuery<AirHandlingUnit[]>({
    queryKey: [`/api/buildings/${buildingId}/ahus`],
    enabled: buildingId > 0
  });
  
  const createAhuMutation = useMutation({
    mutationFn: (newAhu: Omit<AirHandlingUnit, 'id' | 'createdAt' | 'updatedAt'>) => {
      return apiRequest("POST", "/api/ahus", newAhu);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/ahus`] });
      setIsAddDialogOpen(false);
    }
  });

  const deleteAhuMutation = useMutation({
    mutationFn: (ahuId: number) => {
      return apiRequest("DELETE", `/api/ahus/${ahuId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/ahus`] });
    }
  });

  const updateAhuMutation = useMutation({
    mutationFn: ({ id, data }: { id: number, data: Partial<AirHandlingUnit> }) => {
      return apiRequest("PATCH", `/api/ahus/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/ahus`] });
      setEditingAhu(null);
    }
  });
  
  const handleAddAhu = async (formData: any) => {
    try {
      // Clean up undefined values - convert them to null to match schema expectations
      const cleanedData = Object.keys(formData).reduce((acc, key) => {
        acc[key] = formData[key] === undefined ? null : (formData[key] === "" ? null : formData[key]);
        return acc;
      }, {} as any);

      await createAhuMutation.mutateAsync({
        ...cleanedData,
        buildingId
      });
    } catch (error) {
      console.error("Error adding AHU:", error);
    }
  };

  const handleEditAhu = async (formData: any) => {
    if (!editingAhu) return;
    try {
      // Clean up undefined values - convert them to null to match schema expectations
      const cleanedData = Object.keys(formData).reduce((acc, key) => {
        acc[key] = formData[key] === undefined ? null : (formData[key] === "" ? null : formData[key]);
        return acc;
      }, {} as any);

      await updateAhuMutation.mutateAsync({
        id: editingAhu.id,
        data: cleanedData
      });
    } catch (error) {
      console.error("Error updating AHU:", error);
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
          <Skeleton className="h-32 w-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="border-b border-neutral-200 bg-neutral-50 flex flex-row justify-between items-center">
        <div>
          <CardTitle>Air Handling Units (AHUs)</CardTitle>
          <CardDescription>{ahus?.length || 0} units documented</CardDescription>
        </div>
        <Button 
          size="sm"
          className="bg-primary-500 hover:bg-primary-600"
          onClick={() => setIsAddDialogOpen(true)}
        >
          <Plus className="h-4 w-4 mr-1" />
          Add AHU
        </Button>
      </CardHeader>
      <CardContent className="p-6">
        {ahus && ahus.length > 0 ? (
          <div className="space-y-6">
            {ahus.map((ahu) => (
              <div key={ahu.id} className="bg-neutral-50 rounded-lg p-4 border border-neutral-200">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                  <div>
                    <h4 className="text-lg font-medium text-neutral-900">{ahu.ahuId}</h4>
                    <p className="text-sm text-neutral-500">{ahu.areasServed}</p>
                  </div>
                  <div className="mt-2 md:mt-0 flex items-center">
                    <Badge className="mr-2 bg-green-100 text-green-800">
                      {ahu.systemType || 'Unknown System'}
                    </Badge>
                    <div className="flex gap-2">
                      <Button 
                        variant="ghost"
                        size="icon"
                        className="text-primary-500 hover:text-primary-700"
                        onClick={() => setSelectedAhu(ahu)}
                      >
                        <Eye className="h-5 w-5" />
                      </Button>
                      <Button 
                        variant="ghost"
                        size="icon"
                        className="text-primary-500 hover:text-primary-700"
                        onClick={() => setEditingAhu(ahu)}
                      >
                        <Edit className="h-5 w-5" />
                      </Button>
                      <EquipmentMoveDropdown
                        equipmentId={ahu.id}
                        equipmentName={ahu.ahuId}
                        currentType="ahu"
                        buildingId={buildingId}
                      />
                      <Button 
                        variant="ghost"
                        size="icon"
                        className="text-red-500 hover:text-red-700"
                        onClick={() => {
                          if (confirm(`Are you sure you want to delete ${ahu.ahuId}?`)) {
                            deleteAhuMutation.mutate(ahu.id);
                          }
                        }}
                        disabled={deleteAhuMutation.isPending}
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
                      {(ahu.manufacturer && ahu.model) ? 
                        `${ahu.manufacturer} ${ahu.model}` : 
                        'Not specified'}
                    </p>
                  </div>
                  <div>
                    <h5 className="text-xs font-medium text-neutral-500">Supply Fan HP</h5>
                    <p className="mt-1 text-sm font-medium text-neutral-900">{ahu.supplyFanHp || 'N/A'}</p>
                  </div>
                  <div>
                    <h5 className="text-xs font-medium text-neutral-500">Return Fan HP</h5>
                    <p className="mt-1 text-sm font-medium text-neutral-900">{ahu.returnFanHp || 'N/A'}</p>
                  </div>
                  <div>
                    <h5 className="text-xs font-medium text-neutral-500">Design/Actual CFM</h5>
                    <p className="mt-1 text-sm font-medium text-neutral-900">
                      {ahu.designCfm && ahu.actualCfm ? 
                        `${ahu.designCfm} / ${ahu.actualCfm}` : 
                        'N/A'}
                    </p>
                  </div>
                  <div>
                    <h5 className="text-xs font-medium text-neutral-500">Cooling Coil Type</h5>
                    <p className="mt-1 text-sm font-medium text-neutral-900">{ahu.coolingCoilType || 'N/A'}</p>
                  </div>
                  <div>
                    <h5 className="text-xs font-medium text-neutral-500">Heating Coil Type</h5>
                    <p className="mt-1 text-sm font-medium text-neutral-900">{ahu.heatingCoilType || 'N/A'}</p>
                  </div>
                  <div>
                    <h5 className="text-xs font-medium text-neutral-500">Fan Control</h5>
                    <p className="mt-1 text-sm font-medium text-neutral-900">{ahu.fanControl || 'N/A'}</p>
                  </div>
                  <div>
                    <h5 className="text-xs font-medium text-neutral-500">Economizer</h5>
                    <p className="mt-1 text-sm font-medium text-neutral-900">{ahu.economizer ? 'Yes' : 'No'}</p>
                  </div>
                  <div>
                    <h5 className="text-xs font-medium text-neutral-500">Location</h5>
                    <p className="mt-1 text-sm font-medium text-neutral-900">{ahu.location || 'N/A'}</p>
                  </div>
                </div>

                {ahu.image && (
                  <div className="mt-4 flex">
                    <img className="h-20 w-20 object-cover rounded" src={ahu.image} alt={`${ahu.ahuId} Image`} />
                  </div>
                )}

                {/* Related BMS Analyses Section */}
                <RelatedBmsAnalyses equipmentId={ahu.id} equipmentType="ahu" />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-neutral-500 mb-4">No air handling units have been added yet.</p>
            <Button 
              onClick={() => setIsAddDialogOpen(true)}
              className="bg-primary-500 hover:bg-primary-600"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add First AHU
            </Button>
          </div>
        )}
      </CardContent>
      
      {/* Add AHU Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Air Handling Unit</DialogTitle>
            <DialogDescription>
              Enter the details of the air handling unit to add it to this building profile.
            </DialogDescription>
          </DialogHeader>
          <AhuForm onSubmit={handleAddAhu} isSubmitting={createAhuMutation.isPending} />
        </DialogContent>
      </Dialog>
      
      {/* View AHU Details Dialog */}
      <Dialog open={!!selectedAhu} onOpenChange={() => setSelectedAhu(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedAhu?.ahuId} Details</DialogTitle>
            <DialogDescription>
              Complete information for this air handling unit.
            </DialogDescription>
          </DialogHeader>
          {selectedAhu && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div>
                <h3 className="text-sm font-medium text-neutral-500">AHU ID</h3>
                <p className="text-neutral-900">{selectedAhu.ahuId}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Manufacturer</h3>
                <p className="text-neutral-900">{selectedAhu.manufacturer || 'N/A'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Model</h3>
                <p className="text-neutral-900">{selectedAhu.model || 'N/A'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Location</h3>
                <p className="text-neutral-900">{selectedAhu.location || 'N/A'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Supply Fan HP</h3>
                <p className="text-neutral-900">{selectedAhu.supplyFanHp || 'N/A'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Return Fan HP</h3>
                <p className="text-neutral-900">{selectedAhu.returnFanHp || 'N/A'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Design CFM</h3>
                <p className="text-neutral-900">{selectedAhu.designCfm || 'N/A'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Actual CFM</h3>
                <p className="text-neutral-900">{selectedAhu.actualCfm || 'N/A'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Heating Coil Type</h3>
                <p className="text-neutral-900">{selectedAhu.heatingCoilType || 'N/A'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Cooling Coil Type</h3>
                <p className="text-neutral-900">{selectedAhu.coolingCoilType || 'N/A'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Coil Capacity</h3>
                <p className="text-neutral-900">{selectedAhu.coilCapacity || 'N/A'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Filter Type</h3>
                <p className="text-neutral-900">{selectedAhu.filterType || 'N/A'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Fan Type</h3>
                <p className="text-neutral-900">{selectedAhu.fanType || 'N/A'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Fan Control</h3>
                <p className="text-neutral-900">{selectedAhu.fanControl || 'N/A'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">System Type</h3>
                <p className="text-neutral-900">{selectedAhu.systemType || 'N/A'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Economizer</h3>
                <p className="text-neutral-900">{selectedAhu.economizer ? 'Yes' : 'No'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Mixed Air Dampers</h3>
                <p className="text-neutral-900">{selectedAhu.mixedAirDampers ? 'Yes' : 'No'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Control Sequence</h3>
                <p className="text-neutral-900">{selectedAhu.controlSequence || 'N/A'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Temperature Setpoint</h3>
                <p className="text-neutral-900">{selectedAhu.temperatureSetpoint || 'N/A'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Humidity Setpoint</h3>
                <p className="text-neutral-900">{selectedAhu.humiditySetpoint || 'N/A'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-neutral-500">Areas Served</h3>
                <p className="text-neutral-900">{selectedAhu.areasServed || 'N/A'}</p>
              </div>
              
              {selectedAhu.image && (
                <div className="col-span-2 mt-4">
                  <h3 className="text-sm font-medium text-neutral-500 mb-2">Unit Image</h3>
                  <img className="max-h-64 rounded" src={selectedAhu.image} alt={`${selectedAhu.ahuId} Image`} />
                </div>
              )}
            </div>
          )}
          <div className="flex justify-end mt-4">
            <Button variant="outline" onClick={() => setSelectedAhu(null)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit AHU Dialog */}
      <Dialog open={!!editingAhu} onOpenChange={() => setEditingAhu(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit AHU: {editingAhu?.ahuId}</DialogTitle>
            <DialogDescription>
              Update the air handling unit information.
            </DialogDescription>
          </DialogHeader>
          {editingAhu && (
            <AhuForm 
              initialData={editingAhu}
              onSubmit={handleEditAhu}
              isSubmitting={updateAhuMutation.isPending}
            />
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default AhuDetail;

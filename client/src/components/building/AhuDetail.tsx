import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Eye, Edit, Trash2, Brain, Calendar, CheckCircle, AlertCircle, XCircle, Clock, Upload, X as XIcon, Image as ImageIcon } from "lucide-react";
import { EquipmentMoveDropdown } from './EquipmentMoveDropdown';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { AirHandlingUnit, BmsAnalysis, Building, AhuFloorPlan } from "@shared/schema";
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
  const [scheduleManagementAhu, setScheduleManagementAhu] = useState<AirHandlingUnit | null>(null);
  
  const queryClient = useQueryClient();
  
  const { data: ahus, isLoading } = useQuery<AirHandlingUnit[]>({
    queryKey: [`/api/buildings/${buildingId}/ahus`],
    enabled: buildingId > 0
  });

  const { data: building } = useQuery<Building>({
    queryKey: [`/api/buildings/${buildingId}`],
    enabled: buildingId > 0
  });
  
  const createAhuMutation = useMutation({
    mutationFn: (newAhu: Omit<AirHandlingUnit, 'id' | 'createdAt' | 'updatedAt'>) => {
      return apiRequest("POST", "/api/ahus", newAhu);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/ahus`] });
      // Invalidate BMS analyses as new equipment might affect analysis queries
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/bms-analyses`] });
      setIsAddDialogOpen(false);
    }
  });

  const deleteAhuMutation = useMutation({
    mutationFn: (ahuId: number) => {
      return apiRequest("DELETE", `/api/ahus/${ahuId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/ahus`] });
      // Invalidate equipment-specific BMS analyses when equipment is deleted
      queryClient.invalidateQueries({ queryKey: ['/api/equipment'] });
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/bms-analyses`] });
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

  const updateSchedulesMutation = useMutation({
    mutationFn: ({ id, schedules }: { 
      id: number, 
      schedules: {
        operatingSchedule?: any,
        maintenanceSchedule?: any,
        equipmentSchedule?: any
      }
    }) => {
      return apiRequest("PATCH", `/api/ahus/${id}`, schedules);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/ahus`] });
      setScheduleManagementAhu(null);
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

  const handleScheduleUpdate = async (schedules: any) => {
    if (!scheduleManagementAhu) return;
    try {
      await updateSchedulesMutation.mutateAsync({
        id: scheduleManagementAhu.id,
        schedules
      });
    } catch (error) {
      console.error("Error updating schedules:", error);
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
                        data-testid={`edit-ahu-${ahu.id}`}
                      >
                        <Edit className="h-5 w-5" />
                      </Button>
                      <Button 
                        variant="ghost"
                        size="icon"
                        className="text-green-500 hover:text-green-700"
                        onClick={() => setScheduleManagementAhu(ahu)}
                        data-testid={`manage-schedules-${ahu.id}`}
                        title="Manage Schedules"
                      >
                        <Calendar className="h-5 w-5" />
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

                {/* Schedule Information Display */}
                {(ahu.operatingSchedule || ahu.maintenanceSchedule || ahu.equipmentSchedule) && (
                  <div className="mt-4 border-t border-neutral-200 pt-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Calendar className="h-4 w-4 text-blue-500" />
                      <h5 className="text-sm font-medium text-neutral-900">Schedules</h5>
                    </div>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                      {ahu.operatingSchedule && (
                        <div className="bg-blue-50 rounded-md p-3">
                          <h6 className="text-xs font-medium text-blue-800 mb-2">Operating Schedule</h6>
                          <p className="text-xs text-blue-700">
                            {typeof ahu.operatingSchedule === 'string' 
                              ? ahu.operatingSchedule 
                              : JSON.stringify(ahu.operatingSchedule)
                            }
                          </p>
                        </div>
                      )}
                      
                      {ahu.maintenanceSchedule && (
                        <div className="bg-green-50 rounded-md p-3">
                          <h6 className="text-xs font-medium text-green-800 mb-2">Maintenance Schedule</h6>
                          <p className="text-xs text-green-700">
                            {typeof ahu.maintenanceSchedule === 'string' 
                              ? ahu.maintenanceSchedule 
                              : JSON.stringify(ahu.maintenanceSchedule)
                            }
                          </p>
                        </div>
                      )}
                      
                      {ahu.equipmentSchedule && (
                        <div className="bg-yellow-50 rounded-md p-3">
                          <h6 className="text-xs font-medium text-yellow-800 mb-2">Equipment Schedule</h6>
                          <p className="text-xs text-yellow-700">
                            {typeof ahu.equipmentSchedule === 'string' 
                              ? ahu.equipmentSchedule 
                              : JSON.stringify(ahu.equipmentSchedule)
                            }
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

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
      
      {/* View AHU Details Dialog with Tabs */}
      <Dialog open={!!selectedAhu} onOpenChange={() => setSelectedAhu(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedAhu?.ahuId} Details</DialogTitle>
            <DialogDescription>
              Complete information for this air handling unit.
            </DialogDescription>
          </DialogHeader>
          {selectedAhu && (
            <Tabs defaultValue="details" className="mt-4">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="details">Equipment Details</TabsTrigger>
                <TabsTrigger value="floorplans">Floor Plans</TabsTrigger>
              </TabsList>
              
              <TabsContent value="details" className="mt-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                  
                  {/* Schedule Details in View Dialog */}
                  {(selectedAhu.operatingSchedule || selectedAhu.maintenanceSchedule || selectedAhu.equipmentSchedule) && (
                    <div className="col-span-2 border-t border-neutral-200 pt-4 mt-4">
                      <div className="flex items-center gap-2 mb-4">
                        <Calendar className="h-5 w-5 text-blue-500" />
                        <h3 className="text-sm font-medium text-neutral-900">Schedule Information</h3>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {selectedAhu.operatingSchedule && (
                          <div className="bg-blue-50 rounded-lg p-4">
                            <h4 className="text-sm font-medium text-blue-800 mb-2">Operating Schedule</h4>
                            <p className="text-sm text-blue-700 whitespace-pre-wrap">
                              {typeof selectedAhu.operatingSchedule === 'string' 
                                ? selectedAhu.operatingSchedule 
                                : JSON.stringify(selectedAhu.operatingSchedule, null, 2)
                              }
                            </p>
                          </div>
                        )}
                        
                        {selectedAhu.maintenanceSchedule && (
                          <div className="bg-green-50 rounded-lg p-4">
                            <h4 className="text-sm font-medium text-green-800 mb-2">Maintenance Schedule</h4>
                            <p className="text-sm text-green-700 whitespace-pre-wrap">
                              {typeof selectedAhu.maintenanceSchedule === 'string' 
                                ? selectedAhu.maintenanceSchedule 
                                : JSON.stringify(selectedAhu.maintenanceSchedule, null, 2)
                              }
                            </p>
                          </div>
                        )}
                        
                        {selectedAhu.equipmentSchedule && (
                          <div className="bg-yellow-50 rounded-lg p-4">
                            <h4 className="text-sm font-medium text-yellow-800 mb-2">Equipment Schedule</h4>
                            <p className="text-sm text-yellow-700 whitespace-pre-wrap">
                              {typeof selectedAhu.equipmentSchedule === 'string' 
                                ? selectedAhu.equipmentSchedule 
                                : JSON.stringify(selectedAhu.equipmentSchedule, null, 2)
                              }
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                  
                  {selectedAhu.image && (
                    <div className="col-span-2 mt-4">
                      <h3 className="text-sm font-medium text-neutral-500 mb-2">Unit Image</h3>
                      <img className="max-h-64 rounded" src={selectedAhu.image} alt={`${selectedAhu.ahuId} Image`} />
                    </div>
                  )}
                </div>
              </TabsContent>
              
              <TabsContent value="floorplans" className="mt-4">
                <FloorPlansTab ahuId={selectedAhu.id} buildingFloors={building?.floors || 1} />
              </TabsContent>
            </Tabs>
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

      {/* Schedule Management Dialog */}
      <Dialog open={!!scheduleManagementAhu} onOpenChange={() => setScheduleManagementAhu(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-green-500" />
              Schedule Management: {scheduleManagementAhu?.ahuId}
            </DialogTitle>
            <DialogDescription>
              Manage operating, maintenance, and equipment schedules for this AHU.
            </DialogDescription>
          </DialogHeader>
          
          {scheduleManagementAhu && (
            <ScheduleManagementForm 
              ahu={scheduleManagementAhu}
              onSave={handleScheduleUpdate}
              isSubmitting={updateSchedulesMutation.isPending}
            />
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
};

// Schedule Management Form Component
interface ScheduleManagementFormProps {
  ahu: AirHandlingUnit;
  onSave: (schedules: any) => void;
  isSubmitting: boolean;
}

const ScheduleManagementForm = ({ ahu, onSave, isSubmitting }: ScheduleManagementFormProps) => {
  const [operatingSchedule, setOperatingSchedule] = useState(
    ahu.operatingSchedule 
      ? (typeof ahu.operatingSchedule === 'string' ? ahu.operatingSchedule : JSON.stringify(ahu.operatingSchedule, null, 2))
      : ''
  );
  const [maintenanceSchedule, setMaintenanceSchedule] = useState(
    ahu.maintenanceSchedule 
      ? (typeof ahu.maintenanceSchedule === 'string' ? ahu.maintenanceSchedule : JSON.stringify(ahu.maintenanceSchedule, null, 2))
      : ''
  );
  const [equipmentSchedule, setEquipmentSchedule] = useState(
    ahu.equipmentSchedule 
      ? (typeof ahu.equipmentSchedule === 'string' ? ahu.equipmentSchedule : JSON.stringify(ahu.equipmentSchedule, null, 2))
      : ''
  );

  const handleSave = () => {
    const schedules = {
      operatingSchedule: operatingSchedule ? 
        (operatingSchedule.trim().startsWith('{') || operatingSchedule.trim().startsWith('[') 
          ? JSON.parse(operatingSchedule) 
          : operatingSchedule) 
        : null,
      maintenanceSchedule: maintenanceSchedule ? 
        (maintenanceSchedule.trim().startsWith('{') || maintenanceSchedule.trim().startsWith('[') 
          ? JSON.parse(maintenanceSchedule) 
          : maintenanceSchedule) 
        : null,
      equipmentSchedule: equipmentSchedule ? 
        (equipmentSchedule.trim().startsWith('{') || equipmentSchedule.trim().startsWith('[') 
          ? JSON.parse(equipmentSchedule) 
          : equipmentSchedule) 
        : null,
    };
    onSave(schedules);
  };

  return (
    <div className="space-y-6">
      {/* Current Schedule Summary */}
      <div className="bg-neutral-50 rounded-lg p-4">
        <h3 className="text-sm font-medium text-neutral-900 mb-3">Current Schedule Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-xs text-neutral-500 mb-1">Operating Schedule</div>
            <div className={`text-sm ${ahu.operatingSchedule ? 'text-green-600' : 'text-red-500'}`}>
              {ahu.operatingSchedule ? '✓ Configured' : '✗ Not Set'}
            </div>
          </div>
          <div className="text-center">
            <div className="text-xs text-neutral-500 mb-1">Maintenance Schedule</div>
            <div className={`text-sm ${ahu.maintenanceSchedule ? 'text-green-600' : 'text-red-500'}`}>
              {ahu.maintenanceSchedule ? '✓ Configured' : '✗ Not Set'}
            </div>
          </div>
          <div className="text-center">
            <div className="text-xs text-neutral-500 mb-1">Equipment Schedule</div>
            <div className={`text-sm ${ahu.equipmentSchedule ? 'text-green-600' : 'text-red-500'}`}>
              {ahu.equipmentSchedule ? '✓ Configured' : '✗ Not Set'}
            </div>
          </div>
        </div>
      </div>

      {/* Operating Schedule */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-neutral-900 flex items-center gap-2">
          <div className="w-3 h-3 bg-blue-500 rounded"></div>
          Operating Schedule
        </label>
        <Textarea
          placeholder="e.g. Monday-Friday: 6:00 AM - 10:00 PM, Saturday-Sunday: 8:00 AM - 6:00 PM"
          value={operatingSchedule}
          onChange={(e) => setOperatingSchedule(e.target.value)}
          className="min-h-24"
          data-testid="operating-schedule-input"
        />
        <p className="text-xs text-neutral-500">
          Define when this AHU operates daily and weekly. Can be text or JSON format.
        </p>
      </div>

      {/* Maintenance Schedule */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-neutral-900 flex items-center gap-2">
          <div className="w-3 h-3 bg-green-500 rounded"></div>
          Maintenance Schedule
        </label>
        <Textarea
          placeholder="e.g. Filter change: Every 3 months, Coil cleaning: Bi-annually, Belt inspection: Monthly"
          value={maintenanceSchedule}
          onChange={(e) => setMaintenanceSchedule(e.target.value)}
          className="min-h-24"
          data-testid="maintenance-schedule-input"
        />
        <p className="text-xs text-neutral-500">
          Preventive maintenance tasks and their frequency.
        </p>
      </div>

      {/* Equipment Schedule */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-neutral-900 flex items-center gap-2">
          <div className="w-3 h-3 bg-yellow-500 rounded"></div>
          Equipment Schedule
        </label>
        <Textarea
          placeholder="e.g. Summer mode: May-September, Winter mode: October-April, Seasonal setpoint adjustments"
          value={equipmentSchedule}
          onChange={(e) => setEquipmentSchedule(e.target.value)}
          className="min-h-24"
          data-testid="equipment-schedule-input"
        />
        <p className="text-xs text-neutral-500">
          Seasonal configurations and special operating modes.
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end gap-3 pt-4 border-t">
        <Button
          variant="outline"
          onClick={() => {
            setOperatingSchedule(ahu.operatingSchedule 
              ? (typeof ahu.operatingSchedule === 'string' ? ahu.operatingSchedule : JSON.stringify(ahu.operatingSchedule, null, 2))
              : '');
            setMaintenanceSchedule(ahu.maintenanceSchedule 
              ? (typeof ahu.maintenanceSchedule === 'string' ? ahu.maintenanceSchedule : JSON.stringify(ahu.maintenanceSchedule, null, 2))
              : '');
            setEquipmentSchedule(ahu.equipmentSchedule 
              ? (typeof ahu.equipmentSchedule === 'string' ? ahu.equipmentSchedule : JSON.stringify(ahu.equipmentSchedule, null, 2))
              : '');
          }}
          disabled={isSubmitting}
        >
          Reset
        </Button>
        <Button 
          onClick={handleSave}
          disabled={isSubmitting}
          className="bg-green-500 hover:bg-green-600"
          data-testid="save-schedules-button"
        >
          {isSubmitting ? 'Saving...' : 'Save Schedules'}
        </Button>
      </div>
    </div>
  );
};

// Floor Plans Tab Component
interface FloorPlansTabProps {
  ahuId: number;
  buildingFloors: number;
}

const FloorPlansTab = ({ ahuId, buildingFloors }: FloorPlansTabProps) => {
  const queryClient = useQueryClient();
  
  const { data: floorPlans, isLoading } = useQuery<AhuFloorPlan[]>({
    queryKey: [`/api/ahus/${ahuId}/floor-plans`],
    enabled: ahuId > 0
  });

  const createFloorPlanMutation = useMutation({
    mutationFn: (data: { floorNumber: number; imageUrl: string; description?: string }) => {
      return apiRequest("POST", `/api/ahus/${ahuId}/floor-plans`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/ahus/${ahuId}/floor-plans`] });
    }
  });

  const deleteFloorPlanMutation = useMutation({
    mutationFn: (id: number) => {
      return apiRequest("DELETE", `/api/ahus/floor-plans/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/ahus/${ahuId}/floor-plans`] });
    }
  });

  const handleImageUpload = async (floorNumber: number, file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      createFloorPlanMutation.mutate({
        floorNumber,
        imageUrl: base64String,
        description: `Floor ${floorNumber} plan`
      });
    };
    reader.readAsDataURL(file);
  };

  const floors = Array.from({ length: buildingFloors }, (_, i) => i + 1);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-neutral-600">
        Upload floor plan images for each floor. Building has {buildingFloors} floor{buildingFloors > 1 ? 's' : ''}.
      </p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {floors.map((floorNumber) => {
          const existingPlan = floorPlans?.find(fp => fp.floorNumber === floorNumber);
          
          return (
            <div key={floorNumber} className="border border-neutral-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-medium text-neutral-900">
                  Floor {floorNumber}
                </h4>
                {existingPlan && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 text-red-500 hover:text-red-700"
                    onClick={() => deleteFloorPlanMutation.mutate(existingPlan.id)}
                    data-testid={`delete-floorplan-${floorNumber}`}
                  >
                    <XIcon className="h-4 w-4" />
                  </Button>
                )}
              </div>
              
              {existingPlan ? (
                <div className="relative aspect-video bg-neutral-100 rounded overflow-hidden">
                  <img 
                    src={existingPlan.imageUrl} 
                    alt={`Floor ${floorNumber} plan`}
                    className="w-full h-full object-contain"
                  />
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center aspect-video bg-neutral-50 border-2 border-dashed border-neutral-300 rounded cursor-pointer hover:bg-neutral-100 transition-colors">
                  <ImageIcon className="h-8 w-8 text-neutral-400 mb-2" />
                  <span className="text-sm text-neutral-500">Click to upload image</span>
                  <Input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        handleImageUpload(floorNumber, file);
                      }
                    }}
                    data-testid={`upload-floorplan-${floorNumber}`}
                  />
                </label>
              )}
              
              {createFloorPlanMutation.isPending && (
                <p className="text-xs text-blue-600 mt-2">Uploading...</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AhuDetail;

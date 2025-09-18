import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Upload, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Eye,
  Clock,
  Brain,
  AlertCircle,
  FileImage,
  Loader2,
  Trash2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { EquipmentType } from "@shared/schema";

interface BMSAnalysisDetailProps {
  buildingId: number;
}

interface EquipmentMatch {
  equipmentId: string;
  equipmentType: EquipmentType;
  matchedDatabaseId?: number;
  confidence: number;
  location?: string;
}

interface DetectedIssue {
  equipmentId: string;
  issueType: 'performance' | 'alarm' | 'efficiency' | 'mechanical';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  recommendation?: string;
  confidence: number;
}

interface OperationalData {
  equipmentId: string;
  parameter: string;
  value: string;
  unit?: string;
  status: 'normal' | 'warning' | 'alarm';
}

interface AlarmData {
  equipmentId: string;
  alarmType: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  active: boolean;
}

interface BMSAnalysis {
  id: number;
  buildingId: number;
  documentId: number;
  equipmentMatches: EquipmentMatch[];
  detectedIssues: DetectedIssue[];
  operationalData: OperationalData[];
  alarmData: AlarmData[];
  analysisText: string;
  confidence: number;
  assignedEquipmentId?: number;
  assignedEquipmentType?: EquipmentType;
  reviewStatus: 'pending' | 'approved' | 'rejected';
  reviewNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const BMSAnalysisDetail = ({ buildingId }: BMSAnalysisDetailProps) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [description, setDescription] = useState("");
  const [selectedEquipment, setSelectedEquipment] = useState<{
    equipmentId: number;
    equipmentType: EquipmentType;
    name: string;
  } | null>(null);
  const [deletingAnalysisId, setDeletingAnalysisId] = useState<number | null>(null);

  // Query for existing BMS analyses
  const { data: analyses, isLoading } = useQuery<BMSAnalysis[]>({
    queryKey: [`/api/buildings/${buildingId}/bms-analyses`],
  });

  // Queries for building equipment
  const { data: ahus } = useQuery({
    queryKey: [`/api/buildings/${buildingId}/ahus`],
  });

  const { data: pumps } = useQuery({
    queryKey: [`/api/buildings/${buildingId}/pumps`],
  });

  const { data: coolingSystems } = useQuery({
    queryKey: [`/api/buildings/${buildingId}/cooling-systems`],
  });

  const { data: heatingSystems } = useQuery({
    queryKey: [`/api/buildings/${buildingId}/heating-systems`],
  });

  const { data: zoneControls } = useQuery({
    queryKey: [`/api/buildings/${buildingId}/zone-controls`],
  });

  // Combine all equipment into a single list for dropdown
  const allEquipment = [
    ...(Array.isArray(ahus) ? ahus : []).map((ahu: any) => ({
      equipmentId: ahu.id,
      equipmentType: 'ahu' as const,
      name: `${ahu.ahuId} (AHU)`,
      displayName: `AHU: ${ahu.ahuId}`,
    })),
    ...(Array.isArray(pumps) ? pumps : []).map((pump: any) => ({
      equipmentId: pump.id,
      equipmentType: 'pump' as const,
      name: `${pump.pumpId} (Pump)`,
      displayName: `Pump: ${pump.pumpId}`,
    })),
    ...(Array.isArray(coolingSystems) ? coolingSystems : []).map((cooling: any) => ({
      equipmentId: cooling.id,
      equipmentType: 'cooling' as const,
      name: `${cooling.equipmentId} (Cooling)`,
      displayName: `Cooling: ${cooling.equipmentId}`,
    })),
    ...(Array.isArray(heatingSystems) ? heatingSystems : []).map((heating: any) => ({
      equipmentId: heating.id,
      equipmentType: 'heating' as const,
      name: `${heating.equipmentId} (Heating)`,
      displayName: `Heating: ${heating.equipmentId}`,
    })),
    ...(Array.isArray(zoneControls) ? zoneControls : []).map((zone: any) => ({
      equipmentId: zone.id,
      equipmentType: 'zone' as const,
      name: `${zone.vavId} (VAV)`,
      displayName: `VAV: ${zone.vavId}`,
    })),
  ];

  // Mutation for uploading and analyzing BMS screenshot
  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await fetch(`/api/buildings/${buildingId}/bms-screenshots/analyze`, {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Upload failed');
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Analysis Complete",
        description: "BMS screenshot has been analyzed successfully.",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/bms-analyses`] });
      setSelectedFile(null);
      setDescription("");
      setSelectedEquipment(null);
    },
    onError: (error) => {
      toast({
        title: "Analysis Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (analysisId: number) => {
      const response = await fetch(`/api/bms-analyses/${analysisId}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Delete failed');
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Analysis Deleted",
        description: "BMS analysis has been deleted successfully.",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/bms-analyses`] });
      setDeletingAnalysisId(null);
    },
    onError: (error) => {
      toast({
        title: "Delete Failed",
        description: error.message,
        variant: "destructive",
      });
      setDeletingAnalysisId(null);
    },
  });

  const handleDeleteAnalysis = (analysisId: number) => {
    if (confirm("Are you sure you want to delete this BMS analysis? This action cannot be undone.")) {
      setDeletingAnalysisId(analysisId);
      deleteMutation.mutate(analysisId);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast({
          title: "Invalid File Type",
          description: "Please select an image file (JPG, PNG, GIF, etc.)",
          variant: "destructive",
        });
        return;
      }
      
      // Validate file size (10MB limit)
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: "File Too Large",
          description: "Please select an image smaller than 10MB.",
          variant: "destructive",
        });
        return;
      }
      
      setSelectedFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast({
        title: "No File Selected",
        description: "Please select a BMS screenshot to analyze.",
        variant: "destructive",
      });
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('screenshot', selectedFile);
    formData.append('description', description || `BMS Screenshot - ${selectedFile.name}`);
    
    // Add equipment assignment if selected
    if (selectedEquipment) {
      formData.append('assignedEquipmentId', selectedEquipment.equipmentId.toString());
      formData.append('assignedEquipmentType', selectedEquipment.equipmentType);
    }

    try {
      await uploadMutation.mutateAsync(formData);
    } finally {
      setUploading(false);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'alarm': return 'bg-red-100 text-red-800';
      case 'warning': return 'bg-yellow-100 text-yellow-800';
      case 'normal': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getReviewStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'rejected': return <XCircle className="h-4 w-4 text-red-600" />;
      default: return <Clock className="h-4 w-4 text-yellow-600" />;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Loading BMS analyses...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="bms-analysis-section">
      {/* Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            AI-Powered BMS Screenshot Analysis
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Upload a screenshot from your Building Management System (BMS) to automatically identify equipment, detect operational issues, and analyze performance data using AI.
            </AlertDescription>
          </Alert>

          <div className="space-y-4">
            <div>
              <Label htmlFor="screenshot-upload">BMS Screenshot</Label>
              <input
                id="screenshot-upload"
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
                data-testid="screenshot-upload-input"
              />
            </div>

            {selectedFile && (
              <div className="flex items-center gap-2 p-2 bg-green-50 rounded-md">
                <FileImage className="h-4 w-4 text-green-600" />
                <span className="text-sm text-green-800">{selectedFile.name}</span>
                <span className="text-xs text-green-600">
                  ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                </span>
              </div>
            )}

            <div>
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea
                id="description"
                placeholder="Describe what this BMS screenshot shows (e.g., 'AHU-1 control screen showing temperature alarms')"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                data-testid="screenshot-description"
              />
            </div>

            <div>
              <Label htmlFor="equipment-assignment">Assign to Equipment (Optional)</Label>
              <Select
                value={selectedEquipment ? `${selectedEquipment.equipmentType}-${selectedEquipment.equipmentId}` : "none"}
                onValueChange={(value) => {
                  if (value === "none") {
                    setSelectedEquipment(null);
                  } else {
                    const [equipmentType, equipmentId] = value.split('-');
                    const equipment = allEquipment.find(eq => 
                      eq.equipmentType === equipmentType && eq.equipmentId.toString() === equipmentId
                    );
                    if (equipment) {
                      setSelectedEquipment({
                        equipmentId: equipment.equipmentId,
                        equipmentType: equipment.equipmentType,
                        name: equipment.name
                      });
                    }
                  }
                }}
              >
                <SelectTrigger data-testid="equipment-assignment-select">
                  <SelectValue placeholder="Select equipment to assign this screenshot to..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No equipment assignment</SelectItem>
                  {allEquipment.map((equipment) => (
                    <SelectItem 
                      key={`${equipment.equipmentType}-${equipment.equipmentId}`}
                      value={`${equipment.equipmentType}-${equipment.equipmentId}`}
                    >
                      {equipment.displayName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedEquipment && (
                <p className="text-sm text-gray-600 mt-1">
                  Screenshot will be assigned to: <span className="font-medium">{selectedEquipment.name}</span>
                </p>
              )}
            </div>

            <Button 
              onClick={handleUpload} 
              disabled={!selectedFile || uploading}
              className="w-full"
              data-testid="upload-analyze-button"
            >
              {uploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing Screenshot...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  Upload & Analyze Screenshot
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Analysis Results */}
      {analyses && analyses.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Analysis History</h3>
          
          {analyses.map((analysis) => (
            <Card key={analysis.id} data-testid={`analysis-${analysis.id}`}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Brain className="h-4 w-4" />
                    Analysis #{analysis.id}
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    {getReviewStatusIcon(analysis.reviewStatus)}
                    <Badge variant="outline" className={`${analysis.confidence >= 80 ? 'border-green-500 text-green-700' : analysis.confidence >= 60 ? 'border-yellow-500 text-yellow-700' : 'border-red-500 text-red-700'}`} data-testid={`confidence-badge-${analysis.id}`}>
                      {analysis.confidence}% Confidence
                    </Badge>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteAnalysis(analysis.id)}
                      disabled={deletingAnalysisId === analysis.id}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      data-testid={`delete-analysis-${analysis.id}`}
                    >
                      {deletingAnalysisId === analysis.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
                <p className="text-sm text-gray-600">
                  {new Date(analysis.createdAt).toLocaleString()}
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Analysis Summary */}
                <div>
                  <h4 className="font-medium mb-2">AI Analysis Summary</h4>
                  <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-md">
                    {analysis.analysisText}
                  </p>
                </div>

                {/* Assigned Equipment */}
                {analysis.assignedEquipmentId != null && !!analysis.assignedEquipmentType && (
                  <div>
                    <h4 className="font-medium mb-2 flex items-center gap-2">
                      <Eye className="h-4 w-4 text-blue-500" />
                      Assigned Equipment
                    </h4>
                    <div className="p-3 bg-blue-50 border border-blue-200 rounded-md" data-testid="assigned-equipment">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="border-blue-500 text-blue-700">
                          {analysis.assignedEquipmentType.toUpperCase()}
                        </Badge>
                        <span className="font-medium">ID: {analysis.assignedEquipmentId}</span>
                      </div>
                      <p className="text-sm text-blue-700 mt-1">
                        This screenshot has been manually assigned to specific equipment by IT staff for precise documentation.
                      </p>
                    </div>
                  </div>
                )}

                {/* Equipment Matches */}
                {analysis.equipmentMatches && analysis.equipmentMatches.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-2">Equipment Identified</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {analysis.equipmentMatches.map((match, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-blue-50 rounded-md" data-testid={`equipment-match-${index}`}>
                          <div>
                            <span className="font-medium">{match.equipmentId}</span>
                            <span className="text-sm text-gray-600 ml-2">({match.equipmentType})</span>
                            {match.location && (
                              <div className="text-xs text-gray-500">{match.location}</div>
                            )}
                          </div>
                          <Badge variant="outline">{match.confidence}%</Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Detected Issues */}
                {analysis.detectedIssues && analysis.detectedIssues.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-2 flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-orange-500" />
                      Detected Issues
                    </h4>
                    <div className="space-y-2">
                      {analysis.detectedIssues.map((issue, index) => (
                        <div key={index} className="p-3 border rounded-md" data-testid={`detected-issue-${index}`}>
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium">{issue.equipmentId}</span>
                            <Badge className={getSeverityColor(issue.severity)}>
                              {issue.severity}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-700 mb-1">{issue.description}</p>
                          {issue.recommendation && (
                            <p className="text-sm text-blue-700 bg-blue-50 p-2 rounded">
                              <strong>Recommendation:</strong> {issue.recommendation}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Operational Data */}
                {analysis.operationalData && analysis.operationalData.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-2">Operational Data</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                      {analysis.operationalData.map((data, index) => (
                        <div key={index} className="p-2 border rounded-md" data-testid={`operational-data-${index}`}>
                          <div className="font-medium text-sm">{data.equipmentId}</div>
                          <div className="text-sm text-gray-600">{data.parameter}</div>
                          <div className="flex items-center justify-between">
                            <span className="font-medium">
                              {data.value} {data.unit}
                            </span>
                            <Badge className={getStatusColor(data.status)}>
                              {data.status}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Active Alarms */}
                {analysis.alarmData && analysis.alarmData.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-2 flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 text-red-500" />
                      Alarms
                    </h4>
                    <div className="space-y-2">
                      {analysis.alarmData.map((alarm, index) => (
                        <div key={index} className="flex items-center justify-between p-2 border rounded-md" data-testid={`alarm-data-${index}`}>
                          <div>
                            <span className="font-medium">{alarm.equipmentId}</span>
                            <span className="text-sm text-gray-600 ml-2">- {alarm.alarmType}</span>
                            <div className="text-xs text-gray-500">{alarm.description}</div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={getSeverityColor(alarm.severity)}>
                              {alarm.severity}
                            </Badge>
                            {alarm.active && (
                              <Badge variant="destructive">Active</Badge>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Empty State */}
      {analyses && analyses.length === 0 && (
        <Card>
          <CardContent className="pt-6 text-center">
            <Brain className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No BMS Analyses Yet</h3>
            <p className="text-gray-600 mb-4">
              Upload your first BMS screenshot to start getting AI-powered insights about your building's operational status.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default BMSAnalysisDetail;
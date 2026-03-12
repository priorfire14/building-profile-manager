import { useState, useMemo, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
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
  Trash2,
  Filter,
  Search,
  TrendingUp,
  Activity,
  Calendar,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  BarChart3,
  List,
  Settings
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ScrollArea } from "@/components/ui/scroll-area";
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
  createdAt: string; // API returns strings, normalized for consistency
  updatedAt: string; // API returns strings, normalized for consistency
}

const BMSAnalysisDetail = ({ buildingId }: BMSAnalysisDetailProps) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [location, setLocation] = useLocation();
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [description, setDescription] = useState("");
  const [selectedEquipment, setSelectedEquipment] = useState<{
    equipmentId: number;
    equipmentType: EquipmentType;
    name: string;
  } | null>(null);
  const [deletingAnalysisId, setDeletingAnalysisId] = useState<number | null>(null);
  
  // Parse URL parameters for deep-linking support
  const urlParams = new URLSearchParams(location.split('?')[1] || '');
  const urlAnalysisId = urlParams.get('analysisId');
  const urlView = urlParams.get('view');
  
  // Dashboard state - initialize from URL params
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterEquipmentType, setFilterEquipmentType] = useState<string>("all");
  const [selectedAnalysisId, setSelectedAnalysisId] = useState<number | null>(
    urlAnalysisId ? parseInt(urlAnalysisId) : null
  );
  const [expandedAnalyses, setExpandedAnalyses] = useState<Set<number>>(
    new Set(urlAnalysisId ? [parseInt(urlAnalysisId)] : [])
  );
  const [viewMode, setViewMode] = useState<'timeline' | 'grid'>(
    (urlView === 'timeline' || urlView === 'grid') ? urlView : 'timeline'
  );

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

  // Combine all equipment into a single list for dropdown with defensive patterns
  const allEquipment = [
    ...(Array.isArray(ahus) ? ahus : []).map((ahu: any) => ({
      equipmentId: ahu?.id || 0,
      equipmentType: 'ahu' as const,
      name: `${ahu?.ahuId || 'Unknown'} (AHU)`,
      displayName: `AHU: ${ahu?.ahuId || 'Unknown'}`,
      location: ahu?.location || 'Location Not Specified',
    })),
    ...(Array.isArray(pumps) ? pumps : []).map((pump: any) => ({
      equipmentId: pump?.id || 0,
      equipmentType: 'pump' as const,
      name: `${pump?.pumpId || 'Unknown'} (Pump)`,
      displayName: `Pump: ${pump?.pumpId || 'Unknown'}`,
      location: pump?.location || 'Location Not Specified',
    })),
    ...(Array.isArray(coolingSystems) ? coolingSystems : []).map((cooling: any) => ({
      equipmentId: cooling?.id || 0,
      equipmentType: 'cooling' as const,
      name: `${cooling?.equipmentId || 'Unknown'} (Cooling)`,
      displayName: `Cooling: ${cooling?.equipmentId || 'Unknown'}`,
      location: cooling?.location || 'Location Not Specified',
    })),
    ...(Array.isArray(heatingSystems) ? heatingSystems : []).map((heating: any) => ({
      equipmentId: heating?.id || 0,
      equipmentType: 'heating' as const,
      name: `${heating?.equipmentId || 'Unknown'} (Heating)`,
      displayName: `Heating: ${heating?.equipmentId || 'Unknown'}`,
      location: heating?.locationDetail || heating?.location || 'Location Not Specified',
    })),
    ...(Array.isArray(zoneControls) ? zoneControls : []).map((zone: any) => ({
      equipmentId: zone?.id || 0,
      equipmentType: 'zone' as const,
      name: `${zone?.vavId || 'Unknown'} (VAV)`,
      displayName: `VAV: ${zone?.vavId || 'Unknown'}`,
      location: zone?.location || 'Location Not Specified',
    })),
  ];

  // Filtered and sorted analyses
  const filteredAnalyses = useMemo(() => {
    if (!analyses) return [];
    
    return analyses
      .filter((analysis) => {
        // Search filter
        if (searchTerm) {
          const searchLower = searchTerm.toLowerCase();
          const matchesSearch = 
            getSafeAnalysisText(analysis.analysisText).toLowerCase().includes(searchLower) ||
            analysis.id.toString().includes(searchLower) ||
            analysis.assignedEquipmentType?.toLowerCase().includes(searchLower) ||
            (analysis.detectedIssues as any[])?.some((issue: any) => 
              issue?.description?.toLowerCase().includes(searchLower) ||
              issue?.equipmentId?.toLowerCase().includes(searchLower)
            );
          if (!matchesSearch) return false;
        }
        
        // Status filter
        if (filterStatus !== 'all' && (analysis.reviewStatus || 'pending') !== filterStatus) {
          return false;
        }
        
        // Equipment type filter
        if (filterEquipmentType !== 'all' && analysis.assignedEquipmentType !== filterEquipmentType) {
          return false;
        }
        
        return true;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()); // Most recent first
  }, [analyses, searchTerm, filterStatus, filterEquipmentType]);

  // Dashboard statistics
  const dashboardStats = useMemo(() => {
    if (!analyses) return { total: 0, pending: 0, approved: 0, rejected: 0, criticalIssues: 0 };
    
    const stats = {
      total: analyses.length,
      pending: analyses.filter(a => (a.reviewStatus || 'pending') === 'pending').length,
      approved: analyses.filter(a => (a.reviewStatus || 'pending') === 'approved').length,
      rejected: analyses.filter(a => (a.reviewStatus || 'pending') === 'rejected').length,
      criticalIssues: 0
    };
    
    // Count critical issues
    analyses.forEach(analysis => {
      if (analysis.detectedIssues && Array.isArray(analysis.detectedIssues)) {
        stats.criticalIssues += (analysis.detectedIssues as any[]).filter(
          (issue: any) => issue?.severity === 'critical'
        ).length;
      }
    });
    
    return stats;
  }, [analyses]);

  // Update URL when state changes for deep-linking support
  const updateURL = (analysisId?: number | null, view?: 'timeline' | 'grid') => {
    const basePath = location.split('?')[0];
    const params = new URLSearchParams();
    
    if (analysisId) {
      params.set('analysisId', analysisId.toString());
    }
    if (view) {
      params.set('view', view);
    }
    
    const newUrl = params.toString() ? `${basePath}?${params.toString()}` : basePath;
    setLocation(newUrl);
  };

  // Effect to handle URL parameter changes and auto-expand analysis
  useEffect(() => {
    if (urlAnalysisId && analyses) {
      const analysisExists = analyses.find(a => a.id === parseInt(urlAnalysisId));
      if (analysisExists) {
        setSelectedAnalysisId(parseInt(urlAnalysisId));
        setExpandedAnalyses(prev => new Set([...Array.from(prev), parseInt(urlAnalysisId)]));
      }
    }
  }, [analyses, urlAnalysisId]);

  // Enhanced functions with URL updates
  const handleSelectAnalysis = (analysisId: number | null) => {
    setSelectedAnalysisId(analysisId);
    updateURL(analysisId, viewMode);
  };

  const handleToggleExpanded = (analysisId: number) => {
    const newExpanded = new Set(expandedAnalyses);
    if (newExpanded.has(analysisId)) {
      newExpanded.delete(analysisId);
    } else {
      newExpanded.add(analysisId);
    }
    setExpandedAnalyses(newExpanded);
    updateURL(selectedAnalysisId, viewMode);
  };

  const handleViewModeChange = (mode: 'timeline' | 'grid') => {
    setViewMode(mode);
    updateURL(selectedAnalysisId, mode);
  };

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
      // Invalidate building-level BMS analyses
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/bms-analyses`] });
      
      // Invalidate all equipment-level BMS analysis queries
      queryClient.invalidateQueries({ queryKey: ['/api/equipment'] });
      
      // Invalidate equipment lists in case new equipment references were created
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/ahus`] });
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/pumps`] });
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/cooling-systems`] });
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/heating-systems`] });
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/zone-controls`] });
      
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
      // Invalidate building-level BMS analyses
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/bms-analyses`] });
      
      // Invalidate all equipment-level BMS analysis queries since the deleted analysis 
      // might have been assigned to equipment
      queryClient.invalidateQueries({ queryKey: ['/api/equipment'] });
      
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

  const getReviewStatusIcon = (status: string | null | undefined) => {
    switch (status) {
      case 'approved': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'rejected': return <XCircle className="h-4 w-4 text-red-600" />;
      case 'pending': return <Clock className="h-4 w-4 text-yellow-600" />;
      default: return <Clock className="h-4 w-4 text-gray-400" />; // Fallback for null/undefined
    }
  };

  const getReviewStatusText = (status: string | null | undefined) => {
    switch (status) {
      case 'approved': return 'Approved';
      case 'rejected': return 'Rejected';
      case 'pending': return 'Pending Review';
      default: return 'Status Unknown';
    }
  };

  const getSafeConfidence = (confidence: number | null | undefined): number => {
    return typeof confidence === 'number' && !isNaN(confidence) ? confidence : 0;
  };

  const getSafeAnalysisText = (text: string | null | undefined): string => {
    return text && typeof text === 'string' ? text : 'No analysis text available';
  };

  // Helper functions for enhanced dashboard
  const getEquipmentById = (equipmentId: number, equipmentType: EquipmentType) => {
    return allEquipment.find(eq => 
      eq.equipmentId === equipmentId && eq.equipmentType === equipmentType
    );
  };

  const navigateToEquipment = (equipmentType: EquipmentType) => {
    // Navigate to the equipment tab in the current building
    const tabMapping = {
      'ahu': 'air-handling-units',
      'pump': 'pump-systems', 
      'cooling': 'cooling-systems',
      'heating': 'heating-systems',
      'zone': 'zone-controls'
    };
    
    // Trigger a tab change by dispatching a custom event
    const customEvent = new CustomEvent('changeTab', { 
      detail: { tab: tabMapping[equipmentType] }
    });
    window.dispatchEvent(customEvent);
  };

  const getConfidenceBadgeVariant = (confidence: number) => {
    if (confidence >= 80) return 'default';
    if (confidence >= 60) return 'secondary';
    return 'destructive';
  };

  const formatAnalysisDate = (date: Date | null | string) => {
    if (!date) return 'Unknown date';
    const now = new Date();
    const diffMs = now.getTime() - new Date(date).getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return `Today at ${new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    } else if (diffDays === 1) {
      return `Yesterday at ${new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return new Date(date).toLocaleDateString();
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Loading BMS analyses...</span>
        </div>
        {/* Loading skeleton for dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="pt-6">
                <div className="h-8 bg-gray-200 rounded animate-pulse mb-2" />
                <div className="h-4 bg-gray-200 rounded animate-pulse" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="bms-analysis-section">
      {/* Dashboard Header & Statistics */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Brain className="h-7 w-7 text-primary-600" />
              BMS Analysis Dashboard
            </h2>
            <p className="text-gray-600 mt-1">
              Comprehensive analysis history and equipment insights
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant={viewMode === 'timeline' ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleViewModeChange('timeline')}
              data-testid="timeline-view-button"
            >
              <List className="h-4 w-4 mr-1" />
              Timeline
            </Button>
            <Button
              variant={viewMode === 'grid' ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleViewModeChange('grid')}
              data-testid="grid-view-button"
            >
              <BarChart3 className="h-4 w-4 mr-1" />
              Grid
            </Button>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Analyses</p>
                  <p className="text-2xl font-bold text-gray-900">{dashboardStats.total}</p>
                </div>
                <Activity className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Pending Review</p>
                  <p className="text-2xl font-bold text-yellow-600">{dashboardStats.pending}</p>
                </div>
                <Clock className="h-8 w-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Approved</p>
                  <p className="text-2xl font-bold text-green-600">{dashboardStats.approved}</p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Rejected</p>
                  <p className="text-2xl font-bold text-red-600">{dashboardStats.rejected}</p>
                </div>
                <XCircle className="h-8 w-8 text-red-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Critical Issues</p>
                  <p className="text-2xl font-bold text-red-600">{dashboardStats.criticalIssues}</p>
                </div>
                <AlertTriangle className="h-8 w-8 text-red-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Search & Filter
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search analyses..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="search-analyses"
              />
            </div>
            
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger data-testid="filter-status">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={filterEquipmentType} onValueChange={setFilterEquipmentType}>
              <SelectTrigger data-testid="filter-equipment-type">
                <SelectValue placeholder="Filter by equipment" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Equipment</SelectItem>
                <SelectItem value="ahu">Air Handling Units</SelectItem>
                <SelectItem value="pump">Pumps</SelectItem>
                <SelectItem value="cooling">Cooling Systems</SelectItem>
                <SelectItem value="heating">Heating Systems</SelectItem>
                <SelectItem value="zone">Zone Controls</SelectItem>
              </SelectContent>
            </Select>
            
            <div className="text-sm text-gray-600 flex items-center justify-center">
              Showing {filteredAnalyses.length} of {analyses?.length || 0} analyses
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content Tabs */}
      <Tabs defaultValue="analyses" className="space-y-4">
        <TabsList>
          <TabsTrigger value="analyses">Analysis History</TabsTrigger>
          <TabsTrigger value="upload">Upload New Analysis</TabsTrigger>
        </TabsList>
        
        <TabsContent value="analyses" className="space-y-4">
          {filteredAnalyses.length > 0 ? (
            viewMode === 'timeline' ? (
              // Timeline View
              <div className="space-y-4">
                {filteredAnalyses.map((analysis, index) => (
                  <Card key={analysis.id} className="relative" data-testid={`analysis-${analysis.id}`}>
                    {/* Timeline line */}
                    {index < filteredAnalyses.length - 1 && (
                      <div className="absolute left-6 top-16 w-0.5 h-full bg-gray-200 z-0" />
                    )}
                    
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                          {/* Timeline dot */}
                          <div className="relative z-10">
                            <div className={`w-3 h-3 rounded-full mt-2 ${
                              analysis.reviewStatus === 'approved' ? 'bg-green-500' :
                              analysis.reviewStatus === 'rejected' ? 'bg-red-500' : 'bg-yellow-500'
                            }`} />
                          </div>
                          
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <CardTitle className="text-lg">Analysis #{analysis.id}</CardTitle>
                              {getReviewStatusIcon(analysis.reviewStatus)}
                              <Badge variant={getConfidenceBadgeVariant(getSafeConfidence(analysis.confidence))}>
                                {getSafeConfidence(analysis.confidence)}% Confidence
                              </Badge>
                            </div>
                            
                            <CardDescription className="flex items-center gap-4">
                              <span className="flex items-center gap-1">
                                <Calendar className="h-4 w-4" />
                                {formatAnalysisDate(analysis.createdAt)}
                              </span>
                              
                              {analysis.assignedEquipmentType && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => navigateToEquipment(analysis.assignedEquipmentType!)}
                                  className="text-blue-600 hover:text-blue-800 p-0 h-auto"
                                  data-testid={`equipment-link-${analysis.id}`}
                                >
                                  <ExternalLink className="h-3 w-3 mr-1" />
                                  {analysis.assignedEquipmentType?.toUpperCase()} #{analysis.assignedEquipmentId}
                                </Button>
                              )}
                            </CardDescription>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="outline" size="sm" data-testid={`view-analysis-${analysis.id}`}>
                                <Eye className="h-4 w-4 mr-1" />
                                View Details
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                              <DialogHeader>
                                <DialogTitle>Analysis #{analysis.id} - Detailed View</DialogTitle>
                                <DialogDescription>
                                  Complete analysis results and equipment data
                                </DialogDescription>
                              </DialogHeader>
                              
                              <ScrollArea className="h-[70vh] pr-4">
                                <div className="space-y-6">
                                  {/* Analysis Summary */}
                                  <div>
                                    <h4 className="font-medium mb-2 flex items-center gap-2">
                                      <Brain className="h-4 w-4 text-blue-500" />
                                      AI Analysis Summary
                                    </h4>
                                    <p className="text-sm text-gray-700 bg-gray-50 p-4 rounded-md leading-relaxed">
                                      {getSafeAnalysisText(analysis.analysisText)}
                                    </p>
                                  </div>

                                  {/* Assigned Equipment with Navigation */}
                                  {analysis.assignedEquipmentId && analysis.assignedEquipmentType && (
                                    <div>
                                      <h4 className="font-medium mb-2 flex items-center gap-2">
                                        <Settings className="h-4 w-4 text-blue-500" />
                                        Assigned Equipment
                                      </h4>
                                      <div className="p-4 bg-blue-50 border border-blue-200 rounded-md">
                                        <div className="flex items-center justify-between">
                                          <div className="flex items-center gap-2">
                                            <Badge variant="outline" className="border-blue-500 text-blue-700">
                                              {analysis.assignedEquipmentType.toUpperCase()}
                                            </Badge>
                                            <span className="font-medium">
                                              {getEquipmentById(analysis.assignedEquipmentId, analysis.assignedEquipmentType)?.displayName || 
                                               `${analysis.assignedEquipmentType.toUpperCase()} #${analysis.assignedEquipmentId}`}
                                            </span>
                                          </div>
                                          <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => navigateToEquipment(analysis.assignedEquipmentType!)}
                                            data-testid={`navigate-to-equipment-${analysis.id}`}
                                          >
                                            <ExternalLink className="h-4 w-4 mr-1" />
                                            View Equipment
                                          </Button>
                                        </div>
                                        {getEquipmentById(analysis.assignedEquipmentId, analysis.assignedEquipmentType)?.location && (
                                          <p className="text-sm text-blue-700 mt-2">
                                            Location: {getEquipmentById(analysis.assignedEquipmentId, analysis.assignedEquipmentType)?.location}
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                  )}

                                  {/* Equipment Matches */}
                                  {analysis.equipmentMatches && Array.isArray(analysis.equipmentMatches) && analysis.equipmentMatches.length > 0 && (
                                    <div>
                                      <h4 className="font-medium mb-2">Equipment Identified</h4>
                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        {analysis.equipmentMatches.map((match, index) => (
                                          <div key={index} className="p-3 bg-blue-50 rounded-md border border-blue-200">
                                            <div className="flex items-center justify-between mb-2">
                                              <span className="font-medium">{match.equipmentId}</span>
                                              <Badge variant="outline">{match.confidence}%</Badge>
                                            </div>
                                            <div className="text-sm text-gray-600 mb-1">
                                              Type: {match.equipmentType?.toUpperCase()}
                                            </div>
                                            {match.location && (
                                              <div className="text-xs text-gray-500">
                                                Location: {match.location}
                                              </div>
                                            )}
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}

                                  {/* Detected Issues */}
                                  {analysis.detectedIssues && Array.isArray(analysis.detectedIssues) && analysis.detectedIssues.length > 0 && (
                                    <div>
                                      <h4 className="font-medium mb-2 flex items-center gap-2">
                                        <AlertTriangle className="h-4 w-4 text-orange-500" />
                                        Detected Issues ({analysis.detectedIssues.length})
                                      </h4>
                                      <div className="space-y-3">
                                        {analysis.detectedIssues.map((issue: any, index: number) => (
                                          <div key={index} className="p-4 border rounded-md">
                                            <div className="flex items-center justify-between mb-2">
                                              <span className="font-medium">{issue.equipmentId || 'Unknown Equipment'}</span>
                                              <Badge className={getSeverityColor(issue.severity)}>
                                                {issue.severity}
                                              </Badge>
                                            </div>
                                            <p className="text-sm text-gray-700 mb-2">{issue.description}</p>
                                            {issue.recommendation && (
                                              <div className="text-sm text-blue-700 bg-blue-50 p-3 rounded border border-blue-200">
                                                <strong>Recommendation:</strong> {issue.recommendation}
                                              </div>
                                            )}
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}

                                  {/* Operational Data */}
                                  {analysis.operationalData && Array.isArray(analysis.operationalData) && analysis.operationalData.length > 0 && (
                                    <div>
                                      <h4 className="font-medium mb-2">Operational Data ({analysis.operationalData.length} readings)</h4>
                                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                        {analysis.operationalData.map((data: any, index: number) => (
                                          <div key={index} className="p-3 border rounded-md bg-white">
                                            <div className="font-medium text-sm mb-1">{data.equipmentId}</div>
                                            <div className="text-sm text-gray-600 mb-2">{data.parameter}</div>
                                            <div className="flex items-center justify-between">
                                              <span className="font-medium text-lg">
                                                {data.value} {data.unit && <span className="text-sm text-gray-500">{data.unit}</span>}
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
                                  {analysis.alarmData && Array.isArray(analysis.alarmData) && analysis.alarmData.length > 0 && (
                                    <div>
                                      <h4 className="font-medium mb-2 flex items-center gap-2">
                                        <AlertCircle className="h-4 w-4 text-red-500" />
                                        Alarms ({analysis.alarmData.length})
                                      </h4>
                                      <div className="space-y-3">
                                        {analysis.alarmData.map((alarm: any, index: number) => (
                                          <div key={index} className="p-3 border rounded-md bg-white">
                                            <div className="flex items-center justify-between mb-2">
                                              <span className="font-medium">{alarm.equipmentId}</span>
                                              <div className="flex items-center gap-2">
                                                <Badge className={getSeverityColor(alarm.severity)}>
                                                  {alarm.severity}
                                                </Badge>
                                                {alarm.active && (
                                                  <Badge variant="destructive" className="animate-pulse">
                                                    Active
                                                  </Badge>
                                                )}
                                              </div>
                                            </div>
                                            <div className="text-sm text-gray-600 mb-1">
                                              Type: {alarm.alarmType}
                                            </div>
                                            <div className="text-sm text-gray-700">
                                              {alarm.description}
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}

                                  {/* Review Notes */}
                                  {analysis.reviewNotes && (
                                    <div>
                                      <h4 className="font-medium mb-2">Review Notes</h4>
                                      <p className="text-sm text-gray-700 bg-gray-50 p-4 rounded-md">
                                        {analysis.reviewNotes}
                                      </p>
                                    </div>
                                  )}
                                </div>
                              </ScrollArea>
                            </DialogContent>
                          </Dialog>
                          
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
                    </CardHeader>
                    
                    <CardContent>
                      <div className="ml-7 space-y-3">
                        <p className="text-sm text-gray-700 line-clamp-3">
                          {getSafeAnalysisText(analysis.analysisText)}
                        </p>
                        
                        {/* Quick stats */}
                        <div className="flex flex-wrap gap-2">
                          {analysis.detectedIssues && Array.isArray(analysis.detectedIssues) && analysis.detectedIssues.length > 0 && (
                            <Badge variant="outline" className="text-orange-600 border-orange-300">
                              {analysis.detectedIssues.length} Issues
                            </Badge>
                          )}
                          {analysis.operationalData && Array.isArray(analysis.operationalData) && analysis.operationalData.length > 0 && (
                            <Badge variant="outline" className="text-blue-600 border-blue-300">
                              {analysis.operationalData.length} Data Points
                            </Badge>
                          )}
                          {analysis.alarmData && Array.isArray(analysis.alarmData) && analysis.alarmData.length > 0 && (
                            <Badge variant="outline" className="text-red-600 border-red-300">
                              {analysis.alarmData.length} Alarms
                            </Badge>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              // Grid View
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredAnalyses.map((analysis) => (
                  <Card key={analysis.id} className="h-fit" data-testid={`analysis-card-${analysis.id}`}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base">Analysis #{analysis.id}</CardTitle>
                        {getReviewStatusIcon(analysis.reviewStatus)}
                      </div>
                      <CardDescription>
                        {formatAnalysisDate(analysis.createdAt)}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <Badge variant={getConfidenceBadgeVariant(analysis.confidence)}>
                        {analysis.confidence}% Confidence
                      </Badge>
                      
                      {analysis.assignedEquipmentType && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigateToEquipment(analysis.assignedEquipmentType!)}
                          className="text-blue-600 hover:text-blue-800 w-full justify-start p-0"
                        >
                          <ExternalLink className="h-3 w-3 mr-1" />
                          {analysis.assignedEquipmentType?.toUpperCase()} #{analysis.assignedEquipmentId}
                        </Button>
                      )}
                      
                      <p className="text-sm text-gray-700 line-clamp-3">
                        {getSafeAnalysisText(analysis.analysisText)}
                      </p>
                      
                      <div className="flex items-center justify-between pt-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm">
                              <Eye className="h-4 w-4 mr-1" />
                              View
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                            <DialogHeader>
                              <DialogTitle>Analysis #{analysis.id} - Detailed View</DialogTitle>
                            </DialogHeader>
                            <ScrollArea className="h-[70vh] pr-4">
                              <p className="text-sm">{getSafeAnalysisText(analysis.analysisText)}</p>
                            </ScrollArea>
                          </DialogContent>
                        </Dialog>
                        
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteAnalysis(analysis.id)}
                          disabled={deletingAnalysisId === analysis.id}
                          className="text-red-600 hover:text-red-700"
                        >
                          {deletingAnalysisId === analysis.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )
          ) : (
            // No filtered results
            <Card>
              <CardContent className="pt-12 pb-12">
                <div className="text-center">
                  <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No analyses found</h3>
                  <p className="text-gray-600 mb-4">
                    {searchTerm || filterStatus !== 'all' || filterEquipmentType !== 'all' 
                      ? 'Try adjusting your search or filter criteria.'
                      : 'Upload your first BMS screenshot to start analyzing your building\'s operational data.'
                    }
                  </p>
                  {(searchTerm || filterStatus !== 'all' || filterEquipmentType !== 'all') && (
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        setSearchTerm('');
                        setFilterStatus('all');
                        setFilterEquipmentType('all');
                      }}
                    >
                      Clear Filters
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
        
        <TabsContent value="upload">
          {/* Upload Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Upload New BMS Screenshot
              </CardTitle>
              <CardDescription>
                Upload a screenshot from your Building Management System to automatically analyze equipment and detect issues.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Supported formats: JPG, PNG, GIF, BMP, WebP. Maximum file size: 10MB.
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
                  <div className="flex items-center gap-2 p-3 bg-green-50 rounded-md border border-green-200">
                    <FileImage className="h-5 w-5 text-green-600" />
                    <div className="flex-1">
                      <span className="text-sm font-medium text-green-800">{selectedFile.name}</span>
                      <div className="text-xs text-green-600">
                        {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                      </div>
                    </div>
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
                    rows={3}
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
                          {equipment.location && (
                            <span className="text-gray-500 ml-2">({equipment.location})</span>
                          )}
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
                  size="lg"
                  data-testid="upload-analyze-button"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Analyzing Screenshot...
                    </>
                  ) : (
                    <>
                      <Upload className="mr-2 h-5 w-5" />
                      Upload & Analyze Screenshot
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default BMSAnalysisDetail;
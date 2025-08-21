import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Upload, FileText, FileSpreadsheet, CheckCircle, AlertCircle, Wrench, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface ParsedEquipment {
  ahus: any[];
  pumps: any[];
  coolingSystems: any[];
  heatingSystems: any[];
  errors: string[];
}

interface EquipmentImportProps {
  buildingId?: number;
  onClose?: () => void;
}

const EquipmentImport = ({ buildingId, onClose }: EquipmentImportProps) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [files, setFiles] = useState<File[]>([]);
  const [parsedEquipment, setParsedEquipment] = useState<ParsedEquipment | null>(null);
  const [parsing, setParsing] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importProgress, setImportProgress] = useState(0);
  const [selectedEquipment, setSelectedEquipment] = useState({
    ahus: [] as number[],
    pumps: [] as number[],
    coolingSystems: [] as number[],
    heatingSystems: [] as number[]
  });

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files || []);
    if (selectedFiles.length === 0) return;

    // Validate file types
    const invalidFiles = selectedFiles.filter(file => {
      const fileName = file.name.toLowerCase();
      return !fileName.endsWith('.pdf') && !fileName.endsWith('.xlsx') && !fileName.endsWith('.xls') && !fileName.endsWith('.csv');
    });

    if (invalidFiles.length > 0) {
      toast({
        title: "Invalid file type(s)",
        description: `Please select only PDF, Excel (.xlsx, .xls) or CSV files. Invalid: ${invalidFiles.map(f => f.name).join(', ')}`,
        variant: "destructive"
      });
      return;
    }

    setFiles(selectedFiles);
    setParsedEquipment(null);
    setSelectedEquipment({ ahus: [], pumps: [], coolingSystems: [], heatingSystems: [] });
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const parseFiles = async () => {
    if (files.length === 0) return;

    setParsing(true);
    try {
      let allEquipment: ParsedEquipment = {
        ahus: [],
        pumps: [],
        coolingSystems: [],
        heatingSystems: [],
        errors: []
      };

      // Process each file individually
      for (const file of files) {
        const formData = new FormData();
        const fileName = file.name.toLowerCase();
        const isExcel = fileName.endsWith('.xlsx') || fileName.endsWith('.xls') || fileName.endsWith('.csv');
        
        formData.append('file', file);

        const endpoint = isExcel ? '/api/equipment/parse-excel' : '/api/equipment/parse-pdf';
        const response = await fetch(endpoint, {
          method: 'POST',
          body: formData
        });

        const result: ParsedEquipment = await response.json();
        
        // Combine results from all files
        allEquipment.ahus.push(...result.ahus);
        allEquipment.pumps.push(...result.pumps);
        allEquipment.coolingSystems.push(...result.coolingSystems);
        allEquipment.heatingSystems.push(...result.heatingSystems);
        allEquipment.errors.push(...result.errors.map(err => `${file.name}: ${err}`));
      }

      setParsedEquipment(allEquipment);

      // Auto-select all equipment
      setSelectedEquipment({
        ahus: allEquipment.ahus.map((_: any, index: number) => index),
        pumps: allEquipment.pumps.map((_: any, index: number) => index),
        coolingSystems: allEquipment.coolingSystems.map((_: any, index: number) => index),
        heatingSystems: allEquipment.heatingSystems.map((_: any, index: number) => index)
      });

      if (allEquipment.errors.length > 0) {
        toast({
          title: "Parsing completed with warnings",
          description: `Found ${allEquipment.ahus.length + allEquipment.pumps.length + allEquipment.coolingSystems.length + allEquipment.heatingSystems.length} equipment items from ${files.length} files, but encountered ${allEquipment.errors.length} errors.`,
          variant: "destructive"
        });
      } else {
        toast({
          title: "Files parsed successfully",
          description: `Found ${allEquipment.ahus.length + allEquipment.pumps.length + allEquipment.coolingSystems.length + allEquipment.heatingSystems.length} equipment items from ${files.length} files.`,
        });
      }
    } catch (error) {
      console.error('Error parsing files:', error);
      toast({
        title: "Error parsing files",
        description: "There was an error parsing the files. Please try again.",
        variant: "destructive"
      });
    } finally {
      setParsing(false);
    }
  };

  const toggleEquipmentSelection = (type: keyof typeof selectedEquipment, index: number) => {
    setSelectedEquipment(prev => ({
      ...prev,
      [type]: prev[type].includes(index)
        ? prev[type].filter(i => i !== index)
        : [...prev[type], index]
    }));
  };

  const importEquipmentMutation = useMutation({
    mutationFn: async () => {
      if (!parsedEquipment || !buildingId) return;

      setImporting(true);
      setImportProgress(0);

      const equipmentToImport = {
        ahus: selectedEquipment.ahus.map(index => ({ ...parsedEquipment.ahus[index], buildingId })),
        pumps: selectedEquipment.pumps.map(index => ({ ...parsedEquipment.pumps[index], buildingId })),
        coolingSystems: selectedEquipment.coolingSystems.map(index => ({ ...parsedEquipment.coolingSystems[index], buildingId })),
        heatingSystems: selectedEquipment.heatingSystems.map(index => ({ ...parsedEquipment.heatingSystems[index], buildingId }))
      };

      const totalEquipment = equipmentToImport.ahus.length + equipmentToImport.pumps.length + 
                           equipmentToImport.coolingSystems.length + equipmentToImport.heatingSystems.length;
      let imported = 0;

      const results = { added: 0, errors: 0 };

      // Import AHUs
      for (const ahu of equipmentToImport.ahus) {
        try {
          await apiRequest("POST", "/api/ahus", ahu);
          results.added++;
        } catch (error) {
          results.errors++;
        }
        imported++;
        setImportProgress(Math.round((imported / totalEquipment) * 100));
      }

      // Import Pumps
      for (const pump of equipmentToImport.pumps) {
        try {
          await apiRequest("POST", "/api/pumps", pump);
          results.added++;
        } catch (error) {
          results.errors++;
        }
        imported++;
        setImportProgress(Math.round((imported / totalEquipment) * 100));
      }

      // Import Cooling Systems
      for (const cooling of equipmentToImport.coolingSystems) {
        try {
          await apiRequest("POST", "/api/cooling-systems", cooling);
          results.added++;
        } catch (error) {
          results.errors++;
        }
        imported++;
        setImportProgress(Math.round((imported / totalEquipment) * 100));
      }

      // Import Heating Systems
      for (const heating of equipmentToImport.heatingSystems) {
        try {
          await apiRequest("POST", "/api/heating-systems", heating);
          results.added++;
        } catch (error) {
          results.errors++;
        }
        imported++;
        setImportProgress(Math.round((imported / totalEquipment) * 100));
      }

      return results;
    },
    onSuccess: (results) => {
      if (buildingId) {
        queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/ahus`] });
        queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/pumps`] });
        queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/cooling-systems`] });
        queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/heating-systems`] });
      }
      
      setImporting(false);
      setImportProgress(0);
      
      toast({
        title: "Import completed",
        description: `Added: ${results?.added || 0}, Errors: ${results?.errors || 0}`
      });

      onClose?.();
    },
    onError: (error) => {
      setImporting(false);
      setImportProgress(0);
      toast({
        title: "Import failed",
        description: (error as Error).message,
        variant: "destructive"
      });
    }
  });

  const getEquipmentIcon = (type: string) => {
    switch (type) {
      case 'ahus': return <Activity className="h-4 w-4" />;
      case 'pumps': return <Wrench className="h-4 w-4" />;
      case 'coolingSystems': return <Activity className="h-4 w-4 text-blue-500" />;
      case 'heatingSystems': return <Activity className="h-4 w-4 text-red-500" />;
      default: return <Wrench className="h-4 w-4" />;
    }
  };

  const renderEquipmentList = (equipment: any[], type: keyof typeof selectedEquipment, title: string) => (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="font-medium flex items-center gap-2">
          {getEquipmentIcon(type)}
          {title} ({equipment.length})
        </h4>
        <div className="space-x-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setSelectedEquipment(prev => ({
              ...prev,
              [type]: equipment.map((_, index) => index)
            }))}
          >
            Select All
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setSelectedEquipment(prev => ({
              ...prev,
              [type]: []
            }))}
          >
            Clear
          </Button>
        </div>
      </div>

      <div className="space-y-2 max-h-60 overflow-y-auto">
        {equipment.map((item, index) => (
          <div
            key={index}
            className={`p-3 border rounded-lg cursor-pointer transition-colors ${
              selectedEquipment[type].includes(index)
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
            onClick={() => toggleEquipmentSelection(type, index)}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="font-medium">{item.ahuId || item.equipmentId || `${title.slice(0, -1)} ${index + 1}`}</div>
                <div className="text-sm text-gray-600">{item.location}</div>
                <div className="text-sm text-gray-500">{item.manufacturer} {item.model}</div>
                {item.description && (
                  <div className="text-xs text-gray-400 mt-1 line-clamp-2">{item.description}</div>
                )}
              </div>
              <div className="text-right text-sm">
                {item.yearInstalled && <div className="text-gray-600">{item.yearInstalled}</div>}
                {item.condition && <Badge variant="outline">{item.condition}</Badge>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <Card className="w-full max-w-6xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5" />
          Equipment Import
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        
        {/* File Upload */}
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="equipment-file">Upload Equipment Files (PDF, Excel, or CSV)</Label>
            <Input
              id="equipment-file"
              type="file"
              accept=".pdf,.xlsx,.xls,.csv"
              onChange={handleFileChange}
              multiple
              className="cursor-pointer"
            />
            <p className="text-sm text-muted-foreground">
              Upload multiple PDF, Excel, or CSV files containing equipment information. The system will combine all data and automatically detect HVAC equipment details.
            </p>
          </div>

          {files.length > 0 && (
            <div className="space-y-3">
              <div className="space-y-2">
                {files.map((file, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <div className="font-medium">{file.name}</div>
                      <div className="text-sm text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeFile(index)}
                      disabled={parsing}
                    >
                      Remove
                    </Button>
                  </div>
                ))}
              </div>
              <Button onClick={parseFiles} disabled={parsing} className="w-full">
                {parsing ? "Parsing Files..." : `Parse ${files.length} File${files.length > 1 ? 's' : ''}`}
              </Button>
            </div>
          )}
        </div>

        {/* Parse Errors */}
        {parsedEquipment?.errors && parsedEquipment.errors.length > 0 && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <div className="font-medium">Parsing Warnings:</div>
              <ul className="list-disc list-inside mt-2 text-sm max-h-32 overflow-y-auto">
                {parsedEquipment.errors.slice(0, 10).map((error, index) => (
                  <li key={index}>{error}</li>
                ))}
                {parsedEquipment.errors.length > 10 && (
                  <li>... and {parsedEquipment.errors.length - 10} more warnings</li>
                )}
              </ul>
            </AlertDescription>
          </Alert>
        )}

        {/* Parsed Equipment */}
        {parsedEquipment && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-medium">
                Extracted Equipment ({
                  (selectedEquipment.ahus.length +
                   selectedEquipment.pumps.length +
                   selectedEquipment.coolingSystems.length +
                   selectedEquipment.heatingSystems.length)
                } selected)
              </h3>
              <Button 
                onClick={() => importEquipmentMutation.mutate()}
                disabled={importing || !buildingId}
                className="flex items-center gap-2"
              >
                <Upload className="h-4 w-4" />
                {importing ? "Importing..." : "Import Selected Equipment"}
              </Button>
            </div>

            {!buildingId && (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Please select a building first to import equipment.
                </AlertDescription>
              </Alert>
            )}

            {/* Import Progress */}
            {importing && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Importing equipment...</span>
                  <span>{importProgress}%</span>
                </div>
                <Progress value={importProgress} className="w-full" />
              </div>
            )}

            {/* Equipment Tabs */}
            <Tabs defaultValue="ahus" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="ahus">
                  AHUs ({parsedEquipment.ahus.length})
                </TabsTrigger>
                <TabsTrigger value="pumps">
                  Pumps ({parsedEquipment.pumps.length})
                </TabsTrigger>
                <TabsTrigger value="cooling">
                  Cooling ({parsedEquipment.coolingSystems.length})
                </TabsTrigger>
                <TabsTrigger value="heating">
                  Heating ({parsedEquipment.heatingSystems.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="ahus" className="mt-4">
                {renderEquipmentList(parsedEquipment.ahus, 'ahus', 'Air Handling Units')}
              </TabsContent>

              <TabsContent value="pumps" className="mt-4">
                {renderEquipmentList(parsedEquipment.pumps, 'pumps', 'Pumps')}
              </TabsContent>

              <TabsContent value="cooling" className="mt-4">
                {renderEquipmentList(parsedEquipment.coolingSystems, 'coolingSystems', 'Cooling Systems')}
              </TabsContent>

              <TabsContent value="heating" className="mt-4">
                {renderEquipmentList(parsedEquipment.heatingSystems, 'heatingSystems', 'Heating Systems')}
              </TabsContent>
            </Tabs>
          </div>
        )}

        {/* Instructions */}
        <Alert>
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>
            <div className="font-medium">Import Instructions:</div>
            <ul className="list-disc list-inside mt-2 text-sm space-y-1">
              <li><strong>Excel files:</strong> Equipment lists with columns like ID, Description, Type, Location, Manufacturer</li>
              <li><strong>PDF files:</strong> Facility condition assessments (FCA), equipment schedules, or maintenance reports</li>
              <li>The system automatically detects HVAC equipment including AHUs, pumps, chillers, and boilers</li>
              <li>Review extracted equipment and select which items to import</li>
              <li>Equipment will be associated with the selected building</li>
            </ul>
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
};

export default EquipmentImport;
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Download, Trash2, FileText, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DocumentAttachment } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface DocumentDetailProps {
  buildingId: number;
}

const DocumentDetail = ({ buildingId }: DocumentDetailProps) => {
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadCategory, setUploadCategory] = useState<string>("");
  const [uploadDescription, setUploadDescription] = useState<string>("");
  
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const { data: documents, isLoading } = useQuery<DocumentAttachment[]>({
    queryKey: [`/api/buildings/${buildingId}/documents`],
    enabled: buildingId > 0
  });
  
  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await fetch(`/api/buildings/${buildingId}/documents/upload`, {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) throw new Error('Upload failed');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/documents`] });
      setIsUploadDialogOpen(false);
      setUploadFile(null);
      setUploadCategory("");
      setUploadDescription("");
      toast({
        title: "Document uploaded successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error uploading document",
        description: (error as Error).message,
        variant: "destructive",
      });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (documentId: number) => {
      return apiRequest("DELETE", `/api/documents/${documentId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/documents`] });
      toast({
        title: "Document deleted successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error deleting document",
        description: (error as Error).message,
        variant: "destructive",
      });
    }
  });

  const handleUpload = async () => {
    if (!uploadFile || !uploadCategory) return;

    const formData = new FormData();
    formData.append('file', uploadFile);
    formData.append('category', uploadCategory);
    formData.append('description', uploadDescription);

    uploadMutation.mutate(formData);
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'control_drawings': return 'bg-blue-100 text-blue-800';
      case 'specifications': return 'bg-green-100 text-green-800';
      case 'manuals': return 'bg-purple-100 text-purple-800';
      case 'photos': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'control_drawings': return 'Control Drawings';
      case 'specifications': return 'Specifications';
      case 'manuals': return 'Manuals';
      case 'photos': return 'Photos';
      default: return 'Other';
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-xl font-semibold text-neutral-900">
          Document Attachments
        </CardTitle>
        <div className="flex items-center justify-between mt-2">
          <CardDescription>{documents?.length || 0} documents uploaded</CardDescription>
          <Button 
            size="sm"
            className="bg-blue-600 hover:bg-blue-700 text-white"
            onClick={() => setIsUploadDialogOpen(true)}
          >
            <Plus className="h-4 w-4 mr-1" />
            Upload Document
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        {isLoading ? (
          <Skeleton className="h-64 w-full" />
        ) : documents && documents.length > 0 ? (
          <div className="space-y-4">
            {documents.map((document) => (
              <div key={document.id} className="bg-neutral-50 rounded-lg p-4 border border-neutral-200">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                  <div className="flex items-start space-x-3">
                    <FileText className="h-6 w-6 text-primary-500 mt-1" />
                    <div>
                      <h4 className="text-lg font-medium text-neutral-900">{document.originalName}</h4>
                      {document.description && (
                        <p className="text-sm text-neutral-600 mt-1">{document.description}</p>
                      )}
                      <div className="flex items-center space-x-4 mt-2">
                        <Badge className={getCategoryColor(document.category)}>
                          {getCategoryLabel(document.category)}
                        </Badge>
                        <span className="text-sm text-neutral-500">
                          {formatFileSize(document.fileSize)}
                        </span>
                        <span className="text-sm text-neutral-500">
                          {new Date(document.uploadedAt!).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-2 md:mt-0 flex items-center space-x-2">
                    <Button 
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(`/api/documents/${document.id}/download`, '_blank')}
                    >
                      <Download className="h-4 w-4 mr-1" />
                      Download
                    </Button>
                    <Button 
                      variant="outline"
                      size="sm"
                      onClick={() => deleteMutation.mutate(document.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
            
            {/* Add another document button */}
            <div className="mt-6 pt-4 border-t border-gray-200">
              <Button 
                variant="outline"
                onClick={() => setIsUploadDialogOpen(true)}
                className="w-full"
              >
                <Plus className="h-4 w-4 mr-2" />
                Upload Another Document
              </Button>
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <FileText className="h-12 w-12 text-neutral-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-neutral-900 mb-2">No documents uploaded</h3>
            <p className="text-neutral-500 mb-4">Upload control drawings, specifications, manuals, and other documents.</p>
            <Button onClick={() => setIsUploadDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-1" />
              Upload First Document
            </Button>
          </div>
        )}
      </CardContent>

      {/* Upload Dialog */}
      <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Upload Document</DialogTitle>
            <DialogDescription>
              Add a new document to this building profile.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="file">Select File</Label>
              <Input
                id="file"
                type="file"
                onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.dwg,.dxf"
              />
            </div>
            <div>
              <Label htmlFor="category">Category</Label>
              <Select value={uploadCategory} onValueChange={setUploadCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="control_drawings">Control Drawings</SelectItem>
                  <SelectItem value="specifications">Specifications</SelectItem>
                  <SelectItem value="manuals">Manuals</SelectItem>
                  <SelectItem value="photos">Photos</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea
                id="description"
                value={uploadDescription}
                onChange={(e) => setUploadDescription(e.target.value)}
                placeholder="Brief description of the document..."
                rows={3}
              />
            </div>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setIsUploadDialogOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleUpload}
                disabled={!uploadFile || !uploadCategory || uploadMutation.isPending}
              >
                <Upload className="h-4 w-4 mr-1" />
                {uploadMutation.isPending ? 'Uploading...' : 'Upload'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default DocumentDetail;
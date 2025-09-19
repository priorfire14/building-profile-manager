import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Send, RotateCcw, Lock, FileText, Bot, User, Cpu, Database, Paperclip, Upload, X } from "lucide-react";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  citations?: Citation[];
}

interface Citation {
  filename: string;
  pageRange: string;
  preview: string;
}

interface ChatResponse {
  answer: string;
  citations: Citation[];
  hasContext: boolean;
  chunksFound?: number;
  equipmentAdded?: {
    ahus: number;
    pumps: number;
    coolingSystems: number;
    heatingSystems: number;
    total: number;
  };
  dataSource?: string;
}

interface ChatTabProps {
  buildingId: number;
  buildingName: string;
}

export function ChatTab({ buildingId, buildingName }: ChatTabProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [useLocalChat, setUseLocalChat] = useState(true); // Default to local chat
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [showFileUpload, setShowFileUpload] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get chat stats
  const { data: chatStats } = useQuery({
    queryKey: [`/api/buildings/${buildingId}/chat/stats`],
    enabled: !!buildingId,
  });

  // Chat mutation
  const chatMutation = useMutation({
    mutationFn: async (message: string): Promise<ChatResponse> => {
      const conversationHistory = messages.map(msg => ({
        role: msg.role,
        content: msg.content
      }));

      const response = await fetch(`/api/buildings/${buildingId}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          message, 
          conversationHistory,
          useLocalChat 
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to send message");
      }

      return response.json();
    },
    onSuccess: (data) => {
      const assistantMessage: ChatMessage = {
        role: "assistant",
        content: data.answer,
        timestamp: new Date(),
        citations: data.citations,
      };
      setMessages(prev => [...prev, assistantMessage]);
      setInputMessage("");
    },
    onError: (error) => {
      toast({
        title: "Chat Error",
        description: (error as Error).message,
        variant: "destructive",
      });
    },
    onSettled: () => {
      setIsLoading(false);
    },
  });

  // File upload chat mutation
  const fileUploadMutation = useMutation({
    mutationFn: async ({ file, message }: { file: File; message: string }): Promise<ChatResponse> => {
      const formData = new FormData();
      formData.append('file', file);
      if (message.trim()) {
        formData.append('message', message);
      }

      const response = await fetch(`/api/buildings/${buildingId}/chat/upload`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to upload file");
      }

      return response.json();
    },
    onSuccess: (data) => {
      const assistantMessage: ChatMessage = {
        role: "assistant",
        content: data.answer,
        timestamp: new Date(),
        citations: data.citations,
      };
      setMessages(prev => [...prev, assistantMessage]);
      setInputMessage("");
      setAttachedFile(null);
      setShowFileUpload(false);
      
      // Invalidate equipment queries to refresh tabs if equipment was added
      if (data.equipmentAdded && data.equipmentAdded.total > 0) {
        queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/ahus`] });
        queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/pumps`] });
        queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/cooling-systems`] });
        queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/heating-systems`] });
        
        toast({
          title: "Equipment Added",
          description: `Successfully added ${data.equipmentAdded.total} equipment items to the building.`,
        });
      }
    },
    onError: (error) => {
      toast({
        title: "Upload Error",
        description: (error as Error).message,
        variant: "destructive",
      });
    },
    onSettled: () => {
      setIsLoading(false);
    },
  });

  // Reindex mutation
  const reindexMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/buildings/${buildingId}/reindex`, {
        method: "POST",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to reindex documents");
      }

      return response.json();
    },
    onSuccess: (data: any) => {
      toast({
        title: "Reindexing Complete",
        description: `Processed ${data.filesCount} files with ${data.totalChunks} chunks`,
      });
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/chat/stats`] });
    },
    onError: (error) => {
      toast({
        title: "Reindexing Failed",
        description: (error as Error).message,
        variant: "destructive",
      });
    },
  });

  const handleSendMessage = () => {
    if ((!inputMessage.trim() && !attachedFile) || isLoading) return;

    // Handle file upload with message
    if (attachedFile) {
      const userMessage: ChatMessage = {
        role: "user",
        content: `📎 ${attachedFile.name}${inputMessage.trim() ? `\n\n${inputMessage}` : ''}`,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, userMessage]);
      setIsLoading(true);
      fileUploadMutation.mutate({ file: attachedFile, message: inputMessage });
      return;
    }

    // Handle regular text message
    const userMessage: ChatMessage = {
      role: "user",
      content: inputMessage,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    chatMutation.mutate(inputMessage);
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Check file size (50MB limit)
      if (file.size > 50 * 1024 * 1024) {
        toast({
          title: "File Too Large",
          description: "Please select a file smaller than 50MB.",
          variant: "destructive",
        });
        return;
      }

      setAttachedFile(file);
      setShowFileUpload(false);
    }
  };

  const removeAttachedFile = () => {
    setAttachedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollArea = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollArea) {
        scrollArea.scrollTop = scrollArea.scrollHeight;
      }
    }
  }, [messages]);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <Card className="w-full h-[600px] flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl font-semibold text-neutral-900">
              Building Assistant
            </CardTitle>
            <CardDescription className="flex items-center gap-2 mt-1">
              <Lock className="h-3 w-3" />
              {useLocalChat ? 'Local data processing' : 'AI-powered analysis'} for {buildingName}
            </CardDescription>
          </div>
          <div className="flex items-center gap-4">
            {/* Chat Mode Toggle */}
            <div className="flex items-center space-x-2">
              <Label htmlFor="chat-mode" className="text-xs text-neutral-600">
                {useLocalChat ? 'Local' : 'AI'}
              </Label>
              <Switch 
                id="chat-mode"
                checked={!useLocalChat}
                onCheckedChange={(checked) => setUseLocalChat(!checked)}
                className="data-[state=checked]:bg-blue-600"
              />
              {useLocalChat ? (
                <Database className="h-3 w-3 text-neutral-500" />
              ) : (
                <Cpu className="h-3 w-3 text-blue-600" />
              )}
            </div>
            
            <Badge variant="outline" className="text-xs">
              <span>{chatStats ? String((chatStats as any).chunkCount || 0) : '0'} chunks • {chatStats ? String((chatStats as any).documentCount || 0) : '0'} docs</span>
            </Badge>
            <Button
              variant="outline"
              size="sm"
              onClick={() => reindexMutation.mutate()}
              disabled={reindexMutation.isPending}
            >
              <RotateCcw className={`h-4 w-4 mr-1 ${reindexMutation.isPending ? 'animate-spin' : ''}`} />
              Reindex Docs
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col p-0">
        {/* Messages Area */}
        <ScrollArea ref={scrollAreaRef} className="flex-1 px-6">
          <div className="space-y-4 py-4">
            {messages.length === 0 ? (
              <div className="text-center py-8">
                <Bot className="h-12 w-12 text-neutral-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-neutral-900 mb-2">
                  Welcome to {buildingName} Assistant
                </h3>
                <p className="text-sm text-neutral-500 max-w-md mx-auto">
                  Ask questions about this building's HVAC systems, equipment specifications, energy usage, maintenance records, or any uploaded documents. 
                  I can analyze data from all tabs including Air Handling Units, Pumps, Cooling/Heating Systems, Zone Controls, and more.
                </p>
                {(!chatStats || (chatStats as any).documentCount === 0) && (
                  <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                    <p className="text-sm text-amber-700">
                      No documents have been indexed yet. Upload documents in the Attachments tab, then click "Reindex Docs" to enable AI assistance.
                    </p>
                  </div>
                )}
              </div>
            ) : (
              messages.map((message, index) => (
                <div key={index} className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`flex gap-3 max-w-[80%] ${message.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                    <div className="flex-shrink-0">
                      {message.role === 'user' ? (
                        <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                          <User className="h-4 w-4 text-white" />
                        </div>
                      ) : (
                        <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center">
                          <Bot className="h-4 w-4 text-white" />
                        </div>
                      )}
                    </div>
                    <div className={`space-y-2 ${message.role === 'user' ? 'text-right' : 'text-left'}`}>
                      <div
                        className={`inline-block p-3 rounded-lg max-w-full ${
                          message.role === 'user'
                            ? 'bg-blue-600 text-white'
                            : 'bg-neutral-100 text-neutral-900'
                        }`}
                      >
                        <p className="whitespace-pre-wrap text-sm">{message.content}</p>
                      </div>
                      
                      {/* Citations */}
                      {message.citations && message.citations.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-xs text-neutral-500 font-medium">Sources:</p>
                          {message.citations.map((citation, citationIndex) => (
                            <div
                              key={citationIndex}
                              className="bg-neutral-50 border border-neutral-200 rounded-lg p-2"
                            >
                              <div className="flex items-start gap-2">
                                <FileText className="h-3 w-3 text-neutral-400 mt-0.5 flex-shrink-0" />
                                <div className="min-w-0 flex-1">
                                  <p className="text-xs font-medium text-neutral-700 truncate">
                                    {citation.filename}
                                  </p>
                                  <p className="text-xs text-neutral-500">
                                    {citation.pageRange}
                                  </p>
                                  <p className="text-xs text-neutral-600 mt-1 line-clamp-2">
                                    {citation.preview}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                      
                      <p className="text-xs text-neutral-400">
                        {formatTime(message.timestamp)}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
            
            {isLoading && (
              <div className="flex gap-3 justify-start">
                <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center">
                  <Bot className="h-4 w-4 text-white" />
                </div>
                <div className="bg-neutral-100 rounded-lg p-3">
                  <div className="flex items-center gap-1">
                    <div className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce"></div>
                    <div className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        <Separator />

        {/* Input Area */}
        <div className="p-4 space-y-3">
          {/* File attachment display */}
          {attachedFile && (
            <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <FileText className="h-4 w-4 text-blue-600 flex-shrink-0" />
              <span className="text-sm text-blue-800 flex-1 truncate">{attachedFile.name}</span>
              <span className="text-xs text-blue-600">
                {(attachedFile.size / (1024 * 1024)).toFixed(1)} MB
              </span>
              <Button
                size="sm"
                variant="ghost"
                onClick={removeAttachedFile}
                className="h-6 w-6 p-0 text-blue-600 hover:text-blue-800 hover:bg-blue-100"
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          )}

          <div className="flex gap-2">
            {/* File attachment button */}
            <div className="relative">
              <Button
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading}
                className="flex-shrink-0"
              >
                <Paperclip className="h-4 w-4" />
              </Button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelect}
                accept=".pdf,.xlsx,.xls,.csv,.txt,.doc,.docx"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                data-testid="file-input-chat"
              />
            </div>

            <Input
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={attachedFile 
                ? "Add a message about this equipment file (optional)..." 
                : "Ask about building systems, equipment, or upload equipment files..."}
              disabled={isLoading}
              className="flex-1"
              data-testid="input-message-chat"
            />
            
            <Button
              onClick={handleSendMessage}
              disabled={isLoading || (!inputMessage.trim() && !attachedFile)}
              size="sm"
              data-testid="button-send-chat"
            >
              {attachedFile ? <Upload className="h-4 w-4" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>

          {/* File upload help text */}
          <div className="text-xs text-gray-500">
            💡 Upload equipment files (PDF, Excel, CSV) to automatically extract and add equipment to your building tabs.
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default ChatTab;
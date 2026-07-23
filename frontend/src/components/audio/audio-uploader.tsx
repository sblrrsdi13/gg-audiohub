"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud, Music, X, FileAudio } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface AudioUploaderProps {
  onFilesSelected?: (files: File[]) => void;
}

export function AudioUploader({ onFilesSelected }: AudioUploaderProps) {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  
  const onDrop = useCallback((acceptedFiles: File[]) => {
    setSelectedFiles((prev) => [...prev, ...acceptedFiles]);
    if (onFilesSelected) {
      onFilesSelected(acceptedFiles);
    }
  }, [onFilesSelected]);

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: {
      'audio/mpeg': ['.mp3'],
      'audio/wav': ['.wav'],
      'audio/ogg': ['.ogg'],
    },
    maxSize: 20 * 1024 * 1024, // 20MB
  });

  return (
    <div className="w-full space-y-4">
      <div
        {...getRootProps()}
        className={`relative overflow-hidden rounded-xl border-2 border-dashed transition-all duration-200 cursor-pointer flex flex-col items-center justify-center py-16 px-4 text-center
          ${isDragActive ? 'border-primary bg-primary/5' : 'border-border bg-card hover:border-primary/50 hover:bg-muted/50'}
          ${isDragReject ? 'border-destructive bg-destructive/5' : ''}
        `}
      >
        <input {...getInputProps()} />
        
        <div className={`h-16 w-16 rounded-full flex items-center justify-center mb-6 transition-colors duration-200
          ${isDragActive ? 'bg-primary/20' : 'bg-primary/10'}
          ${isDragReject ? 'bg-destructive/20' : ''}
        `}>
          <UploadCloud className={`h-8 w-8 ${isDragReject ? 'text-destructive' : 'text-primary'}`} />
        </div>
        
        <h3 className="text-xl font-semibold mb-2">
          {isDragActive 
            ? isDragReject 
              ? "Unsupported file type" 
              : "Drop audio files here" 
            : "Drag & drop audio files here"}
        </h3>
        
        <p className="text-sm text-muted-foreground max-w-sm mb-6">
          Support for MP3, WAV, and OGG up to 20MB. GG AudioHub will automatically convert them to Roblox's required format.
        </p>
        
        <Button type="button" variant={isDragActive ? "default" : "secondary"}>
          Browse Files
        </Button>
      </div>

      {selectedFiles.length > 0 && (
        <div className="space-y-3 mt-6">
          <h4 className="font-medium text-sm text-muted-foreground px-1">Selected Files ({selectedFiles.length})</h4>
          <div className="grid gap-3">
            {selectedFiles.map((file, idx) => (
              <Card key={`${file.name}-${idx}`} className="overflow-hidden bg-card/50">
                <CardContent className="p-3 flex items-center gap-4">
                  <div className="h-10 w-10 rounded bg-primary/10 flex items-center justify-center shrink-0">
                    <FileAudio className="h-5 w-5 text-primary" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {(file.size / (1024 * 1024)).toFixed(2)} MB
                    </p>
                  </div>
                  
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0"
                    onClick={(e) => {
                      e.stopPropagation(); // prevent triggering dropzone
                      removeFile(idx);
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
          
          <div className="flex justify-end pt-2">
            <Button className="w-full sm:w-auto">
              <Music className="mr-2 h-4 w-4" />
              Upload & Convert All
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

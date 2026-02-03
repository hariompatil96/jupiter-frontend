import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/contexts/AuthContext';
import { documentService } from '@/services/documentService';
import { Header } from '@/components/layout/Header';
import { PageLoader } from '@/components/shared/PageLoader';
import { EmptyState } from '@/components/shared/EmptyState';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Document, DocumentType } from '@/types';
import { Plus, Loader2, FileText, Calendar, AlertCircle } from 'lucide-react';

const documentSchema = z.object({
  documentName: z.string().trim().min(2, 'Document name is required').max(100),
  documentType: z.enum(['RESUME', 'TRANSCRIPT', 'CERTIFICATE', 'ID_PROOF', 'ADDRESS_PROOF', 'PHOTO', 'OFFER_LETTER', 'EXPERIENCE_LETTER', 'SALARY_SLIP', 'BANK_STATEMENT', 'PAN_CARD', 'AADHAR_CARD', 'PASSPORT', 'OTHER']),
  expiryDate: z.string().optional(),
  confidential: z.boolean().optional(),
});

type DocumentFormData = z.infer<typeof documentSchema>;

const StudentDocuments = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const form = useForm<DocumentFormData>({
    resolver: zodResolver(documentSchema),
    defaultValues: {
      documentName: '',
      documentType: 'CERTIFICATE',
      expiryDate: '',
      confidential: false,
    },
  });

  const fetchDocuments = async () => {
    if (!user?.studentId && !user?.id) return;

    setIsLoading(true);
    const studentId = user.studentId || user.id;
    const response = await documentService.getStudentDocuments(studentId);
    
    if (response.success) {
      setDocuments(response.data || []);
    } else {
      toast({
        title: 'Error',
        description: response.message || 'Failed to load documents',
        variant: 'destructive',
      });
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchDocuments();
  }, [user?.id, user?.studentId]);

  const onSubmit = async (data: DocumentFormData) => {
    if (!user?.studentId && !user?.id) return;
    if (!selectedFile) {
      toast({
        title: 'Error',
        description: 'Please select a file to upload',
        variant: 'destructive',
      });
      return;
    }

    setIsSaving(true);
    const studentId = user.studentId || user.id;
    
    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('studentId', studentId);
    formData.append('documentName', data.documentName);
    formData.append('documentType', data.documentType);
    formData.append('confidential', String(data.confidential || false));
    if (data.expiryDate) {
      formData.append('expiryDate', data.expiryDate);
    }

    const response = await documentService.uploadDocument(formData);
    
    if (response.success) {
      toast({
        title: 'Success',
        description: 'Document uploaded successfully',
      });
      setIsModalOpen(false);
      form.reset();
      setSelectedFile(null);
      fetchDocuments();
    } else {
      toast({
        title: 'Error',
        description: response.message || 'Failed to upload document',
        variant: 'destructive',
      });
    }
    setIsSaving(false);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const getDocumentTypeLabel = (type: DocumentType) => {
    const labels: Record<DocumentType, string> = {
      CERTIFICATE: 'Certificate',
      TRANSCRIPT: 'Transcript',
      ID_PROOF: 'ID Proof',
      RESUME: 'Resume',
      ADDRESS_PROOF: 'Address Proof',
      PHOTO: 'Photo',
      OFFER_LETTER: 'Offer Letter',
      EXPERIENCE_LETTER: 'Experience Letter',
      SALARY_SLIP: 'Salary Slip',
      BANK_STATEMENT: 'Bank Statement',
      PAN_CARD: 'PAN Card',
      AADHAR_CARD: 'Aadhar Card',
      PASSPORT: 'Passport',
      OTHER: 'Other',
    };
    return labels[type] || type;
  };

  if (isLoading) {
    return (
      <>
        <Header title="Documents" />
        <PageLoader />
      </>
    );
  }

  return (
    <>
      <Header title="Documents" />
      <div className="p-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">My Documents</h2>
            <p className="text-sm text-muted-foreground">
              Upload and manage your documents
            </p>
          </div>
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Upload Document
          </Button>
        </div>

        {documents.length === 0 ? (
          <EmptyState
            title="No documents uploaded"
            description="Upload your first document to get started"
            icon={<FileText className="h-8 w-8 text-muted-foreground" />}
            action={
              <Button onClick={() => setIsModalOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Upload Document
              </Button>
            }
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {documents.map((doc) => (
              <Card key={doc.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-primary/10 p-2">
                        <FileText className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-base">{doc.documentName}</CardTitle>
                        <p className="text-xs text-muted-foreground">
                          {getDocumentTypeLabel(doc.documentType)}
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={doc.status} />
                  </div>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span>Uploaded: {new Date(doc.createdAt).toLocaleDateString()}</span>
                  </div>
                  {doc.fileSize && (
                    <p className="text-muted-foreground">Size: {formatFileSize(doc.fileSize)}</p>
                  )}
                  {doc.expiryDate && (
                    <p className="text-muted-foreground">
                      Expires: {new Date(doc.expiryDate).toLocaleDateString()}
                    </p>
                  )}
                  {doc.verified && doc.verifiedByName && (
                    <p className="text-sm text-green-600">
                      Verified by: {doc.verifiedByName}
                    </p>
                  )}
                </CardContent>
                {doc.status === 'REJECTED' && doc.remarks && (
                  <CardFooter className="border-t pt-3">
                    <div className="flex items-start gap-2 text-sm text-destructive">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{doc.remarks}</span>
                    </div>
                  </CardFooter>
                )}
              </Card>
            ))}
          </div>
        )}

        {/* Upload Document Modal */}
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Upload Document</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="documentName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Document Name *</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., AWS Certification" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="documentType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Document Type *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="RESUME">Resume</SelectItem>
                          <SelectItem value="CERTIFICATE">Certificate</SelectItem>
                          <SelectItem value="TRANSCRIPT">Transcript</SelectItem>
                          <SelectItem value="ID_PROOF">ID Proof</SelectItem>
                          <SelectItem value="ADDRESS_PROOF">Address Proof</SelectItem>
                          <SelectItem value="PHOTO">Photo</SelectItem>
                          <SelectItem value="PAN_CARD">PAN Card</SelectItem>
                          <SelectItem value="AADHAR_CARD">Aadhar Card</SelectItem>
                          <SelectItem value="PASSPORT">Passport</SelectItem>
                          <SelectItem value="OTHER">Other</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="expiryDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Expiry Date (Optional)</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="confidential"
                  render={({ field }) => (
                    <FormItem className="flex items-center gap-2">
                      <FormControl>
                        <input
                          type="checkbox"
                          checked={field.value}
                          onChange={field.onChange}
                          className="h-4 w-4"
                        />
                      </FormControl>
                      <FormLabel className="!mt-0">Mark as confidential</FormLabel>
                    </FormItem>
                  )}
                />
                <div>
                  <FormLabel>File *</FormLabel>
                  <Input
                    type="file"
                    className="mt-2"
                    onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  />
                  {selectedFile && (
                    <p className="mt-1 text-xs text-green-600">
                      Selected: {selectedFile.name} ({formatFileSize(selectedFile.size)})
                    </p>
                  )}
                  <p className="mt-1 text-xs text-muted-foreground">
                    Accepted formats: PDF, DOC, DOCX, JPG, PNG (Max 10MB)
                  </p>
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isSaving || !selectedFile}>
                    {isSaving ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      'Upload'
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
};

export default StudentDocuments;
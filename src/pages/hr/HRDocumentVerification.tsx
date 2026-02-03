import { useEffect, useState } from 'react';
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
import { useToast } from '@/hooks/use-toast';
import { Document } from '@/types';
import { CheckCircle, XCircle, FileText, Calendar, User, Loader2 } from 'lucide-react';

const HRDocumentVerification = () => {
  const { toast } = useToast();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [rejectDoc, setRejectDoc] = useState<Document | null>(null);
  const [rejectRemarks, setRejectRemarks] = useState('');
  const [isProcessing, setIsProcessing] = useState<string | null>(null);

  const fetchDocuments = async () => {
    setIsLoading(true);
    const response = await documentService.getPendingDocuments();
    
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
  }, []);

  const handleVerify = async (doc: Document) => {
    setIsProcessing(doc.id);
    const response = await documentService.verifyDocument(doc.id);
    
    if (response.success) {
      toast({
        title: 'Success',
        description: 'Document verified successfully',
      });
      fetchDocuments();
    } else {
      toast({
        title: 'Error',
        description: response.message || 'Failed to verify document',
        variant: 'destructive',
      });
    }
    setIsProcessing(null);
  };

  const handleReject = async () => {
    if (!rejectDoc || !rejectRemarks.trim()) {
      toast({
        title: 'Error',
        description: 'Please provide rejection remarks',
        variant: 'destructive',
      });
      return;
    }

    setIsProcessing(rejectDoc.id);
    const response = await documentService.rejectDocument(rejectDoc.id, rejectRemarks);
    
    if (response.success) {
      toast({
        title: 'Success',
        description: 'Document rejected',
      });
      setRejectDoc(null);
      setRejectRemarks('');
      fetchDocuments();
    } else {
      toast({
        title: 'Error',
        description: response.message || 'Failed to reject document',
        variant: 'destructive',
      });
    }
    setIsProcessing(null);
  };

  if (isLoading) {
    return (
      <>
        <Header title="Document Verification" />
        <PageLoader />
      </>
    );
  }

  return (
    <>
      <Header title="Document Verification" />
      <div className="p-6">
        <div className="mb-6">
          <h2 className="text-lg font-semibold">Pending Document Verifications</h2>
          <p className="text-sm text-muted-foreground">
            Review and verify or reject submitted documents
          </p>
        </div>

        {documents.length === 0 ? (
          <EmptyState
            title="No pending documents"
            description="All documents have been reviewed"
            icon={<FileText className="h-8 w-8 text-muted-foreground" />}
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
                        <p className="text-xs text-muted-foreground">{doc.documentType}</p>
                      </div>
                    </div>
                    <StatusBadge status={doc.status} />
                  </div>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <User className="h-4 w-4" />
                    <span>{doc.studentName || 'Unknown Student'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span>Submitted: {new Date(doc.createdAt).toLocaleDateString()}</span>
                  </div>
                  {doc.expiryDate && (
                    <p className="text-muted-foreground">
                      Expires: {new Date(doc.expiryDate).toLocaleDateString()}
                    </p>
                  )}
                </CardContent>
                <CardFooter className="gap-2 border-t pt-4">
                  <Button
                    className="flex-1"
                    onClick={() => handleVerify(doc)}
                    disabled={isProcessing === doc.id}
                  >
                    {isProcessing === doc.id ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <CheckCircle className="mr-2 h-4 w-4" />
                    )}
                    Verify
                  </Button>
                  <Button
                    variant="destructive"
                    className="flex-1"
                    onClick={() => setRejectDoc(doc)}
                    disabled={isProcessing === doc.id}
                  >
                    <XCircle className="mr-2 h-4 w-4" />
                    Reject
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}

        {/* Reject Modal */}
        <Dialog open={!!rejectDoc} onOpenChange={() => setRejectDoc(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Reject Document</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Please provide a reason for rejecting &quot;{rejectDoc?.documentName}&quot;
              </p>
              <Input
                placeholder="Enter rejection remarks..."
                value={rejectRemarks}
                onChange={(e) => setRejectRemarks(e.target.value)}
              />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setRejectDoc(null)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleReject}
                disabled={!rejectRemarks.trim() || isProcessing === rejectDoc?.id}
              >
                {isProcessing === rejectDoc?.id ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Rejecting...
                  </>
                ) : (
                  'Reject Document'
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
};

export default HRDocumentVerification;

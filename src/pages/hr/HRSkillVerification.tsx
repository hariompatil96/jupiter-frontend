import { useEffect, useState } from 'react';
import { skillService } from '@/services/skillService';
import { useAuth } from '@/contexts/AuthContext';
import { Header } from '@/components/layout/Header';
import { DataTable, Column } from '@/components/shared/DataTable';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Skill } from '@/types';
import { CheckCircle } from 'lucide-react';

const HRSkillVerification = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [skills, setSkills] = useState<Skill[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [verifySkill, setVerifySkill] = useState<Skill | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  const fetchSkills = async () => {
    setIsLoading(true);
    const response = await skillService.getUnverifiedSkills();
    
    if (response.success) {
      setSkills(response.data || []);
    } else {
      toast({
        title: 'Error',
        description: response.message || 'Failed to load skills',
        variant: 'destructive',
      });
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchSkills();
  }, []);

  const handleVerify = async () => {
    if (!verifySkill) return;

    setIsVerifying(true);
    // Get HR ID from auth context - the user performing the verification
    const hrId = user?.id || '';
    const response = await skillService.verifySkill(verifySkill.id, hrId);
    
    if (response.success) {
      toast({
        title: 'Success',
        description: 'Skill verified successfully',
      });
      setVerifySkill(null);
      fetchSkills();
    } else {
      toast({
        title: 'Error',
        description: response.message || 'Failed to verify skill',
        variant: 'destructive',
      });
    }
    setIsVerifying(false);
  };

  const columns: Column<Skill>[] = [
    {
      key: 'studentName',
      header: 'Student',
      cell: (skill) => <span className="font-medium">{skill.studentName || 'N/A'}</span>,
    },
    {
      key: 'skillName',
      header: 'Skill Name',
      cell: (skill) => skill.skillName,
    },
    {
      key: 'category',
      header: 'Category',
      cell: (skill) => skill.category,
    },
    {
      key: 'level',
      header: 'Level',
      cell: (skill) => <StatusBadge status={skill.level} />,
    },
    {
      key: 'createdAt',
      header: 'Submitted',
      cell: (skill) => new Date(skill.createdAt).toLocaleDateString(),
    },
    {
      key: 'actions',
      header: 'Actions',
      cell: (skill) => (
        <Button
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            setVerifySkill(skill);
          }}
        >
          <CheckCircle className="mr-2 h-4 w-4" />
          Verify
        </Button>
      ),
    },
  ];

  return (
    <>
      <Header title="Skill Verification" />
      <div className="p-6">
        <div className="mb-6">
          <h2 className="text-lg font-semibold">Pending Skill Verifications</h2>
          <p className="text-sm text-muted-foreground">
            Review and verify student skills
          </p>
        </div>

        <DataTable
          columns={columns}
          data={skills}
          isLoading={isLoading}
          emptyMessage="No pending skill verifications"
        />

        <ConfirmModal
          open={!!verifySkill}
          onOpenChange={() => setVerifySkill(null)}
          title="Verify Skill"
          description={`Are you sure you want to verify "${verifySkill?.skillName}" skill for ${verifySkill?.studentName}?`}
          confirmLabel="Verify"
          onConfirm={handleVerify}
          isLoading={isVerifying}
        />
      </div>
    </>
  );
};

export default HRSkillVerification;

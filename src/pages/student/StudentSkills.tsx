import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/contexts/AuthContext";
import { skillService } from "@/services/skillService";
import { Header } from "@/components/layout/Header";
import { DataTable, Column } from "@/components/shared/DataTable";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Skill, SkillLevel } from "@/types";
import { Plus, Loader2, Trash2 } from "lucide-react";
import { ConfirmModal } from "@/components/shared/ConfirmModal";

const skillSchema = z.object({
  skillName: z.string().trim().min(2, "Skill name is required").max(100),
  category: z.string().trim().min(2, "Category is required").max(50),
  proficiencyLevel: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"]),
  yearsOfExperience: z.number().min(0).max(50).optional(),
  certified: z.boolean().optional(),
  certificationName: z.string().trim().max(200).optional(),
  description: z.string().trim().max(500).optional(),
});

type SkillFormData = z.infer<typeof skillSchema>;

const StudentSkills = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [skills, setSkills] = useState<Skill[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [deleteSkill, setDeleteSkill] = useState<Skill | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const form = useForm<SkillFormData>({
    resolver: zodResolver(skillSchema),
    defaultValues: {
      skillName: "",
      category: "",
      proficiencyLevel: "BEGINNER",
      yearsOfExperience: 0,
      certified: false,
      certificationName: "",
      description: "",
    },
  });

  const fetchSkills = async () => {
    if (!user?.studentId && !user?.id) return;

    setIsLoading(true);
    const studentId = user.studentId || user.id;
    const response = await skillService.getMySkills();

    if (response.success) {
      setSkills(response.data || []);
    } else {
      toast({
        title: "Error",
        description: response.message || "Failed to load skills",
        variant: "destructive",
      });
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchSkills();
  }, [user?.id, user?.studentId]);

  const onSubmit = async (data: SkillFormData) => {
    if (!user?.studentId && !user?.id) return;

    setIsSaving(true);
    const studentId = user.studentId || user.id;

    const response = await skillService.addMySkill({
      skillName: data.skillName,
      category: data.category,
      level: data.level,
    }); 

    if (response.success) {
      toast({
        title: "Success",
        description: "Skill added successfully",
      });
      setIsModalOpen(false);
      form.reset();
      fetchSkills();
    } else {
      toast({
        title: "Error",
        description: response.message || "Failed to add skill",
        variant: "destructive",
      });
    }
    setIsSaving(false);
  };

  const handleDelete = async () => {
    if (!deleteSkill) return;

    setIsDeleting(true);
    const response = await skillService.deleteMySkill(deleteSkill.id);

    if (response.success) {
      toast({
        title: "Success",
        description: "Skill deleted successfully",
      });
      setDeleteSkill(null);
      fetchSkills();
    } else {
      toast({
        title: "Error",
        description: response.message || "Failed to delete skill",
        variant: "destructive",
      });
    }
    setIsDeleting(false);
  };

  const columns: Column<Skill>[] = [
    {
      key: "skillName",
      header: "Skill Name",
      cell: (skill) => <span className="font-medium">{skill.skillName}</span>,
    },
    {
      key: "category",
      header: "Category",
      cell: (skill) => skill.category,
    },
    {
      key: "proficiencyLevel",
      header: "Level",
      cell: (skill) => <StatusBadge status={skill.proficiencyLevel} />,
    },
    {
      key: "yearsOfExperience",
      header: "Experience",
      cell: (skill) => `${skill.yearsOfExperience || 0} years`,
    },
    {
      key: "verifiedByHr",
      header: "Status",
      cell: (skill) => (
        <StatusBadge status={skill.verifiedByHr ? "VERIFIED" : "PENDING"} />
      ),
    },
    {
      key: "verifiedAt",
      header: "Verified At",
      cell: (skill) =>
        skill.verifiedAt
          ? new Date(skill.verifiedAt).toLocaleDateString()
          : "-",
    },
    {
      key: "actions",
      header: "Actions",
      cell: (skill) => (
        <Button
          variant="ghost"
          size="icon"
          onClick={(e) => {
            e.stopPropagation();
            setDeleteSkill(skill);
          }}
          disabled={skill.verifiedByHr}
          title={
            skill.verifiedByHr
              ? "Cannot delete verified skills"
              : "Delete skill"
          }
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      ),
    },
  ];

  return (
    <>
      <Header title="Skills" />
      <div className="p-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">My Skills</h2>
            <p className="text-sm text-muted-foreground">
              Manage your skills and track verification status
            </p>
          </div>
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Skill
          </Button>
        </div>

        <DataTable
          columns={columns}
          data={skills}
          isLoading={isLoading}
          emptyMessage="No skills added yet"
        />

        {/* Add Skill Modal */}
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Skill</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-4"
              >
                <FormField
                  control={form.control}
                  name="skillName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Skill Name *</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., React.js" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category *</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="PROGRAMMING">
                            Programming
                          </SelectItem>
                          <SelectItem value="TECHNICAL">Technical</SelectItem>
                          <SelectItem value="DATABASE">Database</SelectItem>
                          <SelectItem value="FRAMEWORK">Framework</SelectItem>
                          <SelectItem value="SOFT_SKILL">Soft Skill</SelectItem>
                          <SelectItem value="LANGUAGE">Language</SelectItem>
                          <SelectItem value="MANAGEMENT">Management</SelectItem>
                          <SelectItem value="DESIGN">Design</SelectItem>
                          <SelectItem value="OTHER">Other</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="proficiencyLevel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Proficiency Level *</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select level" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="BEGINNER">Beginner</SelectItem>
                          <SelectItem value="INTERMEDIATE">
                            Intermediate
                          </SelectItem>
                          <SelectItem value="ADVANCED">Advanced</SelectItem>
                          <SelectItem value="EXPERT">Expert</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="yearsOfExperience"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Years of Experience</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="0"
                          {...field}
                          onChange={(e) =>
                            field.onChange(parseInt(e.target.value) || 0)
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="certified"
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
                      <FormLabel className="!mt-0">
                        I have a certification for this skill
                      </FormLabel>
                    </FormItem>
                  )}
                />
                {form.watch("certified") && (
                  <FormField
                    control={form.control}
                    name="certificationName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Certification Name</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g., AWS Certified Developer"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description (Optional)</FormLabel>
                      <FormControl>
                        <textarea
                          className="w-full rounded-md border p-2 text-sm"
                          rows={3}
                          placeholder="Brief description of your skill..."
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsModalOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isSaving}>
                    {isSaving ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Adding...
                      </>
                    ) : (
                      "Add Skill"
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation */}
        <ConfirmModal
          open={!!deleteSkill}
          onOpenChange={() => setDeleteSkill(null)}
          title="Delete Skill"
          description={`Are you sure you want to delete "${deleteSkill?.skillName}"? This action cannot be undone.`}
          confirmLabel="Delete"
          onConfirm={handleDelete}
          variant="destructive"
          isLoading={isDeleting}
        />
      </div>
    </>
  );
};

export default StudentSkills;

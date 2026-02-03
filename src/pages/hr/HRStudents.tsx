import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { studentService } from '@/services/studentService';
import { Header } from '@/components/layout/Header';
import { DataTable, Column } from '@/components/shared/DataTable';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { PaginationControls } from '@/components/shared/PaginationControls';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Student, PaginatedResponse } from '@/types';
import { mapStudentStatus } from '@/utils/statusMappers';
import { Search, X } from 'lucide-react';
import { useDebouncedCallback } from '@/hooks/use-debounce';

const HRStudents = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const fetchStudents = useCallback(async () => {
    setIsLoading(true);
    
    try {
      let response;

      if (searchQuery) {
        response = await studentService.searchStudents(searchQuery);
        if (response.success) {
          setStudents(response.data || []);
          setPagination(prev => ({ ...prev, total: response.data?.length || 0, totalPages: 1 }));
        }
      } else if (departmentFilter) {
        response = await studentService.getStudentsByDepartment(departmentFilter);
        if (response.success) {
          setStudents(response.data || []);
          setPagination(prev => ({ ...prev, total: response.data?.length || 0, totalPages: 1 }));
        }
      } else if (statusFilter) {
        response = await studentService.getStudentsByStatus(statusFilter);
        if (response.success) {
          setStudents(response.data || []);
          setPagination(prev => ({ ...prev, total: response.data?.length || 0, totalPages: 1 }));
        }
      } else {
        response = await studentService.getAllStudents(pagination.page, pagination.limit);
        if (response.success && response.data) {
          // FIX: Handle the actual API response structure
          const apiData = response.data as any;
          
          // Check if response has items and pagination structure
          if (apiData.items && apiData.pagination) {
            setStudents(apiData.items || []);
            setPagination({
              page: apiData.pagination.currentPage,
              limit: apiData.pagination.itemsPerPage,
              total: apiData.pagination.totalItems,
              totalPages: apiData.pagination.totalPages,
            });
          } else {
            // Fallback to old structure if API changes
            const paginatedData = response.data as PaginatedResponse<Student>;
            setStudents(paginatedData.data || []);
            setPagination({
              page: paginatedData.page,
              limit: paginatedData.limit,
              total: paginatedData.total,
              totalPages: paginatedData.totalPages,
            });
          }
        }
      }

      if (response && !response.success) {
        toast({
          title: 'Error',
          description: response.message || 'Failed to load students',
          variant: 'destructive',
        });
      }
    } catch {
      toast({
        title: 'Error',
        description: 'Failed to load students',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }, [pagination.page, pagination.limit, searchQuery, departmentFilter, statusFilter, toast]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const debouncedSearch = useDebouncedCallback((value: string) => {
    setSearchQuery(value);
    setPagination(prev => ({ ...prev, page: 1 }));
  }, 500);

  const handleClearFilters = () => {
    setSearchQuery('');
    setDepartmentFilter('');
    setStatusFilter('');
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const columns: Column<Student>[] = [
    {
      key: 'name',
      header: 'Name',
      cell: (student) => (
        <div>
          <p className="font-medium">{student.fullName}</p>
          <p className="text-sm text-muted-foreground">{student.email}</p>
        </div>
      ),
    },
    {
      key: 'department',
      header: 'Department',
      cell: (student) => student.department || '-',
    },
    {
      key: 'course',
      header: 'Course',
      cell: (student) => student.course || '-',
    },
    {
      key: 'semester',
      header: 'Semester',
      cell: (student) => student.semester || '-',
    },
    {
      key: 'cgpa',
      header: 'CGPA',
      cell: (student) => student.cgpa?.toFixed(2) || '-',
    },
    {
      key: 'status',
      header: 'Status',
      cell: (student) => student.status ? (
        <StatusBadge status={mapStudentStatus(student.status)} />
      ) : '-',
    },
  ];

  const hasFilters = searchQuery || departmentFilter || statusFilter;

  return (
    <>
      <Header title="Student Management" />
      <div className="p-6">
        {/* Filters */}
        <div className="mb-6 flex flex-wrap items-center gap-4">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by name..."
              className="pl-10"
              onChange={(e) => debouncedSearch(e.target.value)}
            />
          </div>

          <Select value={departmentFilter} onValueChange={(value) => {
            setDepartmentFilter(value);
            setStatusFilter('');
            setSearchQuery('');
          }}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="All Departments" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Departments</SelectItem>
              <SelectItem value="Computer Science">Computer Science</SelectItem>
              <SelectItem value="Electronics">Electronics</SelectItem>
              <SelectItem value="Mechanical">Mechanical</SelectItem>
              <SelectItem value="Civil">Civil</SelectItem>
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={(value) => {
            setStatusFilter(value);
            setDepartmentFilter('');
            setSearchQuery('');
          }}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="ACTIVE">Active</SelectItem>
              <SelectItem value="GRADUATED">Graduated</SelectItem>
              <SelectItem value="SUSPENDED">Suspended</SelectItem>
              <SelectItem value="ALUMNI">Alumni</SelectItem>
            </SelectContent>
          </Select>

          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={handleClearFilters}>
              <X className="mr-2 h-4 w-4" />
              Clear Filters
            </Button>
          )}
        </div>

        {/* Table */}
        <DataTable
          columns={columns}
          data={students}
          isLoading={isLoading}
          emptyMessage="No students found"
          onRowClick={(student) => navigate(`/hr/students/${student.id}`)}
        />

        {/* Pagination */}
        {!searchQuery && !departmentFilter && !statusFilter && (
          <PaginationControls
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={(page) => setPagination(prev => ({ ...prev, page }))}
          />
        )}
      </div>
    </>
  );
};

export default HRStudents;
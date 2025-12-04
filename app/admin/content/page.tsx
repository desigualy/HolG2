// app/admin/content/page.tsx
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/utils/supabase/client';
import GentleTitle from '@/components/ui/GentleTitle';
import CalmSection from '@/components/ui/CalmSection';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationPrevious,
  PaginationLink,
  PaginationNext,
} from '@/components/ui/pagination';
import {
  CheckCircle,
  Edit,
  Trash,
  Plus,
  Search,
  Filter,
  MoreVertical,
  FileText,
  CircleHelp,
  Globe,
  Megaphone,
  Calendar,
  BookOpen,
  RefreshCw,
} from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import ContentEditorModal, {
  ContentItem as ModalContentItem,
} from '@/components/admin/ContentEditorModal';
import DeleteConfirmationDialog from '@/components/admin/DeleteConfirmationDialog';
import { formatDate } from '@/utils/date';
import { Skeleton } from '@/components/ui/skeleton';
import { Label } from '@/components/ui/label';

const ITEMS_PER_PAGE = 10;

// Local types for this page – avoids value/type clashes from other modules
export type ContentType =
  | 'blog'
  | 'page'
  | 'faq'
  | 'banner'
  | 'promotion';

// Canonical ContentItem shape is defined in ContentEditorModal.
// Re-alias it here so this page uses the exact same type.
type ContentItem = ModalContentItem;

const AdminContentPage = () => {
  const router = useRouter();
  const supabase = createClient();
  const { toast } = useToast();
  const { reduceLoad } = useCognitiveLoad();

  const [content, setContent] = useState<ContentItem[]>([]);
  const [filteredContent, setFilteredContent] = useState<ContentItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [contentTypeFilter, setContentTypeFilter] =
    useState<ContentType | 'all'>('all');
  const [statusFilter, setStatusFilter] =
    useState<'all' | 'published' | 'draft'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedContent, setSelectedContent] =
    useState<ContentItem | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  // Fetch content from Supabase
  const fetchContent = useCallback(async () => {
    setIsLoading(true);
    reduceLoad();

    try {
      const { data, error, count } = await supabase
        .from('content')
        .select('*', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(
          (currentPage - 1) * ITEMS_PER_PAGE,
          currentPage * ITEMS_PER_PAGE - 1,
        );

      if (error) throw error;

      const rawRows = (data ?? []) as any[];

      // Normalise nullable DB fields into the concrete shape ContentEditorModal expects
      const rows: ContentItem[] = rawRows.map((row) => ({
        ...row,
        slug: row.slug ?? '',
        description: row.description ?? '',
        author: row.author ?? '',
        // Modal's ContentItem has updated_at as string | undefined, not null
        updated_at: row.updated_at ?? undefined,
      }));

      setContent(rows);
      setFilteredContent(rows);
      setTotalPages(Math.ceil((count || 0) / ITEMS_PER_PAGE));
    } catch (error) {
      console.error('Error fetching content:', error);
      toast({
        title: 'Error',
        description: 'Failed to load content. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, supabase, toast, reduceLoad]);

  useEffect(() => {
    fetchContent();
  }, [fetchContent]);

  // Apply filters
  useEffect(() => {
    let result = [...content];

    // Search
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(item =>
        [
          item.title ?? '',
          (item as any).description ?? '', // description exists on ContentItem
          item.content ?? '',
        ]
          .join(' ')
          .toLowerCase()
          .includes(term),
      );
    }

    // Content type filter
    if (contentTypeFilter !== 'all') {
      result = result.filter(item => (item as any).type === contentTypeFilter);
    }

    // Status filter
    if (statusFilter !== 'all') {
      result = result.filter(item => (item as any).status === statusFilter);
    }

    setFilteredContent(result);
  }, [content, searchTerm, contentTypeFilter, statusFilter]);

  // Handlers
  const handleCreate = () => {
    setSelectedContent(null);
    setIsEditorOpen(true);
  };

  const handleEdit = (item: ContentItem) => {
    setSelectedContent(item);
    setIsEditorOpen(true);
  };

  const handleDelete = (item: ContentItem) => {
    setSelectedContent(item);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedContent) return;

    try {
      const { error } = await supabase
        .from('content')
        .delete()
        .eq('id', (selectedContent as any).id);

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Content deleted successfully.',
      });

      fetchContent();
    } catch (error) {
      console.error('Error deleting content:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete content. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsDeleteDialogOpen(false);
      setSelectedContent(null);
    }
  };

  const handleStatusChange = async (
    item: ContentItem,
    newStatus: 'published' | 'draft',
  ) => {
    try {
      const { error } = await supabase
        .from('content')
        .update({ status: newStatus })
        .eq('id', (item as any).id);

      if (error) throw error;

      toast({
        title: 'Status Updated',
        description: `Content is now ${newStatus}.`,
      });

      fetchContent();
    } catch (error) {
      console.error('Error updating status:', error);
      toast({
        title: 'Error',
        description: 'Failed to update content status. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const getContentIcon = (type: ContentType) => {
    switch (type) {
      case 'blog':
        return <BookOpen size={16} className="text-blue-600" />;
      case 'page':
        return <FileText size={16} className="text-green-600" />;
      case 'faq':
        return <CircleHelp size={16} className="text-purple-600" />;
      case 'banner':
        return <Megaphone size={16} className="text-yellow-600" />;
      case 'promotion':
        return <Calendar size={16} className="text-red-600" />;
      default:
        return <Globe size={16} />;
    }
  };

  const getStatusBadge = (status: 'published' | 'draft') =>
    status === 'published' ? (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
        <CheckCircle size={12} className="mr-1" /> Published
      </span>
    ) : (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
        Draft
      </span>
    );

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <GentleTitle className="mb-6 flex items-center gap-3">
        <FileText size={32} /> Content Management
      </GentleTitle>

      {/* CalmSection REQUIRES a title prop */}
      <CalmSection title="Content Management">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <p className="text-lg mb-2">
              Manage all website content including blog posts, pages, FAQs, and
              promotions.
            </p>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <span>Total Content: {content.length}</span>
              <span className="mx-1">•</span>
              <span>
                Published:{' '}
                {content.filter(c => (c as any).status === 'published').length}
              </span>
              <span className="mx-1">•</span>
              <span>
                Drafts: {content.filter(c => (c as any).status === 'draft').length}
              </span>
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              onClick={() => fetchContent()}
              variant="outline"
              aria-label="Refresh content"
            >
              <RefreshCw size={16} className="mr-2" /> Refresh
            </Button>
            <Button
              onClick={handleCreate}
              className="flex items-center gap-2"
              aria-label="Create new content"
            >
              <Plus size={16} /> Create New
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="md:col-span-2">
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={18}
              />
              <Input
                type="text"
                placeholder="Search content..."
                value={searchTerm}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setSearchTerm(e.target.value)
                }
                className="pl-10"
                aria-label="Search content"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center">
              <Filter className="text-gray-400 mr-2" size={18} />
              <Label htmlFor="contentTypeFilter" className="sr-only">
                Content Type
              </Label>
              <Select
                value={contentTypeFilter}
                onValueChange={(value: string) =>
                  setContentTypeFilter(value as ContentType | 'all')
                }
              >
                <SelectTrigger
                  id="contentTypeFilter"
                  aria-label="Filter by content type"
                >
                  <SelectValue placeholder="Content Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="blog">Blog Posts</SelectItem>
                  <SelectItem value="page">Pages</SelectItem>
                  <SelectItem value="faq">FAQs</SelectItem>
                  <SelectItem value="banner">Banners</SelectItem>
                  <SelectItem value="promotion">Promotions</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <div className="flex items-center">
              <Filter className="text-gray-400 mr-2" size={18} />
              <Label htmlFor="statusFilter" className="sr-only">
                Status
              </Label>
              <Select
                value={statusFilter}
                onValueChange={(value: string) =>
                  setStatusFilter(
                    value as 'all' | 'published' | 'draft',
                  )
                }
              >
                <SelectTrigger
                  id="statusFilter"
                  aria-label="Filter by status"
                >
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                  <SelectItem value="draft">Drafts</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Content Table */}
        <div className="rounded-lg border shadow-sm overflow-hidden">
          <Table>
            <TableHeader className="bg-gray-50">
              <TableRow>
                <TableHead className="w-[40%]">Title</TableHead>
                <TableHead className="w-[15%]">Type</TableHead>
                <TableHead className="w-[15%]">Status</TableHead>
                <TableHead className="w-[15%]">Last Updated</TableHead>
                <TableHead className="w-[15%] text-right">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                // Skeleton loading states
                Array.from({ length: ITEMS_PER_PAGE }).map((_, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <Skeleton className="h-4 w-3/4" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-16" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-16" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-24" />
                    </TableCell>
                    <TableCell className="text-right">
                      <Skeleton className="h-8 w-24 ml-auto" />
                    </TableCell>
                  </TableRow>
                ))
              ) : filteredContent.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-12">
                    <div className="flex flex-col items-center justify-center">
                      <FileText
                        className="text-gray-400 mb-3"
                        size={40}
                      />
                      <h3 className="text-lg font-medium text-gray-900 mb-1">
                        No content found
                      </h3>
                      <p className="text-gray-500 max-w-md">
                        {searchTerm ||
                        contentTypeFilter !== 'all' ||
                        statusFilter !== 'all'
                          ? "Try adjusting your search or filter to find what you're looking for."
                          : 'Create your first content item to get started.'}
                      </p>
                      {!searchTerm &&
                        contentTypeFilter === 'all' &&
                        statusFilter === 'all' && (
                          <Button
                            className="mt-4"
                            onClick={handleCreate}
                          >
                            Create Content
                          </Button>
                        )}
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredContent.map(item => (
                  <TableRow
                    key={(item as any).id}
                    className="hover:bg-gray-50"
                  >
                    <TableCell>
                      <div className="font-medium">{item.title}</div>
                      <div className="text-sm text-gray-500 line-clamp-1 mt-1">
                        {(item as any).description || 'No description'}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getContentIcon((item as any).type)}
                        <span className="capitalize">
                          {(item as any).type}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {getStatusBadge((item as any).status)}
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {formatDate(
                          (item as any).updated_at || (item as any).created_at,
                        )}
                      </div>
                      <div className="text-xs text-gray-500">
                        by {(item as any).author || 'System'}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label="More options"
                            >
                              <MoreVertical size={16} />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => handleEdit(item)}
                            >
                              <Edit
                                size={14}
                                className="mr-2"
                              />{' '}
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() =>
                                handleStatusChange(
                                  item,
                                  (item as any).status === 'published'
                                    ? 'draft'
                                    : 'published',
                                )
                              }
                            >
                              {(item as any).status === 'published' ? (
                                <>
                                  <span className="text-yellow-600 mr-2">
                                    •
                                  </span>{' '}
                                  Unpublish
                                </>
                              ) : (
                                <>
                                  <span className="text-green-600 mr-2">
                                    •
                                  </span>{' '}
                                  Publish
                                </>
                              )}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-red-600 focus:text-red-700"
                              onClick={() => handleDelete(item)}
                            >
                              <Trash
                                size={14}
                                className="mr-2"
                              />{' '}
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(item)}
                          aria-label={`Edit ${item.title}`}
                        >
                          <Edit
                            size={14}
                            className="mr-1"
                          />{' '}
                          Edit
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        {!isLoading && totalPages > 1 && (
          <div className="mt-6 flex justify-center">
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    href="#"
                    onClick={(e: React.MouseEvent<HTMLAnchorElement>) => {
                      e.preventDefault();
                      handlePageChange(currentPage - 1);
                    }}
                    aria-disabled={currentPage <= 1}
                    tabIndex={currentPage <= 1 ? -1 : undefined}
                    className={
                      currentPage <= 1
                        ? 'opacity-50 cursor-not-allowed'
                        : undefined
                    }
                  />
                </PaginationItem>

                {Array.from(
                  { length: Math.min(5, totalPages) },
                  (_, i) => {
                    let startPage;
                    if (totalPages <= 5) {
                      startPage = 1;
                    } else if (currentPage <= 3) {
                      startPage = 1;
                    } else if (currentPage >= totalPages - 2) {
                      startPage = totalPages - 4;
                    } else {
                      startPage = currentPage - 2;
                    }

                    const pageNum = startPage + i;
                    return (
                      <PaginationItem key={pageNum}>
                        <PaginationLink
                          href="#"
                          onClick={(
                            e: React.MouseEvent<HTMLAnchorElement>,
                          ) => {
                            e.preventDefault();
                            handlePageChange(pageNum);
                          }}
                          isActive={pageNum === currentPage}
                          aria-label={`Go to page ${pageNum}`}
                        >
                          {pageNum}
                        </PaginationLink>
                      </PaginationItem>
                    );
                  },
                )}

                <PaginationItem>
                  <PaginationNext
                    href="#"
                    onClick={(e: React.MouseEvent<HTMLAnchorElement>) => {
                      e.preventDefault();
                      handlePageChange(currentPage + 1);
                    }}
                    aria-disabled={currentPage >= totalPages}
                    tabIndex={
                      currentPage >= totalPages ? -1 : undefined
                    }
                    className={
                      currentPage >= totalPages
                        ? 'opacity-50 cursor-not-allowed'
                        : undefined
                    }
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        )}

        {/* Stats Summary */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-8">
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
            <div className="text-2xl font-bold text-blue-700">
              {content.length}
            </div>
            <div className="text-sm text-blue-600">Total Items</div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg border border-green-100">
            <div className="text-2xl font-bold text-green-700">
              {
                content.filter(c => (c as any).status === 'published')
                  .length
              }
            </div>
            <div className="text-sm text-green-600">Published</div>
          </div>
          <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-100">
            <div className="text-2xl font-bold text-yellow-700">
              {content.filter(c => (c as any).status === 'draft').length}
            </div>
            <div className="text-sm text-yellow-600">Drafts</div>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
            <div className="text-2xl font-bold text-purple-700">
              {content.filter(c => (c as any).type === 'blog').length}
            </div>
            <div className="text-sm text-purple-600">Blog Posts</div>
          </div>
          <div className="bg-red-50 p-4 rounded-lg border border-red-100">
            <div className="text-2xl font-bold text-red-700">
              {content.filter(c => (c as any).type === 'faq').length}
            </div>
            <div className="text-sm text-red-600">FAQs</div>
          </div>
        </div>
      </CalmSection>

      {/* Modals */}
      <ContentEditorModal
        isOpen={isEditorOpen}
        onClose={() => {
          setIsEditorOpen(false);
          setSelectedContent(null);
        }}
        content={selectedContent}
        onSaveSuccess={fetchContent}
      />

      <DeleteConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => {
          setIsDeleteDialogOpen(false);
          setSelectedContent(null);
        }}
        onConfirm={confirmDelete}
        itemName={(selectedContent as any)?.title || 'this content'}
        itemType="content"
      />
    </div>
  );
};

export default AdminContentPage;

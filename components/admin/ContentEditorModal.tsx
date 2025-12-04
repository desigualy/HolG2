// components/admin/ContentEditorModal.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { createClient } from '@/utils/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { Loader2 } from 'lucide-react';

// Local types (decoupled from value exports in "@/types/content")
export type ContentType = 'page' | 'blog' | 'faq' | 'banner' | 'promotion';
export type ContentStatus = 'draft' | 'published';

export interface ContentItem {
  id: string | number;
  title: string;
  description: string;
  content: string;
  type: ContentType;
  status: ContentStatus;
  slug: string;
  author: string;
  created_at?: string;
  updated_at?: string;
}

interface ContentEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  content: ContentItem | null;
  onSaveSuccess: () => void;
}

const ContentEditorModal: React.FC<ContentEditorModalProps> = ({
  isOpen,
  onClose,
  content,
  onSaveSuccess,
}) => {
  const supabase = createClient();
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState<Partial<ContentItem>>({
    title: '',
    description: '',
    content: '',
    type: 'page',
    status: 'draft',
    slug: '',
    author: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Initialize form with content data
  useEffect(() => {
    if (content) {
      setFormData({
        title: content.title,
        description: content.description,
        content: content.content,
        type: content.type,
        status: content.status,
        slug: content.slug,
        author: content.author,
      });
    } else {
      setFormData({
        title: '',
        description: '',
        content: '',
        type: 'page',
        status: 'draft',
        slug: '',
        author: '',
      });
    }
  }, [content]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.title || formData.title.trim() === '') {
      newErrors.title = 'Title is required';
    }

    if (!formData.slug || formData.slug.trim() === '') {
      newErrors.slug = 'Slug is required';
    } else if (!/^[a-z0-9-]+$/.test(formData.slug)) {
      newErrors.slug = 'Slug must be lowercase with hyphens only';
    }

    if (!formData.content || formData.content.trim() === '') {
      newErrors.content = 'Content is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    setIsSaving(true);

    try {
      if (content) {
        // Update existing content
        const { error } = await supabase
          .from('content')
          .update({
            ...formData,
            updated_at: new Date().toISOString(),
          })
          .eq('id', content.id);

        if (error) throw error;

        toast({
          title: 'Content Updated',
          description: 'Your content has been successfully updated.',
        });
      } else {
        // Create new content
        const { error } = await supabase.from('content').insert({
          ...formData,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });

        if (error) throw error;

        toast({
          title: 'Content Created',
          description: 'Your new content has been successfully created.',
        });
      }

      onSaveSuccess();
      onClose();
    } catch (error) {
      console.error('Error saving content:', error);
      toast({
        title: 'Error',
        description: 'Failed to save content. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const generateSlug = () => {
    if (!formData.title) return;

    const slug = formData.title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '') // Remove invalid characters
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/-+/g, '-') // Replace multiple hyphens with single
      .trim();

    setFormData((prev: Partial<ContentItem>) => ({
      ...prev,
      slug,
    }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {content ? 'Edit Content' : 'Create New Content'}
          </DialogTitle>
          <DialogDescription>
            {content
              ? 'Update your content details below.'
              : 'Fill out the form to create new website content.'}
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left Column */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={formData.title || ''}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setFormData({
                    ...formData,
                    title: e.target.value,
                  })
                }
                placeholder="Enter content title"
              />
              {errors.title && (
                <p className="text-red-500 text-sm mt-1">{errors.title}</p>
              )}
            </div>

            <div>
              <Label htmlFor="slug">Slug *</Label>
              <div className="flex gap-2">
                <Input
                  id="slug"
                  value={formData.slug || ''}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setFormData({
                      ...formData,
                      slug: e.target.value,
                    })
                  }
                  placeholder="unique-url-slug"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={generateSlug}
                >
                  Generate
                </Button>
              </div>
              {errors.slug && (
                <p className="text-red-500 text-sm mt-1">{errors.slug}</p>
              )}
              <p className="text-xs text-gray-500 mt-1">
                This will be part of the URL: holidaygo2.com/
                {formData.slug || '...'}
              </p>
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description || ''}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                  setFormData({
                    ...formData,
                    description: e.target.value,
                  })
                }
                placeholder="Enter a brief description"
                rows={3}
              />
              <p className="text-xs text-gray-500 mt-1">
                This will be shown in search results and content previews.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="type">Content Type</Label>
                <Select
                  value={formData.type || 'page'}
                  onValueChange={(value: ContentType) =>
                    setFormData({
                      ...formData,
                      type: value,
                    })
                  }
                >
                  <SelectTrigger id="type">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="page">Page</SelectItem>
                    <SelectItem value="blog">Blog Post</SelectItem>
                    <SelectItem value="faq">FAQ</SelectItem>
                    <SelectItem value="banner">Banner</SelectItem>
                    <SelectItem value="promotion">Promotion</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="status">Status</Label>
                <Select
                  value={formData.status || 'draft'}
                  onValueChange={(value: ContentStatus) =>
                    setFormData({
                      ...formData,
                      status: value,
                    })
                  }
                >
                  <SelectTrigger id="status">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="author">Author</Label>
              <Input
                id="author"
                value={formData.author || ''}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setFormData({
                    ...formData,
                    author: e.target.value,
                  })
                }
                placeholder="Content author"
              />
            </div>
          </div>

          {/* Right Column */}
          <div>
            <Label htmlFor="content">Content *</Label>
            <Textarea
              id="content"
              value={formData.content || ''}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                setFormData({
                  ...formData,
                  content: e.target.value,
                })
              }
              placeholder="Enter your content here..."
              rows={12}
              className="font-mono text-sm"
            />
            {errors.content && (
              <p className="text-red-500 text-sm mt-1">{errors.content}</p>
            )}
            <p className="text-xs text-gray-500 mt-1">
              Supports Markdown formatting. For complex layouts, use the
              advanced editor.
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <Button variant="outline" onClick={onClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : content ? (
              'Update Content'
            ) : (
              'Create Content'
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ContentEditorModal;

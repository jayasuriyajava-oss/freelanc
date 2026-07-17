import * as React from 'react'
import { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft, Save, X } from 'lucide-react'
import { getCurrentUserId } from '@/lib/auth-server'
import { db } from '@/lib/db'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { POST_CATEGORIES } from '@/types/community'

interface EditPostPageProps {
  params: Promise<{ postId: string }>
}

export async function generateMetadata({ params }: EditPostPageProps): Promise<Metadata> {
  const { postId } = await params
  const post = await db.post.findUnique({
    where: { id: postId },
    select: { title: true },
  })

  if (!post) return { title: 'Post not found | LifeQuest AI' }

  return {
    title: `Edit ${post.title || 'Post'} | LifeQuest AI`,
  }
}

export default async function EditPostPage({ params }: EditPostPageProps) {
  const { postId } = await params
  const currentUserId = await getCurrentUserId()

  const post = await db.post.findUnique({
    where: { id: postId },
    select: {
      id: true,
      title: true,
      content: true,
      imageUrl: true,
      category: true,
      tags: true,
      authorId: true,
    },
  })

  if (!post) {
    notFound()
  }

  if (!currentUserId || post.authorId !== currentUserId) {
    redirect('/community')
  }

  const tags = JSON.parse(post.tags as string) as string[]

  return (
    <div className="max-w-3xl mx-auto py-6">
      <div className="mb-6">
        <Link
          href={`/community/${postId}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
        >
          <ChevronLeft className="size-4" /> Back to post
        </Link>
      </div>

      <div className="bg-[var(--card)] border border-[var(--border)] rounded-[var(--radius-xl)] p-6">
        <h1 className="text-2xl font-bold text-[var(--foreground)] mb-6">Edit Post</h1>

        <form action={`/api/community/posts/${postId}`} method="PATCH" className="space-y-4">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-[var(--foreground)] mb-1.5">
              Title
            </label>
            <Input
              id="title"
              name="title"
              defaultValue={post.title || ''}
              placeholder="Add a title (optional)"
              className="w-full"
            />
          </div>

          <div>
            <label htmlFor="content" className="block text-sm font-medium text-[var(--foreground)] mb-1.5">
              Content
            </label>
            <Textarea
              id="content"
              name="content"
              defaultValue={post.content}
              placeholder="What's on your mind?"
              rows={6}
              className="w-full resize-none"
              required
            />
          </div>

          <div>
            <label htmlFor="imageUrl" className="block text-sm font-medium text-[var(--foreground)] mb-1.5">
              Image URL
            </label>
            <Input
              id="imageUrl"
              name="imageUrl"
              defaultValue={post.imageUrl || ''}
              placeholder="https://example.com/image.jpg"
              className="w-full"
            />
          </div>

          <div>
            <label htmlFor="category" className="block text-sm font-medium text-[var(--foreground)] mb-1.5">
              Category
            </label>
            <select
              id="category"
              name="category"
              defaultValue={post.category}
              className="w-full h-10 px-3 py-2 rounded-md border border-[var(--border)] bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)] text-[var(--foreground)]"
            >
              {POST_CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.emoji} {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="tags" className="block text-sm font-medium text-[var(--foreground)] mb-1.5">
              Tags (comma-separated)
            </label>
            <Input
              id="tags"
              name="tags"
              defaultValue={tags.join(', ')}
              placeholder="react, javascript, help"
              className="w-full"
            />
            <p className="text-xs text-[var(--muted-foreground)] mt-1">
              Separate tags with commas
            </p>
          </div>

          <div className="flex items-center gap-3 pt-4 border-t border-[var(--border)]">
            <Button type="submit" variant="default" leadingIcon={<Save className="size-4" />}>
              Save Changes
            </Button>
            <Link href={`/community/${postId}`}>
              <Button type="button" variant="outline" leadingIcon={<X className="size-4" />}>
                Cancel
              </Button>
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}

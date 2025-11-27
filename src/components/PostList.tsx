'use client'

import { useState } from 'react'
import PostCard from './PostCard'

interface Post {
  id: string
  title: string
  content: string
  category: string
  status: string
  scheduledDate: string | null
  postedAt: string | null
  createdAt: string
  sourceUrl: string | null
}

interface PostListProps {
  posts: Post[]
  onUpdate: () => void
}

export default function PostList({ posts, onUpdate }: PostListProps) {
  const [password, setPassword] = useState('')
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [actionType, setActionType] = useState<'approve' | 'reject' | null>(null)
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null)

  const handleAction = (postId: string, type: 'approve' | 'reject') => {
    setSelectedPostId(postId)
    setActionType(type)
    setShowPasswordModal(true)
  }

  const confirmAction = async () => {
    if (!selectedPostId || !actionType) return

    const endpoint = actionType === 'approve' ? 'approve' : 'reject'
    
    try {
      const response = await fetch(`/api/posts/${selectedPostId}/${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ password })
      })

      const data = await response.json()

      if (data.success) {
        setShowPasswordModal(false)
        setPassword('')
        onUpdate()
        alert(actionType === 'approve' 
          ? `Post approved! Scheduled for ${new Date(data.post.scheduledDate).toLocaleString()}`
          : 'Post rejected')
      } else {
        alert(`Error: ${data.error}`)
      }
    } catch (error: any) {
      alert(`Error: ${error.message}`)
    }
  }

  const pendingPosts = posts.filter(p => p.status === 'pending')
  const otherPosts = posts.filter(p => p.status !== 'pending')

  return (
    <div>
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full mx-4">
            <h3 className="text-xl font-bold mb-4">
              {actionType === 'approve' ? 'Approve Post' : 'Reject Post'}
            </h3>
            <p className="text-gray-600 mb-4">
              {actionType === 'approve' 
                ? 'This post will be scheduled for tomorrow. Enter password to confirm:'
                : 'Enter password to reject this post:'}
            </p>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && confirmAction()}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-4"
              placeholder="Admin password"
            />
            <div className="flex gap-2">
              <button
                onClick={confirmAction}
                className={`flex-1 py-2 px-4 rounded-lg font-medium ${
                  actionType === 'approve'
                    ? 'bg-green-600 text-white hover:bg-green-700'
                    : 'bg-red-600 text-white hover:bg-red-700'
                }`}
              >
                Confirm
              </button>
              <button
                onClick={() => {
                  setShowPasswordModal(false)
                  setPassword('')
                }}
                className="flex-1 py-2 px-4 rounded-lg font-medium bg-gray-200 text-gray-800 hover:bg-gray-300"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {pendingPosts.length > 0 && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Pending Approval</h2>
          <div className="grid gap-4">
            {pendingPosts.map(post => (
              <PostCard
                key={post.id}
                post={post}
                onApprove={() => handleAction(post.id, 'approve')}
                onReject={() => handleAction(post.id, 'reject')}
              />
            ))}
          </div>
        </div>
      )}

      {otherPosts.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">All Posts</h2>
          <div className="grid gap-4">
            {otherPosts.map(post => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </div>
      )}

      {posts.length === 0 && (
        <div className="text-center py-12 bg-white rounded-lg shadow">
          <p className="text-gray-600">No posts yet. Click "Fetch Latest Tech News" to get started!</p>
        </div>
      )}
    </div>
  )
}


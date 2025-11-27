'use client'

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

interface PostCardProps {
  post: Post
  onApprove?: () => void
  onReject?: () => void
}

export default function PostCard({ post, onApprove, onReject }: PostCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'approved':
        return 'bg-green-100 text-green-800'
      case 'posted':
        return 'bg-purple-100 text-purple-800'
      case 'rejected':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(post.status)}`}>
              {post.status.toUpperCase()}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
              {post.category}
            </span>
          </div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">{post.title}</h3>
        </div>
      </div>

      <div className="prose max-w-none mb-4">
        <p className="text-gray-700 whitespace-pre-wrap">{post.content}</p>
      </div>

      {post.sourceUrl && (
        <a
          href={post.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-blue-600 hover:underline mb-4 inline-block"
        >
          View Source →
        </a>
      )}

      <div className="flex justify-between items-center text-sm text-gray-500">
        <div>
          Created: {new Date(post.createdAt).toLocaleString()}
          {post.scheduledDate && (
            <span className="ml-4">
              Scheduled: {new Date(post.scheduledDate).toLocaleString()}
            </span>
          )}
          {post.postedAt && (
            <span className="ml-4">
              Posted: {new Date(post.postedAt).toLocaleString()}
            </span>
          )}
        </div>
      </div>

      {post.status === 'pending' && onApprove && onReject && (
        <div className="mt-4 flex gap-2">
          <button
            onClick={onApprove}
            className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors font-medium"
          >
            Approve (Schedule for Tomorrow)
          </button>
          <button
            onClick={onReject}
            className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 transition-colors font-medium"
          >
            Reject
          </button>
        </div>
      )}
    </div>
  )
}


'use client'

import { useState } from 'react'
import { Edit, Trash2, Calendar, Tag, FileText, Lock, Eye } from 'lucide-react'
import { Note } from '@/types'
import NoteForm from './NoteForm'

interface NoteCardProps {
  note: Note
  onUpdate: (id: string, data: Partial<Note>) => void
  onDelete: (id: string) => void
}

export default function NoteCard({ note, onUpdate, onDelete }: NoteCardProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [showFullContent, setShowFullContent] = useState(false)

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this note?')) {
      onDelete(note.id)
    }
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const truncatedContent = note.content.length > 150 
    ? note.content.substring(0, 150) + '...'
    : note.content

  return (
    <>
      <div className="card p-6 hover:shadow-lg transition-shadow duration-200">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-2">
            <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">
              {note.title}
            </h3>
            {note.isPrivate && (
              <Lock className="w-4 h-4 text-red-500" title="Private note" />
            )}
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setIsEditing(true)}
              className="p-2 text-gray-400 hover:text-primary-600 transition-colors"
              title="Edit note"
            >
              <Edit className="w-4 h-4" />
            </button>
            <button
              onClick={handleDelete}
              className="p-2 text-gray-400 hover:text-red-600 transition-colors"
              title="Delete note"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="mb-4">
          <p className="text-gray-700 text-sm leading-relaxed">
            {showFullContent ? note.content : truncatedContent}
          </p>
          {note.content.length > 150 && (
            <button
              onClick={() => setShowFullContent(!showFullContent)}
              className="text-primary-600 hover:text-primary-700 text-sm font-medium mt-2 flex items-center space-x-1"
            >
              <Eye className="w-4 h-4" />
              <span>{showFullContent ? 'Show less' : 'Show more'}</span>
            </button>
          )}
        </div>

        {note.tags.length > 0 && (
          <div className="mb-4">
            <div className="flex flex-wrap gap-2">
              {note.tags.map(tag => (
                <span
                  key={tag}
                  className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary-100 text-primary-800"
                >
                  <Tag className="w-3 h-3 mr-1" />
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {note.attachments && note.attachments.length > 0 && (
          <div className="mb-4">
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <FileText className="w-4 h-4" />
              <span>{note.attachments.length} attachment(s)</span>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between text-sm text-gray-500">
          <div className="flex items-center space-x-1">
            <Calendar className="w-4 h-4" />
            <span>{formatDate(note.createdAt)}</span>
          </div>
          {note.updatedAt !== note.createdAt && (
            <span className="text-xs">Updated</span>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      {isEditing && (
        <NoteForm
          note={note}
          onClose={() => setIsEditing(false)}
          onSubmit={(data) => {
            onUpdate(note.id, data)
            setIsEditing(false)
          }}
        />
      )}
    </>
  )
}

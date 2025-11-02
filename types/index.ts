export interface Note {
  id: string
  title: string
  content: string
  isPrivate: boolean
  tags: string[]
  attachments: Attachment[]
  authorId: string
  createdAt: string
  updatedAt: string
}

export interface Attachment {
  id: string
  filename: string
  originalName: string
  mimeType: string
  size: number
  path: string
  noteId: string
  createdAt: string
}

export interface User {
  id: string
  name?: string
  email: string
  image?: string
}

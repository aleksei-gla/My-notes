# Private Notes App

A secure web application for managing private notes with an admin panel, built with Next.js, TypeScript, and SQLite.

## Features

- 🔐 **Secure Authentication** - NextAuth.js with credentials provider
- 📝 **Note Management** - Create, read, update, and delete notes
- 🏷️ **Tag System** - Organize notes with custom tags
- 🔍 **Search & Filter** - Find notes quickly with search and tag filtering
- 🔒 **Privacy Controls** - Mark notes as private or public
- 📎 **File Attachments** - Upload and attach files to notes
- 📱 **Responsive Design** - Works on desktop and mobile devices
- 🎨 **Modern UI** - Clean, intuitive interface with Tailwind CSS

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: SQLite with Prisma ORM
- **Authentication**: NextAuth.js
- **File Storage**: Local file system
- **UI Components**: Lucide React icons

## Quick Start

1. **Clone and setup**:
   ```bash
   cd "My notes"
   node setup.js
   ```

2. **Start the development server**:
   ```bash
   npm run dev
   ```

3. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

4. **Sign in with demo credentials**:
   - Email: `admin@example.com`
   - Password: `password123`

## Project Structure

```
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── auth/              # Authentication pages
│   └── globals.css        # Global styles
├── components/            # React components
├── lib/                   # Utility libraries
├── prisma/                # Database schema
├── types/                 # TypeScript type definitions
└── uploads/               # File uploads directory
```

## Database Schema

The app uses SQLite with the following main entities:

- **Users** - User accounts and authentication
- **Notes** - Private notes with content and metadata
- **Attachments** - File attachments linked to notes
- **Tags** - Categorization system for notes

## API Endpoints

- `GET /api/notes` - Fetch all notes for authenticated user
- `POST /api/notes` - Create a new note
- `PUT /api/notes/[id]` - Update a note
- `DELETE /api/notes/[id]` - Delete a note

## Development Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Database commands
npm run db:push      # Push schema changes to database
npm run db:generate  # Generate Prisma client
npm run db:studio    # Open Prisma Studio (database GUI)

# Linting
npm run lint
```

## Security Features

- **Authentication Required** - All routes protected by NextAuth.js
- **User Isolation** - Users can only access their own notes
- **Input Validation** - Server-side validation for all inputs
- **SQL Injection Protection** - Prisma ORM prevents SQL injection
- **File Upload Security** - Restricted file types and size limits

## Customization

### Adding New Features

1. **Database Changes**: Update `prisma/schema.prisma` and run `npm run db:push`
2. **API Routes**: Add new routes in `app/api/`
3. **Components**: Create reusable components in `components/`
4. **Styling**: Use Tailwind CSS classes or extend the theme

### Environment Variables

Create a `.env.local` file with:

```env
DATABASE_URL="file:./dev.db"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"
UPLOAD_DIR="./uploads"
```

## Deployment

For production deployment:

1. **Set up environment variables** with production values
2. **Run database migrations**: `npm run db:push`
3. **Build the application**: `npm run build`
4. **Start the server**: `npm start`

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available under the [MIT License](LICENSE).

## Support

For questions or issues, please open a GitHub issue or contact the development team.

import { v4 as uuidv4 } from 'uuid';
import { AppError } from '../errors/AppError';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Local File Storage Service
 * This service is used for development/staging environments to store files locally
 * In production, use S3Service instead (see s3.service.ts)
 */
export class LocalStorageService {
  private uploadDir: string;

  constructor() {
    // Set up local file storage directory
    this.uploadDir = path.join(process.cwd(), 'public', 'uploads', 'menu-items');

    // Create directory if it doesn't exist
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async uploadFile(file: Express.Multer.File): Promise<string> {
    if (!file) {
      throw new AppError('No file provided', 400);
    }

    const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new AppError('Only JPG and PNG files are allowed', 400);
    }

    const maxSize = parseInt(process.env.MAX_FILE_SIZE || '2097152');
    if (file.size > maxSize) {
      throw new AppError('File size must not exceed 2MB', 400);
    }

    const fileExtension = file.originalname.split('.').pop();
    const fileName = `${uuidv4()}.${fileExtension}`;

    try {
      const filePath = path.join(this.uploadDir, fileName);

      // Write file to local directory
      fs.writeFileSync(filePath, file.buffer);

      // Return public URL for accessing the file
      const baseUrl = process.env.BASE_URL || `http://localhost:${process.env.PORT || 3000}`;
      return `${baseUrl}/uploads/menu-items/${fileName}`;
    } catch (error) {
      console.error('Local file upload error:', error);
      throw new AppError('Failed to upload file', 500);
    }
  }
}

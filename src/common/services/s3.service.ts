import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { v4 as uuidv4 } from 'uuid';
import { AppError } from '../errors/AppError';

export class S3Service {
  private s3Client: S3Client;
  private bucketName: string;

  constructor() {
    this.s3Client = new S3Client({
      region: process.env.AWS_REGION || 'us-east-1',
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || ''
      }
    });

    this.bucketName = process.env.AWS_S3_BUCKET || '';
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

    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: `menu-items/${fileName}`,
      Body: file.buffer,
      ContentType: file.mimetype,
      ACL: 'public-read'
    });

    try {
      await this.s3Client.send(command);
      return `https://${this.bucketName}.s3.${process.env.AWS_REGION}.amazonaws.com/menu-items/${fileName}`;
    } catch (error) {
      console.error('S3 upload error:', error);
      throw new AppError('Failed to upload file', 500);
    }
  }
}

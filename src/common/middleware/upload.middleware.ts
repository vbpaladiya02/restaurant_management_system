import { Request, Response, NextFunction } from 'express';
import multer from 'multer';
// PRODUCTION: Use S3Service for production deployment
// import { S3Service } from '../services/s3.service';
// DEVELOPMENT: Use LocalStorageService for local development
import { LocalStorageService } from '../services/local-storage.service';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE || '2097152')
  }
});

// PRODUCTION: Initialize S3Service for production deployment
// const s3Service = new S3Service();

// DEVELOPMENT: Initialize LocalStorageService for local development
const localStorageService = new LocalStorageService();

export const uploadMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  upload.single('image')(req, res, async (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message,
        details: {}
      });
    }

    if (req.file) {
      try {
        // PRODUCTION: Use S3 service for file upload
        // const fileUrl = await s3Service.uploadFile(req.file);

        // DEVELOPMENT: Use local storage for file upload
        const fileUrl = await localStorageService.uploadFile(req.file);

        (req as any).fileUrl = fileUrl;
      } catch (error: any) {
        return res.status(error.status || 500).json({
          success: false,
          message: error.message,
          details: {}
        });
      }
    }

    next();
  });
};

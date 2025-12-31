import { AppError } from '../AppError';

describe('AppError', () => {
  it('should create error with custom message and status', () => {
    const error = new AppError('Test error', 400);
    expect(error.message).toBe('Test error');
    expect(error.status).toBe(400);
  });

  it('should default to status 500', () => {
    const error = new AppError('Server error');
    expect(error.status).toBe(500);
  });

  it('should be instance of Error', () => {
    const error = new AppError('Test error', 404);
    expect(error).toBeInstanceOf(Error);
  });

  it('should be instance of AppError', () => {
    const error = new AppError('Test error', 404);
    expect(error).toBeInstanceOf(AppError);
  });
});

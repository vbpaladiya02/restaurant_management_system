import { addMinutes } from '../date.utils';

describe('addMinutes', () => {
  it('should add positive minutes to a date', () => {
    const date = new Date('2024-01-01T12:00:00Z');
    const result = addMinutes(date, 30);
    expect(result.getMinutes()).toBe(30);
  });

  it('should subtract minutes when negative value is provided', () => {
    const date = new Date('2024-01-01T12:30:00Z');
    const result = addMinutes(date, -15);
    expect(result.getMinutes()).toBe(15);
  });

  it('should handle hour overflow', () => {
    const date = new Date('2024-01-01T12:45:00Z');
    const result = addMinutes(date, 30);
    expect(result.getHours()).toBe(13);
    expect(result.getMinutes()).toBe(15);
  });

  it('should not modify the original date', () => {
    const date = new Date('2024-01-01T12:00:00Z');
    const originalTime = date.getTime();
    addMinutes(date, 30);
    expect(date.getTime()).toBe(originalTime);
  });
});

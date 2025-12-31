import { safeParse } from '../json.utils';

describe('safeParse', () => {
  it('should parse valid JSON string', () => {
    const json = '{"name":"John","age":30}';
    const result = safeParse<{ name: string; age: number }>(json);
    expect(result).toEqual({ name: 'John', age: 30 });
  });

  it('should return null for invalid JSON', () => {
    const invalidJson = '{name: John}';
    const result = safeParse(invalidJson);
    expect(result).toBeNull();
  });

  it('should parse arrays', () => {
    const json = '[1,2,3,4,5]';
    const result = safeParse<number[]>(json);
    expect(result).toEqual([1, 2, 3, 4, 5]);
  });

  it('should return null for empty string', () => {
    const result = safeParse('');
    expect(result).toBeNull();
  });

  it('should parse null value', () => {
    const json = 'null';
    const result = safeParse(json);
    expect(result).toBeNull();
  });

  it('should parse boolean values', () => {
    const result = safeParse<boolean>('true');
    expect(result).toBe(true);
  });
});

import Redis from 'ioredis';

class RedisWrapper {
  private client: Redis;

  constructor(client: Redis) {
    this.client = client;
  }

  async setJSON(key: string, value: any, expiresIn?: number): Promise<void> {
    const serialized = JSON.stringify(value);
    if (expiresIn) {
      await this.client.setex(key, expiresIn, serialized);
    } else {
      await this.client.set(key, serialized);
    }
  }

  async getJSON<T>(key: string): Promise<T | null> {
    const data = await this.client.get(key);
    if (!data) return null;

    try {
      return JSON.parse(data) as T;
    } catch {
      return null;
    }
  }

  async del(key: string): Promise<void> {
    await this.client.del(key);
  }

  async delPattern(pattern: string): Promise<void> {
    const keys = await this.client.keys(pattern);
    if (keys.length > 0) {
      await this.client.del(...keys);
    }
  }
}

export default RedisWrapper;

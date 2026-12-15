import { Injectable } from '@nestjs/common';
import { InjectRedis } from '@nestjs-modules/ioredis';
import Redis from 'ioredis';

@Injectable()
export class RedisCacheService {
  constructor(@InjectRedis() private readonly redisClient: Redis) {}

  async get(key: string): Promise<string | null> {
    return await this.redisClient.get(key);
  }

  async set(key: string, value: string, ttlInSeconds?: number): Promise<void> {
    if (ttlInSeconds) {
      await this.redisClient.set(key, value, 'EX', ttlInSeconds);
    } else {
      await this.redisClient.set(key, value);
    }
  }

  async delete(key: string): Promise<number> {
    return await this.redisClient.del(key);
  }

  async dailyViews(increment: boolean): Promise<number> {
    const day = new Date(Date.now() + 8 * 3600_000).toISOString().slice(0, 10);
    const key = `study:views:${day}`;
    if (!increment) return Number(await this.get(key));
    const result = await this.redisClient
      .multi()
      .incr(key)
      .expire(key, 172800)
      .exec();
    if (!result || result.some(([error]) => error))
      throw new Error('Daily view counter unavailable');
    return Number(result[0][1]);
  }

  async ping(): Promise<string> {
    return await this.redisClient.ping();
  }
}

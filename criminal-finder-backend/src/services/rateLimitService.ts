export interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
  service: string;
}

export interface RateLimitStatus {
  allowed: boolean;
  remainingRequests: number;
  resetTime: number;
  currentUsage: number;
}

export class RateLimitService {
  private requests: Map<string, number[]> = new Map();
  private readonly maxRequests: number;
  private readonly windowMs: number;
  private readonly service: string;

  constructor(config: RateLimitConfig) {
    this.maxRequests = config.maxRequests;
    this.windowMs = config.windowMs;
    this.service = config.service;
  }

  public async checkLimit(identifier: string = 'global'): Promise<RateLimitStatus> {
    const now = Date.now();
    const windowStart = now - this.windowMs;

    // Get existing requests for this identifier
    let userRequests = this.requests.get(identifier) || [];

    // Filter out requests outside the current window
    userRequests = userRequests.filter(timestamp => timestamp > windowStart);

    // Check if under limit
    const allowed = userRequests.length < this.maxRequests;
    
    if (allowed) {
      // Add current request
      userRequests.push(now);
      this.requests.set(identifier, userRequests);
    }

    const remainingRequests = Math.max(0, this.maxRequests - userRequests.length);
    const resetTime = this.getResetTime(identifier);

    // Log usage
    console.log(`${this.service} usage: ${userRequests.length}/${this.maxRequests} for ${identifier}`);

    if (!allowed) {
      console.warn(`Rate limit exceeded for ${this.service} - ${identifier}`);
    }

    return {
      allowed,
      remainingRequests,
      resetTime,
      currentUsage: userRequests.length
    };
  }

  public getRemainingRequests(identifier: string = 'global'): number {
    const now = Date.now();
    const windowStart = now - this.windowMs;
    const userRequests = (this.requests.get(identifier) || [])
      .filter(timestamp => timestamp > windowStart);

    return Math.max(0, this.maxRequests - userRequests.length);
  }

  public getResetTime(identifier: string = 'global'): number {
    const userRequests = this.requests.get(identifier) || [];
    if (userRequests.length === 0) return 0;

    const oldestRequest = Math.min(...userRequests);
    return oldestRequest + this.windowMs;
  }

  public getCurrentUsage(identifier: string = 'global'): number {
    const now = Date.now();
    const windowStart = now - this.windowMs;
    const userRequests = (this.requests.get(identifier) || [])
      .filter(timestamp => timestamp > windowStart);

    return userRequests.length;
  }

  public getUsageStats(): {
    service: string;
    totalIdentifiers: number;
    totalRequests: number;
    maxRequests: number;
    windowMs: number;
  } {
    let totalRequests = 0;
    const now = Date.now();
    const windowStart = now - this.windowMs;

    for (const requests of this.requests.values()) {
      totalRequests += requests.filter(timestamp => timestamp > windowStart).length;
    }

    return {
      service: this.service,
      totalIdentifiers: this.requests.size,
      totalRequests,
      maxRequests: this.maxRequests,
      windowMs: this.windowMs
    };
  }

  public resetLimits(identifier?: string): void {
    if (identifier) {
      this.requests.delete(identifier);
      console.log(`Rate limits reset for ${this.service} - ${identifier}`);
    } else {
      this.requests.clear();
      console.log(`All rate limits reset for ${this.service}`);
    }
  }

  public cleanupExpiredRequests(): void {
    const now = Date.now();
    const windowStart = now - this.windowMs;

    for (const [identifier, requests] of this.requests.entries()) {
      const validRequests = requests.filter(timestamp => timestamp > windowStart);
      
      if (validRequests.length === 0) {
        this.requests.delete(identifier);
      } else {
        this.requests.set(identifier, validRequests);
      }
    }
  }
}

// Factory function to create rate limiters for different services
export function createRateLimiters() {
  const geminiLiveLimit = parseInt(process.env.GEMINI_LIVE_LIMIT || '100');
  const geminiImageLimit = parseInt(process.env.GEMINI_IMAGE_LIMIT || '300');
  const windowMs = parseInt(process.env.RATE_LIMIT_WINDOW_MS || '3600000'); // 1 hour

  return {
    geminiLive: new RateLimitService({
      maxRequests: geminiLiveLimit,
      windowMs,
      service: 'gemini-live'
    }),
    geminiImage: new RateLimitService({
      maxRequests: geminiImageLimit,
      windowMs,
      service: 'gemini-image'
    })
  };
}

// Cleanup service to periodically remove expired requests
export class RateLimitCleanupService {
  private rateLimiters: RateLimitService[];
  private cleanupInterval: NodeJS.Timeout | null = null;

  constructor(rateLimiters: RateLimitService[]) {
    this.rateLimiters = rateLimiters;
  }

  public startCleanup(intervalMs: number = 300000): void { // 5 minutes
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }

    this.cleanupInterval = setInterval(() => {
      console.log('Running rate limit cleanup...');
      for (const limiter of this.rateLimiters) {
        limiter.cleanupExpiredRequests();
      }
    }, intervalMs);

    console.log(`Rate limit cleanup service started with ${intervalMs}ms interval`);
  }

  public stopCleanup(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
      console.log('Rate limit cleanup service stopped');
    }
  }
}

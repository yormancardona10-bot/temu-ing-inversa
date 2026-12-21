interface CacheEntry<T> {
  value: T;
  expires_at_ms: number;
}

interface NetworkInformationLike {
  saveData?: boolean;
}

interface NavigatorWithConnection extends Navigator {
  connection?: NetworkInformationLike;
}

export interface PrefetchCacheOptions {
  max_entries?: number;
  ttl_ms?: number;
}

export class PrefetchCache<T> {
  private readonly max_entries: number;
  private readonly ttl_ms: number;
  private readonly store = new Map<string, CacheEntry<T>>();
  private readonly in_flight = new Map<string, Promise<T>>();

  constructor(options: PrefetchCacheOptions = {}) {
    this.max_entries = options.max_entries ?? 40;
    this.ttl_ms = options.ttl_ms ?? 60_000;
  }

  public is_save_data_enabled(): boolean {
    if (typeof navigator === 'undefined') return false;
    const nav = navigator as NavigatorWithConnection;
    return nav.connection?.saveData === true;
  }

  public get(key: string, now_ms: number = Date.now()): T | undefined {
    const entry = this.store.get(key);
    if (!entry) return undefined;

    if (now_ms >= entry.expires_at_ms) {
      this.store.delete(key);
      return undefined;
    }

    // Refrescar orden LRU
    this.store.delete(key);
    this.store.set(key, entry);
    return entry.value;
  }

  public set(key: string, value: T, now_ms: number = Date.now()): void {
    if (this.store.has(key)) {
      this.store.delete(key);
    } else if (this.store.size >= this.max_entries) {
      const oldest_key = this.store.keys().next().value;
      if (oldest_key !== undefined) {
        this.store.delete(oldest_key);
      }
    }

    this.store.set(key, {
      value,
      expires_at_ms: now_ms + this.ttl_ms,
    });
  }

  public async prefetch(
    key: string,
    loader: () => Promise<T>,
    now_ms: number = Date.now(),
  ): Promise<T | undefined> {
    if (this.is_save_data_enabled()) {
      return undefined;
    }

    const cached = this.get(key, now_ms);
    if (cached !== undefined) {
      return cached;
    }

    const existing_promise = this.in_flight.get(key);
    if (existing_promise) {
      return existing_promise;
    }

    const request_promise = loader()
      .then((result) => {
        this.set(key, result, Date.now());
        return result;
      })
      .finally(() => {
        this.in_flight.delete(key);
      });

    this.in_flight.set(key, request_promise);
    return request_promise;
  }

  public clear(): void {
    this.store.clear();
    this.in_flight.clear();
  }

  public size(): number {
    return this.store.size;
  }
}

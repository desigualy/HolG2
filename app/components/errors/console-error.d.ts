/**
 * Proxy around console.error so we can hook into hydration or render errors
 * in development without muting standard logging.
 */
export declare function consoleError(...args: unknown[]): void;

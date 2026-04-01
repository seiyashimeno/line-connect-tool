import { config } from '../config';

class Logger {
  private debug: boolean;

  constructor(debug: boolean) {
    this.debug = debug;
  }

  log(...args: unknown[]): void {
    if (this.debug) {
      console.log(...args);
    }
  }

  info(...args: unknown[]): void {
    if (this.debug) {
      console.info('[INFO]', ...args);
    }
  }

  warn(...args: unknown[]): void {
    console.warn('[WARN]', ...args);
  }

  error(...args: unknown[]): void {
    console.error('[ERROR]', ...args);
  }
}

export const logger = new Logger(config.debug);

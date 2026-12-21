import { APIRequestContext, request } from '@playwright/test';

export class APIClient {
  private context?: APIRequestContext;

  async create(baseURL: string, headers: Record<string, string> = {}): Promise<void> {
    this.context = await request.newContext({ baseURL, extraHTTPHeaders: headers });
  }

  async get(url: string) {
    if (!this.context) throw new Error('API client is not initialized.');
    return this.context.get(url);
  }

  async post(url: string, data: unknown) {
    if (!this.context) throw new Error('API client is not initialized.');
    return this.context.post(url, { data });
  }

  async dispose(): Promise<void> {
    await this.context?.dispose();
  }
}

/**
 * Reusable API helper for test setup and assertions.
 * Provides authenticated request methods with built-in retry logic
 * for handling the backend's simulated flakiness.
 */

const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 500;

export class ApiClient {
  constructor(request, baseURL = 'http://localhost:3001') {
    this.request = request;
    this.baseURL = baseURL;
    this.token = null;
  }

  async login(username = 'admin', password = 'admin123') {
    const res = await this.request.post(`${this.baseURL}/api/auth/login`, {
      data: { username, password },
    });
    const data = await res.json();
    this.token = data.token;
    return data;
  }

  headers() {
    const h = { 'Content-Type': 'application/json' };
    if (this.token) h.Authorization = `Bearer ${this.token}`;
    return h;
  }

  /**
   * Retry wrapper — retries on 500 (simulated flaky failure).
   */
  async withRetry(fn) {
    let lastError;
    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        const res = await fn();
        if (res.status() === 500) {
          const body = await res.json().catch(() => ({}));
          if (body.retryable && attempt < MAX_RETRIES) {
            await new Promise((r) => setTimeout(r, RETRY_DELAY_MS * attempt));
            continue;
          }
        }
        return res;
      } catch (err) {
        lastError = err;
        if (attempt < MAX_RETRIES) {
          await new Promise((r) => setTimeout(r, RETRY_DELAY_MS * attempt));
        }
      }
    }
    throw lastError;
  }

  async createTask(task) {
    return this.withRetry(() =>
      this.request.post(`${this.baseURL}/api/tasks`, {
        headers: this.headers(),
        data: task,
      })
    );
  }

  async getTasks() {
    return this.withRetry(() =>
      this.request.get(`${this.baseURL}/api/tasks`, {
        headers: this.headers(),
      })
    );
  }

  async getTask(id) {
    return this.withRetry(() =>
      this.request.get(`${this.baseURL}/api/tasks/${id}`, {
        headers: this.headers(),
      })
    );
  }

  async updateTask(id, updates) {
    return this.withRetry(() =>
      this.request.put(`${this.baseURL}/api/tasks/${id}`, {
        headers: this.headers(),
        data: updates,
      })
    );
  }

  async deleteTask(id) {
    return this.withRetry(() =>
      this.request.delete(`${this.baseURL}/api/tasks/${id}`, {
        headers: this.headers(),
      })
    );
  }

  async resetStore() {
    return this.request.post(`${this.baseURL}/api/test/reset`);
  }
}

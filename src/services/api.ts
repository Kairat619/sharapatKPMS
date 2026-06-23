/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Universal Client Broker for Local Simulation & Real Google Sheet Apps Script Backend
export class KPMSApiService {
  private static getGasUrl(): string | null {
    return localStorage.getItem('sharapat_gas_deploy_url');
  }

  private static getCurrentUser(): string {
    return localStorage.getItem('sharapat_user_email') || 'wkz777@gmail.com';
  }

  // Universal GET resolver
  private static async get<T>(route: string): Promise<T> {
    const gasUrl = this.getGasUrl();
    const userEmail = this.getCurrentUser();

    if (gasUrl) {
      // Direct Live Google Sheets Sync via Apps Script
      const delimiter = gasUrl.indexOf('?') === -1 ? '?' : '&';
      const targetUrl = `${gasUrl}${delimiter}route=${route}&currentUser=${encodeURIComponent(userEmail)}`;
      
      const response = await fetch(targetUrl, {
        method: 'GET',
        mode: 'cors'
      });
      if (!response.ok) {
        throw new Error(`Live Google Sheets Sync error: ${response.statusText}`);
      }
      return response.json();
    } else {
      // Local High-Fidelity express simulation
      const response = await fetch(`/api/${route}`);
      if (!response.ok) {
        throw new Error(`Local simulation server error: ${response.statusText}`);
      }
      return response.json();
    }
  }

  // Universal POST/MUTATION resolver
  private static async post<T>(route: string, payload: any): Promise<T> {
    const gasUrl = this.getGasUrl();
    const userEmail = this.getCurrentUser();

    if (gasUrl) {
      // Send as POST containing route parameters for GAS
      const requestBody = {
        route,
        currentUser: userEmail,
        ...payload
      };

      const response = await fetch(gasUrl, {
        method: 'POST',
        mode: 'cors',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8' // GAS Web Apps handle text transfers best
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        throw new Error(`Live Google Sheets Post action failed: ${response.statusText}`);
      }
      return response.json();
    } else {
      // Standard Express REST endpoints
      // We convert route names back to REST subpaths for local Express:
      let localPath = `/api/${route}`;
      let method = 'POST';

      if (route === 'create-daily-report') {
        localPath = '/api/daily-report';
        method = 'POST';
      } else if (route === 'update-daily-report') {
        localPath = `/api/daily-report/${payload.id}`;
        method = 'PUT';
      } else if (route === 'delete-daily-report') {
        localPath = `/api/daily-report/${payload.id}`;
        method = 'DELETE';
      } else if (route === 'create-user') {
        localPath = '/api/users';
        method = 'POST';
      } else if (route === 'update-user') {
        localPath = `/api/users/${payload.email}`;
        method = 'PUT';
      } else if (route === 'save-setting') {
        localPath = '/api/settings';
        method = 'POST';
      }

      const response = await fetch(localPath, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...payload.data,
          currentUserEmail: userEmail,
          id: payload.id
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Local action failed: ${response.statusText}`);
      }
      return response.json();
    }
  }

  // -----------------------------------------------------------
  // API EXPOSED SERVICES
  // -----------------------------------------------------------

  public static async getDashboard() {
    return this.get<any>('dashboard');
  }

  public static async getEmployees() {
    return this.get<any[]>('employees');
  }

  public static async getDepartments() {
    return this.get<any[]>('departments');
  }

  public static async getAnalytics() {
    return this.get<any>('analytics');
  }

  public static async getLeaderboard() {
    return this.get<any[]>('leaderboard');
  }

  public static async getReports() {
    return this.get<any>('reports');
  }

  public static async getUsers() {
    return this.get<any[]>('users');
  }

  public static async getSettings() {
    return this.get<any[]>('settings');
  }

  // Mutations
  public static async createDailyReport(data: any) {
    return this.post<any>('create-daily-report', { data });
  }

  public static async updateDailyReport(id: string, department: string, data: any) {
    return this.post<any>('update-daily-report', { id, department, data });
  }

  public static async deleteDailyReport(id: string, department: string) {
    return this.post<any>('delete-daily-report', { id, department });
  }

  public static async createUser(data: any) {
    return this.post<any>('create-user', { data });
  }

  public static async updateUser(email: string, data: any) {
    return this.post<any>('update-user', { email, data });
  }

  public static async saveSetting(key: string, value: string) {
    return this.post<any>('save-setting', { key, value });
  }
}

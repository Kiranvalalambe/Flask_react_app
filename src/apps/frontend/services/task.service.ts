import APIService from 'frontend/services/api.service';
import { AccessToken, ApiResponse, PaginationResult, Task } from 'frontend/types';
import { JsonObject } from 'frontend/types/common-types';

export default class TaskService extends APIService {
  async list(
    userAccessToken: AccessToken,
    page?: number,
    size?: number,
  ): Promise<ApiResponse<PaginationResult<Task>>> {
    const response = await this.apiClient.get<JsonObject>(
      `/accounts/${userAccessToken.accountId}/tasks`,
      {
        headers: { Authorization: `Bearer ${userAccessToken.token}` },
        params: {
          ...(page ? { page } : {}),
          ...(size ? { size } : {}),
        },
      },
    );
    const pagination = PaginationResult.fromJson<Task>(
      response.data,
      (item) => new Task(item as JsonObject),
    );
    return new ApiResponse(pagination);
  }

  async create(
    userAccessToken: AccessToken,
    title: string,
    description: string,
  ): Promise<ApiResponse<Task>> {
    const response = await this.apiClient.post<JsonObject>(
      `/accounts/${userAccessToken.accountId}/tasks`,
      { title, description },
      {
        headers: { Authorization: `Bearer ${userAccessToken.token}` },
      },
    );
    return new ApiResponse(new Task(response.data));
  }

  async get(
    userAccessToken: AccessToken,
    taskId: string,
  ): Promise<ApiResponse<Task>> {
    const response = await this.apiClient.get<JsonObject>(
      `/accounts/${userAccessToken.accountId}/tasks/${taskId}`,
      { headers: { Authorization: `Bearer ${userAccessToken.token}` } },
    );
    return new ApiResponse(new Task(response.data));
  }

  async update(
    userAccessToken: AccessToken,
    taskId: string,
    title: string,
    description: string,
  ): Promise<ApiResponse<Task>> {
    const response = await this.apiClient.patch<JsonObject>(
      `/accounts/${userAccessToken.accountId}/tasks/${taskId}`,
      { title, description },
      { headers: { Authorization: `Bearer ${userAccessToken.token}` } },
    );
    return new ApiResponse(new Task(response.data));
  }

  async delete(
    userAccessToken: AccessToken,
    taskId: string,
  ): Promise<ApiResponse<void>> {
    await this.apiClient.delete(
      `/accounts/${userAccessToken.accountId}/tasks/${taskId}`,
      { headers: { Authorization: `Bearer ${userAccessToken.token}` } },
    );
    return new ApiResponse<void>();
  }
}


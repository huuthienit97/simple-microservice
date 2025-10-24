export declare class HttpClient {
    private client;
    constructor(baseURL: string, timeout?: number);
    get<T>(url: string, headers?: Record<string, string>): Promise<T>;
    post<T>(url: string, data?: any, headers?: Record<string, string>): Promise<T>;
    put<T>(url: string, data?: any, headers?: Record<string, string>): Promise<T>;
    delete<T>(url: string, headers?: Record<string, string>): Promise<T>;
    setDefaultHeaders(headers: Record<string, string>): void;
    setAuthToken(token: string): void;
    removeAuthToken(): void;
}
export declare const userServiceClient: HttpClient;
export declare const emailServiceClient: HttpClient;
//# sourceMappingURL=httpClient.d.ts.map
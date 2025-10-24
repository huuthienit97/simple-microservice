"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.emailServiceClient = exports.userServiceClient = exports.HttpClient = void 0;
const axios_1 = __importDefault(require("axios"));
class HttpClient {
    constructor(baseURL, timeout = 5000) {
        this.client = axios_1.default.create({
            baseURL,
            timeout,
            headers: {
                'Content-Type': 'application/json',
            },
        });
        this.client.interceptors.request.use((config) => {
            console.log(`🌐 ${config.method?.toUpperCase()} ${config.url}`);
            return config;
        }, (error) => {
            console.error('❌ Request error:', error.message);
            return Promise.reject(error);
        });
        this.client.interceptors.response.use((response) => {
            console.log(`✅ ${response.status} ${response.config.url}`);
            return response;
        }, (error) => {
            console.error(`❌ ${error.response?.status || 'Network Error'} ${error.config?.url}`);
            return Promise.reject(error);
        });
    }
    async get(url, headers) {
        const response = await this.client.get(url, { headers });
        return response.data;
    }
    async post(url, data, headers) {
        const response = await this.client.post(url, data, { headers });
        return response.data;
    }
    async put(url, data, headers) {
        const response = await this.client.put(url, data, { headers });
        return response.data;
    }
    async delete(url, headers) {
        const response = await this.client.delete(url, { headers });
        return response.data;
    }
    setDefaultHeaders(headers) {
        Object.assign(this.client.defaults.headers.common, headers);
    }
    setAuthToken(token) {
        this.client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
    removeAuthToken() {
        delete this.client.defaults.headers.common['Authorization'];
    }
}
exports.HttpClient = HttpClient;
exports.userServiceClient = new HttpClient(process.env.USER_SERVICE_URL || 'http://localhost:6001', 5000);
exports.emailServiceClient = new HttpClient(process.env.EMAIL_SERVICE_URL || 'http://localhost:6003', 5000);
//# sourceMappingURL=httpClient.js.map
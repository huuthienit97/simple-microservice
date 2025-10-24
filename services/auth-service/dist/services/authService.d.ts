import { TokenPair } from './tokenService';
export interface LoginRequest {
    email: string;
    password: string;
    ipAddress?: string;
    userAgent?: string;
}
export interface LoginResponse {
    success: boolean;
    message: string;
    data?: {
        user: {
            id: string;
            email: string;
            role: string;
            permissions: string[];
        };
        tokens: TokenPair;
        session: {
            id: string;
            expiresAt: Date;
        };
    };
}
export interface RegisterRequest {
    email: string;
    password: string;
    ipAddress?: string;
    userAgent?: string;
}
export interface RegisterResponse {
    success: boolean;
    message: string;
    data?: {
        user: {
            id: string;
            email: string;
        };
    };
}
export interface RefreshTokenRequest {
    refreshToken: string;
    ipAddress?: string;
    userAgent?: string;
}
export interface RefreshTokenResponse {
    success: boolean;
    message: string;
    data?: {
        accessToken: string;
        expiresIn: number;
    };
}
export declare class AuthService {
    login(request: LoginRequest): Promise<LoginResponse>;
    register(request: RegisterRequest): Promise<RegisterResponse>;
    refreshToken(request: RefreshTokenRequest): Promise<RefreshTokenResponse>;
    logout(accessToken: string, refreshToken?: string): Promise<{
        success: boolean;
        message: string;
    }>;
    verifyToken(token: string): Promise<{
        valid: boolean;
        user?: any;
    }>;
    getCurrentUser(userId: string): Promise<{
        success: boolean;
        user?: any;
    }>;
}
export declare const authService: AuthService;
//# sourceMappingURL=authService.d.ts.map
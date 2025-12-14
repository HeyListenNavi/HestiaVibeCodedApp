export interface User {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'guard' | 'resident';
    created_at: string;
    updated_at: string;
}

export interface AuthResponse {
    access_token: string;
    user: User;
}

export interface Invitation {
    id: number;
    visitor_name?: string; // API log shows this is missing
    qr_code: string;
    expiration_date: string;
    status: 'active' | 'used' | 'expired';
    created_at: string;
}

export interface Announcement {
    id: number;
    title: string;
    content: string;
    photo_url?: string;
    created_at: string;
    user_id: number;
}

export interface ApiError {
    message: string;
    errors?: Record<string, string[]>;
}

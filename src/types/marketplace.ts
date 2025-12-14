export interface Product {
    id: number;
    title: string;
    description: string;
    price: number;
    photo_url?: string;
    user_id: number;
    created_at: string;
    user?: {
        name: string;
        email: string;
    }
}

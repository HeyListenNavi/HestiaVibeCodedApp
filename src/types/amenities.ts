export interface Amenity {
    id: number;
    name: string;
    description: string;
    capacity: number;
    photo_url?: string;
    is_active: boolean;
}

export interface Reservation {
    id: number;
    amenity_id: number;
    amenity: Amenity;
    date: string; // YYYY-MM-DD HH:mm:ss
    duration_hours: number;
    status: 'pending' | 'confirmed' | 'rejected' | 'cancelled';
    created_at: string;
}

export interface Incident {
    id: number;
    title: string;
    description: string;
    photo_url?: string;
    status: 'pending' | 'in_progress' | 'resolved' | 'closed';
    created_at: string;
}

export interface Payment {
    id: number;
    amount: number;
    payment_date: string;
    status: 'pending' | 'approved' | 'rejected';
    photo_url?: string;
    created_at: string;
}

export interface Message {
    id: number;
    content: string;
    sender_id: number;
    receiver_id?: number;
    created_at: string;
    sender: {
        id: number;
        name: string;
    };
}

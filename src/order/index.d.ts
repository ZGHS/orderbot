export type OrderStatus = 'pending' | 'processing' | 'completed' | 'cancelled';
export interface OrderQuery {
    status?: OrderStatus;
    websiteId?: number;
    accountId?: number;
    startDate?: string;
    endDate?: string;
    limit?: number;
    offset?: number;
}
export declare function listOrders(query?: OrderQuery): Promise<any>;
export declare function getOrderDetail(orderId: number): Promise<any>;
export declare function updateOrderStatus(orderId: number, status: OrderStatus): Promise<boolean>;
export declare function markOrderSynced(orderId: number): Promise<boolean>;
export declare function deleteOrder(orderId: number): Promise<boolean>;
export declare function getOrderStats(): Promise<any>;
export declare function cleanupDuplicateOrders(): Promise<any>;
//# sourceMappingURL=index.d.ts.map
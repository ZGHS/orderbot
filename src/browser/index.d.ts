import { Page, Browser } from 'playwright';
export declare function initBrowser(): Promise<Browser>;
export declare function closeBrowser(): Promise<void>;
export declare function login(page: Page, loginUrl: string, username: string, password: string, captchaSelector?: string): Promise<boolean>;
export declare function crawlOrders(page: Page, websiteUrl: string, websiteId: number, accountId: number): Promise<any[]>;
export declare function executeCrawlTask(websiteUrl: string, loginUrl: string, username: string, password: string, websiteId: number, accountId: number, captchaSelector?: string): Promise<{
    success: boolean;
    orders: any[];
}>;
//# sourceMappingURL=index.d.ts.map
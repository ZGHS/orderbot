import { Page } from 'playwright';
export declare function initCaptchaWorker(): Promise<any>;
export declare function recognizeCaptcha(imageBuffer: Buffer, maxRetries?: number): Promise<string>;
export declare function getCaptchaImage(page: Page, selector: string): Promise<Buffer>;
export declare function closeCaptchaWorker(): Promise<void>;
export declare function recognizeCaptchaFromPage(page: Page, selector: string, maxRetries?: number): Promise<string>;
//# sourceMappingURL=index.d.ts.map
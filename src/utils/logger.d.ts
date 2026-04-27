import winston from 'winston';
declare const logger: winston.Logger;
export declare function handleError(error: any, context: string): {
    success: boolean;
    message: any;
    error: any;
};
export declare const log: {
    info: (message: string, meta?: any) => winston.Logger;
    warn: (message: string, meta?: any) => winston.Logger;
    error: (message: string, meta?: any) => winston.Logger;
    debug: (message: string, meta?: any) => winston.Logger;
};
export default logger;
//# sourceMappingURL=logger.d.ts.map
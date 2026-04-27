"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.log = void 0;
exports.handleError = handleError;
const winston_1 = __importDefault(require("winston"));
const path_1 = __importDefault(require("path"));
// 日志文件路径
const logDir = path_1.default.join(__dirname, '../../logs');
// 创建日志记录器
const logger = winston_1.default.createLogger({
    level: 'info',
    format: winston_1.default.format.combine(winston_1.default.format.timestamp({
        format: 'YYYY-MM-DD HH:mm:ss'
    }), winston_1.default.format.errors({ stack: true }), winston_1.default.format.json()),
    defaultMeta: { service: 'order-sync-tool' },
    transports: [
        // 错误日志
        new winston_1.default.transports.File({
            filename: path_1.default.join(logDir, 'error.log'),
            level: 'error',
            maxsize: 5242880, // 5MB
            maxFiles: 5
        }),
        // 所有日志
        new winston_1.default.transports.File({
            filename: path_1.default.join(logDir, 'combined.log'),
            maxsize: 5242880, // 5MB
            maxFiles: 5
        }),
        // 控制台输出
        new winston_1.default.transports.Console({
            format: winston_1.default.format.combine(winston_1.default.format.colorize(), winston_1.default.format.simple())
        })
    ]
});
// 错误处理函数
function handleError(error, context) {
    logger.error(`[${context}]`, error);
    return {
        success: false,
        message: error.message || '未知错误',
        error: process.env.NODE_ENV === 'development' ? error : undefined
    };
}
// 日志级别方法
exports.log = {
    info: (message, meta) => logger.info(message, meta),
    warn: (message, meta) => logger.warn(message, meta),
    error: (message, meta) => logger.error(message, meta),
    debug: (message, meta) => logger.debug(message, meta)
};
exports.default = logger;
//# sourceMappingURL=logger.js.map
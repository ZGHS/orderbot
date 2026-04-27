"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
const db_1 = require("./db");
const captcha_1 = require("./captcha");
const browser_1 = require("./browser");
const schedule_1 = require("./schedule");
const logger_1 = require("./utils/logger");
// 初始化函数
function init() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            logger_1.log.info('开始初始化系统...');
            // 初始化数据库
            yield (0, db_1.initDatabase)();
            logger_1.log.info('数据库初始化完成');
            // 初始化验证码识别
            yield (0, captcha_1.initCaptchaWorker)();
            logger_1.log.info('验证码识别初始化完成');
            // 初始化浏览器
            yield (0, browser_1.initBrowser)();
            logger_1.log.info('浏览器初始化完成');
            // 启动定时任务
            (0, schedule_1.startSchedule)();
            logger_1.log.info('定时任务启动完成');
            logger_1.log.info('系统初始化完成');
        }
        catch (error) {
            logger_1.log.error('系统初始化失败', error);
            process.exit(1);
        }
    });
}
// 主函数
function main() {
    return __awaiter(this, void 0, void 0, function* () {
        yield init();
        // 处理进程退出
        process.on('SIGINT', () => __awaiter(this, void 0, void 0, function* () {
            logger_1.log.info('正在关闭系统...');
            yield (0, captcha_1.closeCaptchaWorker)();
            yield (0, browser_1.closeBrowser)();
            logger_1.log.info('系统已关闭');
            process.exit(0);
        }));
        // 示例：手动执行爬取任务
        // await runCrawlManually();
        // 示例：手动执行同步任务
        // await syncOrdersToERP();
    });
}
// 启动系统
main();

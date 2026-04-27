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
exports.initCaptchaWorker = initCaptchaWorker;
exports.recognizeCaptcha = recognizeCaptcha;
exports.getCaptchaImage = getCaptchaImage;
exports.closeCaptchaWorker = closeCaptchaWorker;
exports.recognizeCaptchaFromPage = recognizeCaptchaFromPage;
const tesseract_js_1 = require("tesseract.js");
// 验证码识别 worker
let worker = null;
// 初始化 Tesseract worker
function initCaptchaWorker() {
    return __awaiter(this, void 0, void 0, function* () {
        worker = yield (0, tesseract_js_1.createWorker)('eng');
        return worker;
    });
}
// 识别验证码
function recognizeCaptcha(imageBuffer_1) {
    return __awaiter(this, arguments, void 0, function* (imageBuffer, maxRetries = 3) {
        if (!worker) {
            yield initCaptchaWorker();
        }
        let retries = 0;
        let result = '';
        while (retries < maxRetries) {
            try {
                const { data: { text } } = yield worker.recognize(imageBuffer);
                // 清理识别结果，只保留字母和数字
                result = text.replace(/[^A-Za-z0-9]/g, '').trim();
                // 验证识别结果长度是否合理（通常验证码为4-6位）
                if (result.length >= 4 && result.length <= 6) {
                    return result;
                }
            }
            catch (error) {
                console.error('验证码识别失败:', error);
            }
            retries++;
            if (retries < maxRetries) {
                yield new Promise(resolve => setTimeout(resolve, 1000)); // 等待1秒后重试
            }
        }
        throw new Error(`验证码识别失败，已重试${maxRetries}次`);
    });
}
// 从页面获取验证码图片
function getCaptchaImage(page, selector) {
    return __awaiter(this, void 0, void 0, function* () {
        // 获取验证码元素
        const captchaElement = yield page.$(selector);
        if (!captchaElement) {
            throw new Error('未找到验证码元素');
        }
        // 获取验证码图片的 Base64 数据
        const captchaBase64 = yield captchaElement.screenshot({
            type: 'png'
        });
        return captchaBase64;
    });
}
// 关闭 worker
function closeCaptchaWorker() {
    return __awaiter(this, void 0, void 0, function* () {
        if (worker) {
            yield worker.terminate();
            worker = null;
        }
    });
}
// 识别页面上的验证码
function recognizeCaptchaFromPage(page_1, selector_1) {
    return __awaiter(this, arguments, void 0, function* (page, selector, maxRetries = 3) {
        const imageBuffer = yield getCaptchaImage(page, selector);
        return yield recognizeCaptcha(imageBuffer, maxRetries);
    });
}

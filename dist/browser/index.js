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
exports.initBrowser = initBrowser;
exports.closeBrowser = closeBrowser;
exports.login = login;
exports.crawlOrders = crawlOrders;
exports.executeCrawlTask = executeCrawlTask;
const playwright_1 = require("playwright");
const captcha_1 = require("../captcha");
const db_1 = require("../db");
// 浏览器实例
let browser = null;
// 初始化浏览器
function initBrowser() {
    return __awaiter(this, void 0, void 0, function* () {
        if (!browser) {
            browser = yield playwright_1.chromium.launch({
                headless: true, // 无头模式运行
                args: ['--no-sandbox', '--disable-setuid-sandbox']
            });
        }
        return browser;
    });
}
// 关闭浏览器
function closeBrowser() {
    return __awaiter(this, void 0, void 0, function* () {
        if (browser) {
            yield browser.close();
            browser = null;
        }
    });
}
// 登录网站
function login(page, loginUrl, username, password, captchaSelector) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            // 导航到登录页面
            yield page.goto(loginUrl, { timeout: 30000 });
            // 填写用户名和密码
            yield page.fill('input[type="text"], input[name="username"], input[id="username"]', username);
            yield page.fill('input[type="password"], input[name="password"], input[id="password"]', password);
            // 处理验证码
            if (captchaSelector) {
                try {
                    const captchaCode = yield (0, captcha_1.recognizeCaptchaFromPage)(page, captchaSelector);
                    yield page.fill('input[type="text"][name*="captcha"], input[type="text"][id*="captcha"]', captchaCode);
                }
                catch (error) {
                    console.error('验证码处理失败:', error);
                    return false;
                }
            }
            // 点击登录按钮
            yield page.click('button[type="submit"], input[type="submit"], button:has-text("登录"), button:has-text("Login")');
            // 等待登录完成
            yield page.waitForNavigation({ timeout: 30000 });
            // 检查是否登录成功（根据实际网站调整）
            const isLoggedIn = yield page.evaluate(() => {
                // 检查是否存在登录后的元素或不存在登录表单
                return !document.querySelector('form[action*="login"]') &&
                    (document.querySelector('.user-info') ||
                        document.querySelector('.logout') ||
                        document.title.includes('Dashboard'));
            });
            return isLoggedIn;
        }
        catch (error) {
            console.error('登录失败:', error);
            return false;
        }
    });
}
// 爬取订单数据
function crawlOrders(page, websiteUrl, websiteId, accountId) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            // 导航到订单列表页面
            yield page.goto(`${websiteUrl}/orders`, { timeout: 30000 });
            // 等待订单列表加载
            yield page.waitForSelector('.order-list, table.order-table, div.order-item', { timeout: 10000 });
            // 爬取订单数据
            const orders = yield page.evaluate(() => {
                const orderElements = document.querySelectorAll('.order-item, table.order-table tr:not(:first-child)');
                const result = [];
                orderElements.forEach(element => {
                    var _a, _b, _c, _d, _e, _f;
                    // 提取订单信息（根据实际网站结构调整）
                    const orderNumber = ((_b = (_a = element.querySelector('.order-number, .order-id')) === null || _a === void 0 ? void 0 : _a.textContent) === null || _b === void 0 ? void 0 : _b.trim()) || '';
                    const orderDate = ((_d = (_c = element.querySelector('.order-date, .date')) === null || _c === void 0 ? void 0 : _c.textContent) === null || _d === void 0 ? void 0 : _d.trim()) || '';
                    const totalAmount = parseFloat(((_f = (_e = element.querySelector('.total-amount, .amount')) === null || _e === void 0 ? void 0 : _e.textContent) === null || _f === void 0 ? void 0 : _f.replace(/[^0-9.]/g, '')) || '0');
                    if (orderNumber) {
                        // 提取订单商品（如果有）
                        const items = [];
                        const itemElements = element.querySelectorAll('.order-item-product, .product-item');
                        itemElements.forEach(itemElement => {
                            var _a, _b, _c, _d, _e, _f;
                            const productName = ((_b = (_a = itemElement.querySelector('.product-name')) === null || _a === void 0 ? void 0 : _a.textContent) === null || _b === void 0 ? void 0 : _b.trim()) || '';
                            const quantity = parseInt(((_d = (_c = itemElement.querySelector('.quantity')) === null || _c === void 0 ? void 0 : _c.textContent) === null || _d === void 0 ? void 0 : _d.replace(/[^0-9]/g, '')) || '0');
                            const price = parseFloat(((_f = (_e = itemElement.querySelector('.price')) === null || _e === void 0 ? void 0 : _e.textContent) === null || _f === void 0 ? void 0 : _f.replace(/[^0-9.]/g, '')) || '0');
                            if (productName) {
                                items.push({ productName, quantity, price });
                            }
                        });
                        result.push({
                            orderNumber,
                            orderDate,
                            totalAmount,
                            items
                        });
                    }
                });
                return result;
            });
            // 记录爬取成功日志
            yield (0, db_1.logTask)(websiteId, accountId, 'success', `成功爬取 ${orders.length} 个订单`);
            return orders;
        }
        catch (error) {
            console.error('爬取订单失败:', error);
            // 记录爬取失败日志
            yield (0, db_1.logTask)(websiteId, accountId, 'error', `爬取订单失败: ${error.message}`);
            return [];
        }
    });
}
// 执行爬取任务
function executeCrawlTask(websiteUrl, loginUrl, username, password, websiteId, accountId, captchaSelector) {
    return __awaiter(this, void 0, void 0, function* () {
        let page = null;
        try {
            // 初始化浏览器
            const browser = yield initBrowser();
            page = yield browser.newPage();
            // 登录
            const loginSuccess = yield login(page, loginUrl, username, password, captchaSelector);
            if (!loginSuccess) {
                yield (0, db_1.logTask)(websiteId, accountId, 'error', '登录失败');
                return { success: false, orders: [] };
            }
            // 爬取订单
            const orders = yield crawlOrders(page, websiteUrl, websiteId, accountId);
            return { success: true, orders };
        }
        catch (error) {
            console.error('执行爬取任务失败:', error);
            yield (0, db_1.logTask)(websiteId, accountId, 'error', `执行爬取任务失败: ${error.message}`);
            return { success: false, orders: [] };
        }
        finally {
            if (page) {
                yield page.close();
            }
        }
    });
}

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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.syncOrdersToERP = syncOrdersToERP;
exports.syncOrderToERP = syncOrderToERP;
exports.getSyncStatus = getSyncStatus;
const axios_1 = __importDefault(require("axios"));
const db_1 = require("../db");
const config_1 = require("../config");
const order_1 = require("../order");
// 同步订单到 ERP 系统
function syncOrdersToERP() {
    return __awaiter(this, void 0, void 0, function* () {
        const erpConfig = (0, config_1.getERPConfig)();
        if (!erpConfig.enabled || !erpConfig.url || !erpConfig.api_key) {
            console.log('ERP 同步已禁用或配置不完整');
            return { success: false, message: 'ERP 配置不完整' };
        }
        try {
            const db = (0, db_1.getDatabase)();
            // 获取未同步的订单
            const orders = yield db.all(`SELECT o.*, w.name as website_name, a.username as account_username
       FROM orders o
       LEFT JOIN websites w ON o.website_id = w.id
       LEFT JOIN accounts a ON o.account_id = a.id
       WHERE o.synced = 0
       LIMIT 100`);
            if (orders.length === 0) {
                return { success: true, message: '没有需要同步的订单' };
            }
            // 准备同步数据
            const syncData = orders.map(order => ({
                order_number: order.order_number,
                order_date: order.order_date,
                total_amount: order.total_amount,
                status: order.status,
                website: order.website_name,
                account: order.account_username,
                items: [] // 后续可以添加订单商品信息
            }));
            // 调用 ERP API
            const response = yield axios_1.default.post(erpConfig.url, syncData, {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${erpConfig.api_key}`
                },
                timeout: 30000
            });
            if (response.status === 200) {
                // 标记订单为已同步
                for (const order of orders) {
                    yield (0, order_1.markOrderSynced)(order.id);
                }
                return {
                    success: true,
                    message: `成功同步 ${orders.length} 个订单到 ERP 系统`
                };
            }
            else {
                return {
                    success: false,
                    message: `ERP 同步失败: ${response.status} ${response.statusText}`
                };
            }
        }
        catch (error) {
            console.error('ERP 同步失败:', error);
            return {
                success: false,
                message: `ERP 同步失败: ${error.message}`
            };
        }
    });
}
// 手动同步单个订单
function syncOrderToERP(orderId) {
    return __awaiter(this, void 0, void 0, function* () {
        const erpConfig = (0, config_1.getERPConfig)();
        if (!erpConfig.enabled || !erpConfig.url || !erpConfig.api_key) {
            return { success: false, message: 'ERP 配置不完整' };
        }
        try {
            const db = (0, db_1.getDatabase)();
            // 获取订单信息
            const order = yield db.get(`SELECT o.*, w.name as website_name, a.username as account_username
       FROM orders o
       LEFT JOIN websites w ON o.website_id = w.id
       LEFT JOIN accounts a ON o.account_id = a.id
       WHERE o.id = ?`, [orderId]);
            if (!order) {
                return { success: false, message: '订单不存在' };
            }
            if (order.synced) {
                return { success: false, message: '订单已经同步过' };
            }
            // 准备同步数据
            const syncData = {
                order_number: order.order_number,
                order_date: order.order_date,
                total_amount: order.total_amount,
                status: order.status,
                website: order.website_name,
                account: order.account_username,
                items: [] // 后续可以添加订单商品信息
            };
            // 调用 ERP API
            const response = yield axios_1.default.post(erpConfig.url, [syncData], {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${erpConfig.api_key}`
                },
                timeout: 30000
            });
            if (response.status === 200) {
                // 标记订单为已同步
                yield (0, order_1.markOrderSynced)(orderId);
                return {
                    success: true,
                    message: `成功同步订单 ${order.order_number} 到 ERP 系统`
                };
            }
            else {
                return {
                    success: false,
                    message: `ERP 同步失败: ${response.status} ${response.statusText}`
                };
            }
        }
        catch (error) {
            console.error('ERP 同步失败:', error);
            return {
                success: false,
                message: `ERP 同步失败: ${error.message}`
            };
        }
    });
}
// 获取同步状态
function getSyncStatus() {
    return __awaiter(this, void 0, void 0, function* () {
        const db = (0, db_1.getDatabase)();
        const stats = yield db.get(`SELECT
      COUNT(*) as total_orders,
      SUM(CASE WHEN synced = 1 THEN 1 ELSE 0 END) as synced_orders,
      SUM(CASE WHEN synced = 0 THEN 1 ELSE 0 END) as pending_orders
     FROM orders`);
        return {
            total_orders: stats.total_orders || 0,
            synced_orders: stats.synced_orders || 0,
            pending_orders: stats.pending_orders || 0,
            erp_enabled: (0, config_1.getERPConfig)().enabled
        };
    });
}

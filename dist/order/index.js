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
exports.listOrders = listOrders;
exports.getOrderDetail = getOrderDetail;
exports.updateOrderStatus = updateOrderStatus;
exports.markOrderSynced = markOrderSynced;
exports.deleteOrder = deleteOrder;
exports.getOrderStats = getOrderStats;
exports.cleanupDuplicateOrders = cleanupDuplicateOrders;
const db_1 = require("../db");
// 获取订单列表
function listOrders() {
    return __awaiter(this, arguments, void 0, function* (query = {}) {
        const db = (0, db_1.getDatabase)();
        let sql = `
    SELECT o.*, w.name as website_name, a.username as account_username
    FROM orders o
    LEFT JOIN websites w ON o.website_id = w.id
    LEFT JOIN accounts a ON o.account_id = a.id
    WHERE 1=1
  `;
        const params = [];
        // 添加查询条件
        if (query.status) {
            sql += ' AND o.status = ?';
            params.push(query.status);
        }
        if (query.websiteId) {
            sql += ' AND o.website_id = ?';
            params.push(query.websiteId);
        }
        if (query.accountId) {
            sql += ' AND o.account_id = ?';
            params.push(query.accountId);
        }
        if (query.startDate) {
            sql += ' AND o.order_date >= ?';
            params.push(query.startDate);
        }
        if (query.endDate) {
            sql += ' AND o.order_date <= ?';
            params.push(query.endDate);
        }
        // 添加排序和分页
        sql += ' ORDER BY o.created_at DESC';
        if (query.limit) {
            sql += ' LIMIT ?';
            params.push(query.limit);
        }
        if (query.offset) {
            sql += ' OFFSET ?';
            params.push(query.offset);
        }
        return yield db.all(sql, params);
    });
}
// 获取订单详情
function getOrderDetail(orderId) {
    return __awaiter(this, void 0, void 0, function* () {
        const db = (0, db_1.getDatabase)();
        // 获取订单基本信息
        const order = yield db.get(`SELECT o.*, w.name as website_name, a.username as account_username
     FROM orders o
     LEFT JOIN websites w ON o.website_id = w.id
     LEFT JOIN accounts a ON o.account_id = a.id
     WHERE o.id = ?`, [orderId]);
        if (!order) {
            return null;
        }
        // 获取订单商品
        const items = yield db.all('SELECT * FROM order_items WHERE order_id = ?', [orderId]);
        return Object.assign(Object.assign({}, order), { items });
    });
}
// 更新订单状态
function updateOrderStatus(orderId, status) {
    return __awaiter(this, void 0, void 0, function* () {
        const db = (0, db_1.getDatabase)();
        yield db.run('UPDATE orders SET status = ? WHERE id = ?', [status, orderId]);
        return true;
    });
}
// 标记订单为已同步
function markOrderSynced(orderId) {
    return __awaiter(this, void 0, void 0, function* () {
        const db = (0, db_1.getDatabase)();
        yield db.run('UPDATE orders SET synced = 1 WHERE id = ?', [orderId]);
        return true;
    });
}
// 删除订单
function deleteOrder(orderId) {
    return __awaiter(this, void 0, void 0, function* () {
        const db = (0, db_1.getDatabase)();
        // 开始事务
        yield db.run('BEGIN TRANSACTION');
        try {
            // 删除订单商品
            yield db.run('DELETE FROM order_items WHERE order_id = ?', [orderId]);
            // 删除订单
            yield db.run('DELETE FROM orders WHERE id = ?', [orderId]);
            yield db.run('COMMIT');
            return true;
        }
        catch (error) {
            yield db.run('ROLLBACK');
            throw error;
        }
    });
}
// 获取订单统计
function getOrderStats() {
    return __awaiter(this, void 0, void 0, function* () {
        const db = (0, db_1.getDatabase)();
        const stats = yield db.get(`SELECT
      COUNT(*) as total_orders,
      SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed_orders,
      SUM(CASE WHEN synced = 1 THEN 1 ELSE 0 END) as synced_orders,
      SUM(total_amount) as total_amount
     FROM orders`);
        return stats;
    });
}
// 清理重复订单（根据订单号和网站ID）
function cleanupDuplicateOrders() {
    return __awaiter(this, void 0, void 0, function* () {
        const db = (0, db_1.getDatabase)();
        // 查找重复订单
        const duplicates = yield db.all(`SELECT order_number, website_id, MIN(id) as keep_id
     FROM orders
     GROUP BY order_number, website_id
     HAVING COUNT(*) > 1`);
        for (const duplicate of duplicates) {
            // 删除除了最小ID之外的所有重复订单
            yield db.run('DELETE FROM orders WHERE order_number = ? AND website_id = ? AND id != ?', [duplicate.order_number, duplicate.website_id, duplicate.keep_id]);
        }
        return duplicates.length;
    });
}

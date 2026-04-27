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
exports.initDatabase = initDatabase;
exports.getDatabase = getDatabase;
exports.checkOrderExists = checkOrderExists;
exports.insertOrder = insertOrder;
exports.getOrders = getOrders;
exports.logTask = logTask;
exports.getTaskLogs = getTaskLogs;
exports.addWebsite = addWebsite;
exports.getWebsites = getWebsites;
exports.addAccount = addAccount;
exports.getAccounts = getAccounts;
const sqlite3_1 = __importDefault(require("sqlite3"));
const sqlite_1 = require("sqlite");
// 数据库连接
let db = null;
// 初始化数据库
function initDatabase() {
    return __awaiter(this, void 0, void 0, function* () {
        db = yield (0, sqlite_1.open)({
            filename: './orders.db',
            driver: sqlite3_1.default.Database
        });
        // 创建表结构
        yield db.exec(`
    CREATE TABLE IF NOT EXISTS websites (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      url TEXT NOT NULL,
      login_url TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS accounts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      website_id INTEGER NOT NULL,
      username TEXT NOT NULL,
      password TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (website_id) REFERENCES websites(id)
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT NOT NULL,
      website_id INTEGER NOT NULL,
      account_id INTEGER NOT NULL,
      order_date TEXT NOT NULL,
      total_amount REAL NOT NULL,
      status TEXT DEFAULT 'pending',
      synced BOOLEAN DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(order_number, website_id) -- 确保订单不重复
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_name TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      price REAL NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id)
    );

    CREATE TABLE IF NOT EXISTS task_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      website_id INTEGER NOT NULL,
      account_id INTEGER NOT NULL,
      status TEXT NOT NULL,
      message TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (website_id) REFERENCES websites(id),
      FOREIGN KEY (account_id) REFERENCES accounts(id)
    );
  `);
        return db;
    });
}
// 获取数据库连接
function getDatabase() {
    if (!db) {
        throw new Error('Database not initialized');
    }
    return db;
}
// 检查订单是否存在
function checkOrderExists(orderNumber, websiteId) {
    return __awaiter(this, void 0, void 0, function* () {
        const result = yield db.get('SELECT id FROM orders WHERE order_number = ? AND website_id = ?', [orderNumber, websiteId]);
        return !!result;
    });
}
// 插入订单
function insertOrder(order) {
    return __awaiter(this, void 0, void 0, function* () {
        // 检查订单是否已存在
        const exists = yield checkOrderExists(order.order_number, order.website_id);
        if (exists) {
            return null; // 订单已存在
        }
        // 开始事务
        yield db.run('BEGIN TRANSACTION');
        try {
            // 插入订单
            const orderResult = yield db.run(`INSERT INTO orders (order_number, website_id, account_id, order_date, total_amount)
       VALUES (?, ?, ?, ?, ?)`, [order.order_number, order.website_id, order.account_id, order.order_date, order.total_amount]);
            const orderId = orderResult.lastID;
            // 插入订单商品
            for (const item of order.items) {
                yield db.run(`INSERT INTO order_items (order_id, product_name, quantity, price)
         VALUES (?, ?, ?, ?)`, [orderId, item.product_name, item.quantity, item.price]);
            }
            yield db.run('COMMIT');
            return orderId;
        }
        catch (error) {
            yield db.run('ROLLBACK');
            throw error;
        }
    });
}
// 获取订单列表
function getOrders() {
    return __awaiter(this, arguments, void 0, function* (limit = 100, offset = 0) {
        return yield db.all(`SELECT o.*, w.name as website_name, a.username as account_username
     FROM orders o
     LEFT JOIN websites w ON o.website_id = w.id
     LEFT JOIN accounts a ON o.account_id = a.id
     ORDER BY o.created_at DESC
     LIMIT ? OFFSET ?`, [limit, offset]);
    });
}
// 记录任务日志
function logTask(websiteId, accountId, status, message) {
    return __awaiter(this, void 0, void 0, function* () {
        yield db.run(`INSERT INTO task_logs (website_id, account_id, status, message)
     VALUES (?, ?, ?, ?)`, [websiteId, accountId, status, message]);
    });
}
// 获取任务日志
function getTaskLogs() {
    return __awaiter(this, arguments, void 0, function* (limit = 100, offset = 0) {
        return yield db.all(`SELECT t.*, w.name as website_name, a.username as account_username
     FROM task_logs t
     LEFT JOIN websites w ON t.website_id = w.id
     LEFT JOIN accounts a ON t.account_id = a.id
     ORDER BY t.created_at DESC
     LIMIT ? OFFSET ?`, [limit, offset]);
    });
}
// 网站相关操作
function addWebsite(website) {
    return __awaiter(this, void 0, void 0, function* () {
        const result = yield db.run(`INSERT INTO websites (name, url, login_url)
     VALUES (?, ?, ?)`, [website.name, website.url, website.login_url]);
        return result.lastID;
    });
}
function getWebsites() {
    return __awaiter(this, void 0, void 0, function* () {
        return yield db.all('SELECT * FROM websites');
    });
}
// 账号相关操作
function addAccount(account) {
    return __awaiter(this, void 0, void 0, function* () {
        const result = yield db.run(`INSERT INTO accounts (website_id, username, password)
     VALUES (?, ?, ?)`, [account.website_id, account.username, account.password]);
        return result.lastID;
    });
}
function getAccounts(websiteId) {
    return __awaiter(this, void 0, void 0, function* () {
        if (websiteId) {
            return yield db.all('SELECT * FROM accounts WHERE website_id = ?', [websiteId]);
        }
        return yield db.all('SELECT * FROM accounts');
    });
}

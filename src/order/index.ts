import { getDatabase, getOrders } from '../db';

// 订单状态类型
export type OrderStatus = 'pending' | 'processing' | 'completed' | 'cancelled';

// 订单查询参数
export interface OrderQuery {
  status?: OrderStatus;
  websiteId?: number;
  accountId?: number;
  startDate?: string;
  endDate?: string;
  limit?: number;
  offset?: number;
}

// 获取订单列表
export async function listOrders(query: OrderQuery = {}) {
  const db = getDatabase();
  let sql = `
    SELECT o.*, w.name as website_name, a.username as account_username
    FROM orders o
    LEFT JOIN websites w ON o.website_id = w.id
    LEFT JOIN accounts a ON o.account_id = a.id
    WHERE 1=1
  `;
  const params: any[] = [];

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

  return await db.all(sql, params);
}

// 获取订单详情
export async function getOrderDetail(orderId: number) {
  const db = getDatabase();
  
  // 获取订单基本信息
  const order = await db.get(
    `SELECT o.*, w.name as website_name, a.username as account_username
     FROM orders o
     LEFT JOIN websites w ON o.website_id = w.id
     LEFT JOIN accounts a ON o.account_id = a.id
     WHERE o.id = ?`,
    [orderId]
  );

  if (!order) {
    return null;
  }

  // 获取订单商品
  const items = await db.all(
    'SELECT * FROM order_items WHERE order_id = ?',
    [orderId]
  );

  return {
    ...order,
    items
  };
}

// 更新订单状态
export async function updateOrderStatus(orderId: number, status: OrderStatus) {
  const db = getDatabase();
  await db.run(
    'UPDATE orders SET status = ? WHERE id = ?',
    [status, orderId]
  );
  return true;
}

// 标记订单为已同步
export async function markOrderSynced(orderId: number) {
  const db = getDatabase();
  await db.run(
    'UPDATE orders SET synced = 1 WHERE id = ?',
    [orderId]
  );
  return true;
}

// 删除订单
export async function deleteOrder(orderId: number) {
  const db = getDatabase();
  
  // 开始事务
  await db.run('BEGIN TRANSACTION');
  
  try {
    // 删除订单商品
    await db.run('DELETE FROM order_items WHERE order_id = ?', [orderId]);
    // 删除订单
    await db.run('DELETE FROM orders WHERE id = ?', [orderId]);
    await db.run('COMMIT');
    return true;
  } catch (error) {
    await db.run('ROLLBACK');
    throw error;
  }
}

// 获取订单统计
export async function getOrderStats() {
  const db = getDatabase();
  
  const stats = await db.get(
    `SELECT
      COUNT(*) as total_orders,
      SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed_orders,
      SUM(CASE WHEN synced = 1 THEN 1 ELSE 0 END) as synced_orders,
      SUM(total_amount) as total_amount
     FROM orders`
  );

  return stats;
}

// 清理重复订单（根据订单号和网站ID）
export async function cleanupDuplicateOrders() {
  const db = getDatabase();
  
  // 查找重复订单
  const duplicates = await db.all(
    `SELECT order_number, website_id, MIN(id) as keep_id
     FROM orders
     GROUP BY order_number, website_id
     HAVING COUNT(*) > 1`
  );

  for (const duplicate of duplicates) {
    // 删除除了最小ID之外的所有重复订单
    await db.run(
      'DELETE FROM orders WHERE order_number = ? AND website_id = ? AND id != ?',
      [duplicate.order_number, duplicate.website_id, duplicate.keep_id]
    );
  }

  return duplicates.length;
}
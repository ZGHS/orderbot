import axios from 'axios';
import { getDatabase, getOrders } from '../db';
import { getERPConfig } from '../config';
import { markOrderSynced } from '../order';

// 同步订单到 ERP 系统
export async function syncOrdersToERP() {
  const erpConfig = getERPConfig();
  
  if (!erpConfig.enabled || !erpConfig.url || !erpConfig.api_key) {
    console.log('ERP 同步已禁用或配置不完整');
    return { success: false, message: 'ERP 配置不完整' };
  }

  try {
    const db = getDatabase();
    
    // 获取未同步的订单
    const orders = await db.all(
      `SELECT o.*, w.name as website_name, a.username as account_username
       FROM orders o
       LEFT JOIN websites w ON o.website_id = w.id
       LEFT JOIN accounts a ON o.account_id = a.id
       WHERE o.synced = 0
       LIMIT 100`
    );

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
    const response = await axios.post(erpConfig.url, syncData, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${erpConfig.api_key}`
      },
      timeout: 30000
    });

    if (response.status === 200) {
      // 标记订单为已同步
      for (const order of orders) {
        await markOrderSynced(order.id);
      }

      return { 
        success: true, 
        message: `成功同步 ${orders.length} 个订单到 ERP 系统` 
      };
    } else {
      return { 
        success: false, 
        message: `ERP 同步失败: ${response.status} ${response.statusText}` 
      };
    }
  } catch (error) {
    console.error('ERP 同步失败:', error);
    return { 
      success: false, 
      message: `ERP 同步失败: ${error.message}` 
    };
  }
}

// 手动同步单个订单
export async function syncOrderToERP(orderId: number) {
  const erpConfig = getERPConfig();
  
  if (!erpConfig.enabled || !erpConfig.url || !erpConfig.api_key) {
    return { success: false, message: 'ERP 配置不完整' };
  }

  try {
    const db = getDatabase();
    
    // 获取订单信息
    const order = await db.get(
      `SELECT o.*, w.name as website_name, a.username as account_username
       FROM orders o
       LEFT JOIN websites w ON o.website_id = w.id
       LEFT JOIN accounts a ON o.account_id = a.id
       WHERE o.id = ?`,
      [orderId]
    );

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
    const response = await axios.post(erpConfig.url, [syncData], {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${erpConfig.api_key}`
      },
      timeout: 30000
    });

    if (response.status === 200) {
      // 标记订单为已同步
      await markOrderSynced(orderId);

      return { 
        success: true, 
        message: `成功同步订单 ${order.order_number} 到 ERP 系统` 
      };
    } else {
      return { 
        success: false, 
        message: `ERP 同步失败: ${response.status} ${response.statusText}` 
      };
    }
  } catch (error) {
    console.error('ERP 同步失败:', error);
    return { 
      success: false, 
      message: `ERP 同步失败: ${error.message}` 
    };
  }
}

// 获取同步状态
export async function getSyncStatus() {
  const db = getDatabase();
  
  const stats = await db.get(
    `SELECT
      COUNT(*) as total_orders,
      SUM(CASE WHEN synced = 1 THEN 1 ELSE 0 END) as synced_orders,
      SUM(CASE WHEN synced = 0 THEN 1 ELSE 0 END) as pending_orders
     FROM orders`
  );

  return {
    total_orders: stats.total_orders || 0,
    synced_orders: stats.synced_orders || 0,
    pending_orders: stats.pending_orders || 0,
    erp_enabled: getERPConfig().enabled
  };
}
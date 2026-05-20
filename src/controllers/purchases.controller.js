const pool = require('../config/db');

const getWeekDates = () => {
  const now = new Date();

  const day = now.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;

  const monday = new Date(now);
  monday.setDate(now.getDate() + diffToMonday);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  const formatDate = (date) => date.toISOString().split('T')[0];

  return {
    startDate: formatDate(monday),
    endDate: formatDate(sunday)
  };
};

const getCurrentRates = async (householdId) => {
  const [rates] = await pool.query(
    `SELECT bcv_rate, binance_rate, custom_rate
     FROM exchange_rates
     WHERE household_id = ?
     ORDER BY rate_date DESC, id DESC
     LIMIT 1`,
    [householdId]
  );

  if (rates.length === 0) {
    return {
      bcv_rate: 0,
      binance_rate: 0,
      custom_rate: 0
    };
  }

  return rates[0];
};

const createPurchaseSignature = (items) => {
  return items
    .map((item) => ({
      product_id: Number(item.product_id),
      quantity: Number(item.quantity || 0),
      unit_price_usd: Number(item.unit_price_usd || 0)
    }))
    .sort((a, b) => a.product_id - b.product_id)
    .map((item) => `${item.product_id}|${item.quantity}|${item.unit_price_usd}`)
    .join('::');
};

const getCurrentWeeklyPurchase = async (req, res) => {
  try {
    const householdId = req.user.household_id;

    const [products] = await pool.query(
      `SELECT 
        p.id,
        p.name,
        p.brand,
        p.unit,
        p.current_price_usd,
        p.default_quantity,
        p.is_selected,
        c.name AS category_name
      FROM products p
      INNER JOIN categories c ON c.id = p.category_id
      WHERE p.household_id = ? AND p.is_selected = true
      ORDER BY c.name ASC, p.name ASC`,
      [householdId]
    );

    const rates = await getCurrentRates(householdId);

    const bcvRate = Number(rates.bcv_rate || 0);
    const binanceRate = Number(rates.binance_rate || 0);

    const items = products.map((product) => {
      const quantity = Number(product.default_quantity || 0);
      const price = Number(product.current_price_usd || 0);
      const subtotalUsd = quantity * price;

      return {
        ...product,
        quantity,
        unit_price_usd: price,
        subtotal_usd: subtotalUsd,
        subtotal_bcv_bs: subtotalUsd * bcvRate,
        subtotal_binance_bs: subtotalUsd * binanceRate
      };
    });

    const totalUsd = items.reduce((sum, item) => sum + item.subtotal_usd, 0);

    res.json({
      success: true,
      rates: {
        bcv_rate: bcvRate,
        binance_rate: binanceRate,
        custom_rate: Number(rates.custom_rate || 0)
      },
      total_items: items.length,
      total_usd: totalUsd,
      total_bcv_bs: totalUsd * bcvRate,
      total_binance_bs: totalUsd * binanceRate,
      items
    });

  } catch (error) {
    console.error('Error consultando compra semanal:', error);

    res.status(500).json({
      success: false,
      message: 'Error interno consultando compra semanal.',
      error: error.message
    });
  }
};

const saveWeeklyPurchase = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const householdId = req.user.household_id;
    const userId = req.user.user_id;
    const { notes } = req.body;

    const [products] = await connection.query(
      `SELECT 
        p.id,
        p.name,
        p.brand,
        p.unit,
        p.current_price_usd,
        p.default_quantity,
        c.name AS category_name
      FROM products p
      INNER JOIN categories c ON c.id = p.category_id
      WHERE p.household_id = ? AND p.is_selected = true
      ORDER BY p.name ASC`,
      [householdId]
    );

    if (products.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No hay productos seleccionados para guardar.'
      });
    }

    const rates = await getCurrentRates(householdId);

    const bcvRate = Number(rates.bcv_rate || 0);
    const binanceRate = Number(rates.binance_rate || 0);
    const customRate = Number(rates.custom_rate || 0);

    const items = products.map((product) => {
      const quantity = Number(product.default_quantity || 0);
      const price = Number(product.current_price_usd || 0);
      const subtotalUsd = quantity * price;

      return {
        product_id: product.id,
        product_name: product.name,
        brand: product.brand,
        category_name: product.category_name,
        quantity,
        unit: product.unit,
        unit_price_usd: price,
        subtotal_usd: subtotalUsd,
        subtotal_bcv_bs: subtotalUsd * bcvRate,
        subtotal_binance_bs: subtotalUsd * binanceRate
      };
    });

    const totalUsd = items.reduce((sum, item) => sum + item.subtotal_usd, 0);
    const totalBcvBs = totalUsd * bcvRate;
    const totalBinanceBs = totalUsd * binanceRate;

    const { startDate, endDate } = getWeekDates();

    const currentSignature = createPurchaseSignature(items);

    const [sameWeekPurchases] = await connection.query(
      `SELECT 
        id,
        week_number,
        year,
        start_date,
        end_date,
        total_usd,
        total_items,
        created_at
      FROM weekly_purchases
      WHERE household_id = ?
        AND start_date = ?
        AND end_date = ?
      ORDER BY id DESC`,
      [householdId, startDate, endDate]
    );

    for (const purchase of sameWeekPurchases) {
      const [previousItemsRows] = await connection.query(
        `SELECT
          product_id,
          quantity,
          unit_price_usd
        FROM weekly_purchase_items
        WHERE weekly_purchase_id = ?
        ORDER BY product_id ASC`,
        [purchase.id]
      );

      const previousSignature = createPurchaseSignature(previousItemsRows);

      if (previousSignature === currentSignature) {
        return res.status(409).json({
          success: false,
          duplicate: true,
          message: `Ya existe una lista igual guardada para esta semana. Compra registrada anteriormente con ID #${purchase.id}.`,
          existing_purchase: {
            id: purchase.id,
            week_number: purchase.week_number,
            year: purchase.year,
            start_date: purchase.start_date,
            end_date: purchase.end_date,
            total_usd: purchase.total_usd,
            total_items: purchase.total_items,
            created_at: purchase.created_at
          }
        });
      }
    }

    await connection.beginTransaction();

    const [purchaseResult] = await connection.query(
      `INSERT INTO weekly_purchases (
        household_id,
        user_id,
        week_number,
        year,
        start_date,
        end_date,
        total_usd,
        total_bcv_bs,
        total_binance_bs,
        bcv_rate,
        binance_rate,
        custom_rate,
        total_items,
        notes
      ) VALUES (?, ?, WEEK(CURDATE(), 1), YEAR(CURDATE()), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        householdId,
        userId,
        startDate,
        endDate,
        totalUsd,
        totalBcvBs,
        totalBinanceBs,
        bcvRate,
        binanceRate,
        customRate,
        items.length,
        notes || null
      ]
    );

    const purchaseId = purchaseResult.insertId;

    for (const item of items) {
      await connection.query(
        `INSERT INTO weekly_purchase_items (
          weekly_purchase_id,
          product_id,
          product_name,
          brand,
          category_name,
          quantity,
          unit,
          unit_price_usd,
          subtotal_usd,
          subtotal_bcv_bs,
          subtotal_binance_bs
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          purchaseId,
          item.product_id,
          item.product_name,
          item.brand,
          item.category_name,
          item.quantity,
          item.unit,
          item.unit_price_usd,
          item.subtotal_usd,
          item.subtotal_bcv_bs,
          item.subtotal_binance_bs
        ]
      );
    }

    await connection.commit();

    res.status(201).json({
      success: true,
      message: 'Compra semanal guardada correctamente.',
      purchase_id: purchaseId,
      total_usd: totalUsd,
      total_bcv_bs: totalBcvBs,
      total_binance_bs: totalBinanceBs,
      total_items: items.length
    });

  } catch (error) {
    await connection.rollback();

    console.error('Error guardando compra semanal:', error);

    res.status(500).json({
      success: false,
      message: 'Error interno guardando compra semanal.',
      error: error.message
    });

  } finally {
    connection.release();
  }
};

const getPurchasesHistory = async (req, res) => {
  try {
    const householdId = req.user.household_id;

    const [purchases] = await pool.query(
      `SELECT 
        id,
        week_number,
        year,
        start_date,
        end_date,
        total_usd,
        total_bcv_bs,
        total_binance_bs,
        bcv_rate,
        binance_rate,
        total_items,
        notes,
        created_at
      FROM weekly_purchases
      WHERE household_id = ?
      ORDER BY created_at DESC`,
      [householdId]
    );

    res.json({
      success: true,
      purchases
    });

  } catch (error) {
    console.error('Error consultando historial:', error);

    res.status(500).json({
      success: false,
      message: 'Error interno consultando historial.',
      error: error.message
    });
  }
};

const getPurchaseDetail = async (req, res) => {
  try {
    const householdId = req.user.household_id;
    const { id } = req.params;

    const [purchaseRows] = await pool.query(
      `SELECT *
       FROM weekly_purchases
       WHERE id = ? AND household_id = ?
       LIMIT 1`,
      [id, householdId]
    );

    if (purchaseRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Compra semanal no encontrada.'
      });
    }

    const [items] = await pool.query(
      `SELECT *
       FROM weekly_purchase_items
       WHERE weekly_purchase_id = ?
       ORDER BY category_name ASC, product_name ASC`,
      [id]
    );

    res.json({
      success: true,
      purchase: purchaseRows[0],
      items
    });

  } catch (error) {
    console.error('Error consultando detalle:', error);

    res.status(500).json({
      success: false,
      message: 'Error interno consultando detalle.',
      error: error.message
    });
  }
};

module.exports = {
  getCurrentWeeklyPurchase,
  saveWeeklyPurchase,
  getPurchasesHistory,
  getPurchaseDetail
};
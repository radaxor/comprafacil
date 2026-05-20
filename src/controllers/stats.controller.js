const pool = require('../config/db');

const getDashboardStats = async (req, res) => {
  try {
    const householdId = req.user.household_id;

    const [[general]] = await pool.query(
      `
      SELECT
        COUNT(*) AS total_purchases,
        COALESCE(SUM(total_usd), 0) AS total_usd,
        COALESCE(AVG(total_usd), 0) AS average_usd,
        COALESCE(MAX(total_usd), 0) AS max_purchase_usd,
        COALESCE(SUM(total_items), 0) AS total_items
      FROM weekly_purchases
      WHERE household_id = ?
      `,
      [householdId]
    );

    const [[productsCount]] = await pool.query(
      `
      SELECT 
        COUNT(*) AS total_products,
        SUM(CASE WHEN is_selected = 1 THEN 1 ELSE 0 END) AS selected_products,
        SUM(CASE WHEN is_frequent = 1 THEN 1 ELSE 0 END) AS frequent_products
      FROM products
      WHERE household_id = ?
      `,
      [householdId]
    );

    const [lastPurchases] = await pool.query(
      `
      SELECT
        id,
        week_number,
        year,
        start_date,
        end_date,
        total_usd,
        total_bcv_bs,
        total_items,
        created_at
      FROM weekly_purchases
      WHERE household_id = ?
      ORDER BY created_at DESC
      LIMIT 5
      `,
      [householdId]
    );

    const [weeklyEvolution] = await pool.query(
      `
      SELECT
        id,
        week_number,
        year,
        start_date,
        end_date,
        total_usd,
        total_bcv_bs,
        total_items,
        created_at
      FROM weekly_purchases
      WHERE household_id = ?
      ORDER BY created_at ASC
      LIMIT 12
      `,
      [householdId]
    );

    const [topCategories] = await pool.query(
      `
      SELECT
        category_name,
        COUNT(*) AS times_bought,
        COALESCE(SUM(quantity), 0) AS total_quantity,
        COALESCE(SUM(subtotal_usd), 0) AS total_usd
      FROM weekly_purchase_items wpi
      INNER JOIN weekly_purchases wp ON wp.id = wpi.weekly_purchase_id
      WHERE wp.household_id = ?
      GROUP BY category_name
      ORDER BY total_usd DESC
      LIMIT 10
      `,
      [householdId]
    );

    const [topProducts] = await pool.query(
      `
      SELECT
        product_name,
        brand,
        category_name,
        COUNT(*) AS times_bought,
        COALESCE(SUM(quantity), 0) AS total_quantity,
        COALESCE(SUM(subtotal_usd), 0) AS total_usd
      FROM weekly_purchase_items wpi
      INNER JOIN weekly_purchases wp ON wp.id = wpi.weekly_purchase_id
      WHERE wp.household_id = ?
      GROUP BY product_name, brand, category_name
      ORDER BY total_usd DESC
      LIMIT 10
      `,
      [householdId]
    );

    const [mostExpensiveProducts] = await pool.query(
      `
      SELECT
        name,
        brand,
        unit,
        current_price_usd,
        default_quantity,
        current_price_usd * default_quantity AS estimated_subtotal
      FROM products
      WHERE household_id = ?
      ORDER BY current_price_usd DESC
      LIMIT 10
      `,
      [householdId]
    );

    res.json({
      success: true,
      general: {
        total_purchases: Number(general.total_purchases || 0),
        total_usd: Number(general.total_usd || 0),
        average_usd: Number(general.average_usd || 0),
        max_purchase_usd: Number(general.max_purchase_usd || 0),
        total_items: Number(general.total_items || 0),
        total_products: Number(productsCount.total_products || 0),
        selected_products: Number(productsCount.selected_products || 0),
        frequent_products: Number(productsCount.frequent_products || 0)
      },
      last_purchases: lastPurchases,
      weekly_evolution: weeklyEvolution,
      top_categories: topCategories,
      top_products: topProducts,
      most_expensive_products: mostExpensiveProducts
    });

  } catch (error) {
    console.error('Error generando estadísticas:', error);

    res.status(500).json({
      success: false,
      message: 'Error interno generando estadísticas.',
      error: error.message
    });
  }
};

module.exports = {
  getDashboardStats
};
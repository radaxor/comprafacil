const axios = require('axios');
const cheerio = require('cheerio');
const https = require('https');
const pool = require('../config/db');

const BCV_URL = 'https://www.bcv.org.ve/';
const BCV_FALLBACK_URL = 'https://www.bcv.org.ve/seccionportal/tipo-de-cambio-oficial-del-bcv';

const normalizeRate = (value) => {
  if (!value) return 0;

  const cleaned = String(value)
    .trim()
    .replace(/\./g, '')
    .replace(',', '.')
    .replace(/[^\d.]/g, '');

  return Number(cleaned || 0);
};

const extractBcvUsdRate = (html) => {
  const $ = cheerio.load(html);

  const rateText = $('#dolar strong').first().text().trim();

  if (!rateText) {
    throw new Error('No se encontró el selector #dolar strong en la página del BCV.');
  }

  const rate = normalizeRate(rateText);

  if (!rate || Number.isNaN(rate)) {
    throw new Error(`No se pudo convertir la tasa BCV: ${rateText}`);
  }

  return rate;
};

const fetchHtml = async (url) => {
  const response = await axios.get(url, {
    timeout: 15000,
    httpsAgent: new https.Agent({
      rejectUnauthorized: false
    }),
    headers: {
      'User-Agent': 'Mozilla/5.0 CompraFacil/1.0',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'es-VE,es;q=0.9,en;q=0.8'
    }
  });

  return response.data;
};

const fetchBcvRateFromWebsite = async () => {
  try {
    const html = await fetchHtml(BCV_URL);
    const rate = extractBcvUsdRate(html);

    return {
      rate,
      source: BCV_URL
    };

  } catch (mainError) {
    console.warn('Falló lectura desde página principal BCV:', mainError.message);

    const fallbackHtml = await fetchHtml(BCV_FALLBACK_URL);
    const fallbackRate = extractBcvUsdRate(fallbackHtml);

    return {
      rate: fallbackRate,
      source: BCV_FALLBACK_URL
    };
  }
};

const getCurrentRate = async (req, res) => {
  try {
    const householdId = req.user.household_id;

    const [rows] = await pool.query(
      `SELECT 
        id,
        rate_date,
        bcv_rate,
        custom_rate,
        source,
        created_at
       FROM exchange_rates
       WHERE household_id = ?
       ORDER BY rate_date DESC, id DESC
       LIMIT 1`,
      [householdId]
    );

    if (rows.length === 0) {
      return res.json({
        success: true,
        rate: {
          bcv_rate: 0,
          custom_rate: 0,
          source: 'sin tasa registrada'
        }
      });
    }

    res.json({
      success: true,
      rate: rows[0]
    });

  } catch (error) {
    console.error('Error consultando tasa actual:', error);

    res.status(500).json({
      success: false,
      message: 'Error consultando tasa actual.',
      error: error.message
    });
  }
};

const updateManualRate = async (req, res) => {
  try {
    const householdId = req.user.household_id;
    const { bcv_rate } = req.body;

    const rate = Number(bcv_rate || 0);

    if (!rate || rate <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Debe indicar una tasa BCV válida.'
      });
    }

    const [result] = await pool.query(
      `INSERT INTO exchange_rates (
        household_id,
        rate_date,
        bcv_rate,
        binance_rate,
        custom_rate,
        source
      ) VALUES (?, CURDATE(), ?, 0, ?, ?)`,
      [householdId, rate, rate, 'manual']
    );

    res.status(201).json({
      success: true,
      message: 'Tasa BCV actualizada manualmente.',
      rate_id: result.insertId,
      bcv_rate: rate
    });

  } catch (error) {
    console.error('Error actualizando tasa manual:', error);

    res.status(500).json({
      success: false,
      message: 'Error actualizando tasa manual.',
      error: error.message
    });
  }
};

const syncBcvRate = async (req, res) => {
  try {
    const householdId = req.user.household_id;

    const bcvData = await fetchBcvRateFromWebsite();

    const [result] = await pool.query(
      `INSERT INTO exchange_rates (
        household_id,
        rate_date,
        bcv_rate,
        binance_rate,
        custom_rate,
        source
      ) VALUES (?, CURDATE(), ?, 0, ?, ?)`,
      [
        householdId,
        bcvData.rate,
        bcvData.rate,
        bcvData.source
      ]
    );

    res.status(201).json({
      success: true,
      message: 'Tasa BCV sincronizada correctamente.',
      rate_id: result.insertId,
      bcv_rate: bcvData.rate,
      source: bcvData.source
    });

  } catch (error) {
    console.error('Error sincronizando tasa BCV:', error);

    res.status(500).json({
      success: false,
      message: 'No se pudo sincronizar la tasa desde el BCV. Puede cargarla manualmente.',
      error: error.message
    });
  }
};

const getRatesHistory = async (req, res) => {
  try {
    const householdId = req.user.household_id;

    const [rows] = await pool.query(
      `SELECT 
        id,
        rate_date,
        bcv_rate,
        custom_rate,
        source,
        created_at
       FROM exchange_rates
       WHERE household_id = ?
       ORDER BY rate_date DESC, id DESC
       LIMIT 30`,
      [householdId]
    );

    res.json({
      success: true,
      rates: rows
    });

  } catch (error) {
    console.error('Error consultando historial de tasas:', error);

    res.status(500).json({
      success: false,
      message: 'Error consultando historial de tasas.',
      error: error.message
    });
  }
};

module.exports = {
  getCurrentRate,
  updateManualRate,
  syncBcvRate,
  getRatesHistory
};
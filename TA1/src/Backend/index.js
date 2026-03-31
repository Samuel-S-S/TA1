require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const nodemailer = require('nodemailer');

const app = express();
const port = process.env.PORT || 5001;

// Setup Database
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

// Setup Nodemailer
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

app.use(cors({ origin: '*', methods: ['GET', 'POST'] }));
app.use(express.json());

// --- ROUTES ---

// 1. Input Survey
app.post('/api/mood', async (req, res) => {
  const { mood, reason } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO mood_entries (mood, reason) VALUES ($1, $2) RETURNING *',
      [mood, reason]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// 2. Dashboard dengan FILTER YANG DIPERBAIKI
app.get('/api/dashboard', async (req, res) => {
  const { startDate, endDate } = req.query;

  // --- DEBUGGING LOG (Cek Terminal Backend Anda saat filter diubah) ---
  console.log("========================================");
  console.log("📡 MENERIMA REQUEST DASHBOARD");
  console.log("📅 Filter dari Frontend:", startDate, "s/d", endDate);

  try {
    let query = 'SELECT * FROM mood_entries';
    let queryParams = [];

    // LOGIKA FILTER BARU (LEBIH KUAT)
    if (startDate && endDate) {
      // Kita paksa PostgreSQL menganggap kolom created_at hanya sebagai TANGGAL (::date)
      // agar jam/menit/detik diabaikan.
      query += " WHERE created_at::date >= $1::date AND created_at::date <= $2::date";
      queryParams.push(startDate, endDate);
      
      console.log("✅ MODE: FILTER AKTIF (Query Modified)");
    } else {
      console.log("⚠️ MODE: SEMUA DATA (Tanpa Filter)");
    }
    
    query += ' ORDER BY created_at DESC';

    const allData = await pool.query(query, queryParams);
    const rows = allData.rows;
    const total = rows.length;
    
    console.log(`📊 HASIL: Ditemukan ${total} data.`);
    console.log("========================================");

    // --- LOGIKA ANALISIS (Sama) ---
    let alertStatus = "AMAN";
    let recommendation = "Data belum cukup.";
    let negativePercentage = 0;

    if (total > 0) {
        const negativeMoods = rows.filter(r => ['Stres', 'Lelah', 'Sedih'].includes(r.mood));
        negativePercentage = Math.round((negativeMoods.length / total) * 100);

        const reasonCounts = {};
        negativeMoods.forEach(r => reasonCounts[r.reason] = (reasonCounts[r.reason] || 0) + 1);
        const topNegativeReason = Object.keys(reasonCounts).sort((a, b) => reasonCounts[b] - reasonCounts[a])[0] || "-";

        if (negativePercentage >= 50) {
            alertStatus = "WASPADA";
            recommendation = `Isu utama: "${topNegativeReason}". Segera evaluasi.`;
        } else {
            recommendation = "Kondisi mood stabil.";
        }
    }

    res.json({
      total_responden: total,
      data: rows,
      analysis: {
          status: alertStatus,
          negative_percentage: negativePercentage,
          recommendation: recommendation
      }
    });

  } catch (err) {
    console.error("❌ ERROR DATABASE:", err.message);
    res.status(500).send('Server Error');
  }
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Server berjalan di http://0.0.0.0:${port}`);
});
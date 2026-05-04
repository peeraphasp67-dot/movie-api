const mysql = require('mysql2');

// 🔥 ใช้ createPool
const db = mysql.createPool({
  host: 'localhost',
  port: 3307, // CAMPP ใช้ 3307
  user: 'root',
  password: '',
  database: 'movie_management_api' // 👈 แก้เป็น DB ของคุณ
});

// 🔍 ทดสอบการเชื่อมต่อ
db.getConnection((err, conn) => {
  if (err) {
    console.error('❌ MySQL connection error:', err);
  } else {
    console.log('✅ MySQL Connected (Movie API)');
    conn.release();
  }
});

module.exports = db;
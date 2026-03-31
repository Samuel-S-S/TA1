import React, { useState } from 'react';
import axios from 'axios';
import { Smile, Meh, Frown, BatteryWarning, Zap, CheckCircle } from 'lucide-react'; 
import './SurveyPage.css'; 

const SurveyPage = () => {
  const [mood, setMood] = useState('');
  const [reason, setReason] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const API_URL = 'http://127.0.0.1:5001/api/mood';
  const moods = [
    { label: 'Senang', icon: <Smile size={36} color={mood === 'Senang' ? '#FBBF24' : '#CBD5E0'} strokeWidth={1.5} /> },
    { label: 'Biasa Aja', icon: <Meh size={36} color={mood === 'Biasa Aja' ? '#FBBF24' : '#CBD5E0'} strokeWidth={1.5} /> },
    { label: 'Sedih', icon: <Frown size={36} color={mood === 'Sedih' ? '#60A5FA' : '#CBD5E0'} strokeWidth={1.5} /> },
    { label: 'Lelah', icon: <BatteryWarning size={36} color={mood === 'Lelah' ? '#F97316' : '#CBD5E0'} strokeWidth={1.5} /> },
    { label: 'Stres', icon: <Zap size={36} color={mood === 'Stres' ? '#EF4444' : '#CBD5E0'} strokeWidth={1.5} /> },
  ];

  const reasons = [
    'Tugas Menumpuk', 'Kuliah Berat', 'Masalah Keuangan',
    'Sakit / Kurang Fit', 'Masalah Pribadi', 'Lingkungan Kerja', 'Lainnya'
  ];

  const handleSubmit = async () => {
    if (!mood || !reason) return alert("Mohon pilih mood dan alasan");
    
    try {
      await axios.post(API_URL, { mood, reason });
      
      setSubmitted(true);
    } catch (error) {
      console.error("Gagal mengirim data:", error);
      
      alert("Gagal terhubung ke server. Pastikan HP dan Laptop di WiFi yang sama!");
      
    }
  };

  if (submitted) {
    return (
      <div className="survey-wrapper">
        <div className="success-card">
          <div className="icon-wrapper">
            <CheckCircle size={64} color="#10B981" strokeWidth={1.5} />
          </div>
          <h1>Terima Kasih!</h1>
          <p>Masukan Anda telah kami terima.</p>
          <p className="sub-text">Semoga harimu menjadi lebih baik.</p>
          
          <button onClick={() => window.location.reload()} className="back-btn">
            Isi Survei Baru
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="survey-wrapper">
       <div className="survey-header">
        <h1>Apa Kabar Hari Ini?</h1>
        <p>Ceritakan mood dan produktifitasmu secara anonim.</p>
      </div>

      <div className="survey-card">
        <label className="section-title">Bagaimana perasaanmu saat ini?</label>
        <div className="mood-container">
          {moods.map((m) => (
            <button
              key={m.label}
              onClick={() => setMood(m.label)}
              className={`mood-btn ${mood === m.label ? 'active' : ''}`}
            >
              {m.icon}
              <span className="mood-label">{m.label}</span>
            </button>
          ))}
        </div>

        <label className="section-title">Apa yang paling mempengaruhimu?</label>
        <div className="reasons-container">
          {reasons.map((r) => (
            <button
              key={r}
              onClick={() => setReason(r)}
              className={`reason-tag ${reason === r ? 'selected' : ''}`}
            >
              {r}
            </button>
          ))}
        </div>

        <button onClick={handleSubmit} className="submit-btn">
          Kirim Masukan
        </button>
      </div>
    </div>
  );
};

export default SurveyPage;
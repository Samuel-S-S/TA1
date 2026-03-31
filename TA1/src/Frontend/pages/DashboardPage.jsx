import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import QRCode from "react-qr-code";
import { Calendar } from 'lucide-react';
import './DashboardPage.css';

const DashboardPage = () => {
  const getTodayDate = () => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };
  const MOOD_COLORS = {
    'Senang': '#FBBF24',    
    'Biasa Aja': '#9CA3AF', 
    'Sedih': '#60A5FA',     
    'Lelah': '#F97316',     
    'Stres': '#EF4444'      
  };
  const DEFAULT_COLOR = '#8884d8'; 

  const [dateRange, setDateRange] = useState({
    start: getTodayDate(),
    end: getTodayDate()
  });

  const [stats, setStats] = useState({ 
      total_responden: 0, 
      data: [] 
  });

  const surveyUrl = "http://127.0.0.1:5173"; 

  useEffect(() => {
    console.log("React Request Filter:", dateRange);
    const fetchUrl = `http://localhost:5001/api/dashboard?startDate=${dateRange.start}&endDate=${dateRange.end}`;
    
    axios.get(fetchUrl)
      .then(res => {
        setStats(res.data);
      })
      .catch(err => console.error("Gagal ambil data:", err));
  }, [dateRange]); 

  const handleDateChange = (e) => {
    const { name, value } = e.target;
    setDateRange(prev => ({ ...prev, [name]: value }));
  };

  // --- Helpers Chart ---
  const processMoodData = () => {
    const counts = {};
    if(stats.data) {
        stats.data.forEach(d => counts[d.mood] = (counts[d.mood] || 0) + 1);
    }
    return Object.keys(counts).map(key => ({ name: key, value: counts[key] }));
  };

  const processReasonData = () => {
    const counts = {};
    if(stats.data) {
        stats.data.forEach(d => counts[d.reason] = (counts[d.reason] || 0) + 1);
    }
    return Object.keys(counts).map(key => ({ name: key, count: counts[key] }));
  };

  const moodChartData = processMoodData();
  const reasonChartData = processReasonData();
  
  const dominantMood = moodChartData.length > 0 
    ? moodChartData.sort((a,b) => b.value - a.value)[0]?.name 
    : "-";
    
  const topIssue = reasonChartData.length > 0 
    ? reasonChartData.sort((a,b) => b.count - a.count)[0]?.name 
    : "-";

  const COLORS = ['#8884d8', '#ffc658', '#00C49F', '#FF8042', '#FFBB28'];

  return (
    <div className="dashboard-wrapper">
      <div className="dashboard-container">
        
        {}
        <div className="dashboard-header">
            <div className="header-title">
                <h1>Dashboard Pemantauan</h1>
                <p>Analisis Mood & Produktifitas Mahasiswa/Pegawai</p>
            </div>
            
            <div className="qr-preview">
                <div className="qr-box" style={{ background: 'white', padding: '0', width: 'auto', height: 'auto' }}>
                    <QRCode 
                        value={surveyUrl} 
                        size={45} 
                        style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                        viewBox={`0 0 256 256`}
                    />
                </div> 
                <div className="qr-text">
                    <p style={{fontWeight: 'bold'}}>Scan Survey</p>
                </div>
            </div>
        </div>

        {}
        <div className="filter-card">
            <div className="filter-label">
                <Calendar size={20} className="text-gray-500" />
                <span>Pilih Rentang Waktu Analisis:</span>
            </div>
            <div className="filter-inputs">
                <div className="date-input-group">
                    <label>Dari:</label>
                    <input 
                        type="date" 
                        name="start"
                        value={dateRange.start} 
                        onChange={handleDateChange}
                        className="date-input"
                    />
                </div>
                <div className="date-input-group">
                    <label>Sampai:</label>
                    <input 
                        type="date" 
                        name="end"
                        value={dateRange.end} 
                        onChange={handleDateChange}
                        className="date-input"
                    />
                </div>
            </div>
        </div>
        {}

        {}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Total Responden</div>
            <h2 className="stat-value">{stats.total_responden}</h2>
            <div className="stat-desc">Periode terpilih</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Mood Dominan</div>
            <h2 className="stat-value">{dominantMood}</h2>
            <div className="stat-desc">Mayoritas perasaan</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Isu Utama</div>
            <h2 className="stat-value">{topIssue}</h2>
            <div className="stat-desc">Kendala terbesar</div>
          </div>
        </div>

        {}
        <div className="charts-grid">
             <div className="chart-card">
              <div className="chart-title">Distribusi Mood</div>
              
              {}
              <div className="chart-area" style={{height: '220px'}}>
                  <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                          <Pie 
                            data={moodChartData} 
                            cx="50%" 
                            cy="50%" 
                            outerRadius={80} 
                            dataKey="value"
                          >
                              {moodChartData.map((entry, index) => (
                                  <Cell 
                                    key={`cell-${index}`} 
                                    fill={MOOD_COLORS[entry.name] || DEFAULT_COLOR} 
                                  />
                              ))}
                          </Pie>
                          <Tooltip />
                      </PieChart>
                  </ResponsiveContainer>
              </div>

              <div className="custom-legend">
                {moodChartData.map((entry) => (
                  <div key={entry.name} className="legend-item">
                    <span 
                      className="legend-dot" 
                      style={{ backgroundColor: MOOD_COLORS[entry.name] || DEFAULT_COLOR }}
                    ></span>
                    <span className="legend-text">
                      {entry.name} ({entry.value})
                    </span>
                  </div>
                ))}
              </div>
          </div>

            <div className="chart-card">
                <div className="chart-title">Faktor Penyebab</div>
                <div className="chart-area">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart layout="vertical" data={reasonChartData} margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                            <XAxis type="number" />
                            <YAxis type="category" dataKey="name" width={100} style={{fontSize: '12px'}} />
                            <Tooltip />
                            <Bar dataKey="count" fill="#3b82f6" barSize={20} radius={[0, 4, 4, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>

        {}
        <div className="table-card">
            <div className="chart-title" style={{marginBottom: '15px'}}>
                Riwayat Aktivitas Lengkap ({stats.total_responden} Data)
            </div>
            
            {}
            <div className="table-scroll-container">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th width="50">No</th>
                            <th>Waktu</th>
                            <th>Mood</th>
                            <th>Alasan</th>
                        </tr>
                    </thead>
                    <tbody>
                        {}
                        {stats.data && stats.data.map((row, index) => (
                            <tr key={row.id}>
                                <td>{index + 1}</td>
                                <td>{new Date(row.created_at).toLocaleString()}</td>
                                <td style={{fontWeight: 'bold'}}>{row.mood}</td>
                                <td>{row.reason}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>

      </div>
    </div>
  );
};

export default DashboardPage;
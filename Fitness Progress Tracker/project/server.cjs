const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const { format, subDays, startOfWeek, endOfWeek } = require('date-fns');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Database setup
const db = new sqlite3.Database(':memory:');

// Initialize database schema
const initDatabase = () => {
  db.serialize(() => {
    // Users table
    db.run(`CREATE TABLE users (
      user_id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      age INTEGER,
      height REAL,
      weight REAL,
      registration_date DATE DEFAULT CURRENT_DATE
    )`);

    // Daily metrics table
    db.run(`CREATE TABLE daily_metrics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date DATE NOT NULL,
      user_id INTEGER,
      steps INTEGER DEFAULT 0,
      calories_burned INTEGER DEFAULT 0,
      active_minutes INTEGER DEFAULT 0,
      distance_km REAL DEFAULT 0,
      FOREIGN KEY (user_id) REFERENCES users (user_id)
    )`);

    // Goals table
    db.run(`CREATE TABLE goals (
      goal_id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      goal_type TEXT NOT NULL,
      target_value INTEGER NOT NULL,
      start_date DATE DEFAULT CURRENT_DATE,
      end_date DATE,
      FOREIGN KEY (user_id) REFERENCES users (user_id)
    )`);

    // Insert sample users
    const users = [
      ['John Smith', 28, 175, 70],
      ['Sarah Johnson', 32, 162, 58],
      ['Mike Davis', 25, 180, 75]
    ];

    users.forEach(user => {
      db.run(`INSERT INTO users (name, age, height, weight) VALUES (?, ?, ?, ?)`, user);
    });

    // Insert sample goals for each user
    const goals = [
      [1, 'daily_steps', 10000],
      [1, 'daily_calories', 400],
      [1, 'daily_active_minutes', 30],
      [2, 'daily_steps', 8000],
      [2, 'daily_calories', 350],
      [2, 'daily_active_minutes', 25],
      [3, 'daily_steps', 12000],
      [3, 'daily_calories', 500],
      [3, 'daily_active_minutes', 45]
    ];

    goals.forEach(goal => {
      db.run(`INSERT INTO goals (user_id, goal_type, target_value) VALUES (?, ?, ?)`, goal);
    });

    // Generate sample fitness data for 90 days
    const generateSampleData = () => {
      const today = new Date();
      for (let userId = 1; userId <= 3; userId++) {
        for (let i = 89; i >= 0; i--) {
          const date = format(subDays(today, i), 'yyyy-MM-dd');
          const baseSteps = userId === 1 ? 9000 : userId === 2 ? 7500 : 11000;
          const steps = Math.floor(baseSteps + (Math.random() - 0.5) * 4000);
          const calories = Math.floor(steps * 0.04 + Math.random() * 200);
          const activeMinutes = Math.floor(steps / 150 + Math.random() * 30);
          const distance = parseFloat((steps * 0.0008).toFixed(2));

          db.run(`INSERT INTO daily_metrics (date, user_id, steps, calories_burned, active_minutes, distance_km) 
                  VALUES (?, ?, ?, ?, ?, ?)`, 
                  [date, userId, steps, calories, activeMinutes, distance]);
        }
      }
    };

    generateSampleData();
  });
};

initDatabase();

// Helper functions
const getDateRange = (range, customStart = null, customEnd = null) => {
  const today = new Date();
  switch (range) {
    case '7':
      return {
        start: format(subDays(today, 6), 'yyyy-MM-dd'),
        end: format(today, 'yyyy-MM-dd')
      };
    case '30':
      return {
        start: format(subDays(today, 29), 'yyyy-MM-dd'),
        end: format(today, 'yyyy-MM-dd')
      };
    case '90':
      return {
        start: format(subDays(today, 89), 'yyyy-MM-dd'),
        end: format(today, 'yyyy-MM-dd')
      };
    case 'custom':
      return {
        start: customStart || format(subDays(today, 29), 'yyyy-MM-dd'),
        end: customEnd || format(today, 'yyyy-MM-dd')
      };
    default:
      return {
        start: format(subDays(today, 29), 'yyyy-MM-dd'),
        end: format(today, 'yyyy-MM-dd')
      };
  }
};

const calculateKPIs = (data, goals) => {
  if (!data.length) return null;

  const totalSteps = data.reduce((sum, day) => sum + day.steps, 0);
  const totalCalories = data.reduce((sum, day) => sum + day.calories_burned, 0);
  const totalActiveMinutes = data.reduce((sum, day) => sum + day.active_minutes, 0);
  
  const avgSteps = Math.round(totalSteps / data.length);
  const avgCalories = Math.round(totalCalories / data.length);
  const avgActiveMinutes = Math.round(totalActiveMinutes / data.length);

  // Calculate goal achievements
  const stepsGoal = goals.find(g => g.goal_type === 'daily_steps')?.target_value || 10000;
  const caloriesGoal = goals.find(g => g.goal_type === 'daily_calories')?.target_value || 400;
  const activeGoal = goals.find(g => g.goal_type === 'daily_active_minutes')?.target_value || 30;

  const stepsAchieved = data.filter(d => d.steps >= stepsGoal).length;
  const caloriesAchieved = data.filter(d => d.calories_burned >= caloriesGoal).length;
  const activeAchieved = data.filter(d => d.active_minutes >= activeGoal).length;

  // Calculate streaks (consecutive days meeting goals)
  const sortedData = [...data].sort((a, b) => new Date(b.date) - new Date(a.date));
  let stepsStreak = 0;
  let caloriesStreak = 0;
  let activeStreak = 0;

  for (const day of sortedData) {
    if (day.steps >= stepsGoal) stepsStreak++;
    else break;
  }

  for (const day of sortedData) {
    if (day.calories_burned >= caloriesGoal) caloriesStreak++;
    else break;
  }

  for (const day of sortedData) {
    if (day.active_minutes >= activeGoal) activeStreak++;
    else break;
  }

  return {
    totalSteps,
    totalCalories,
    totalActiveMinutes,
    avgSteps,
    avgCalories,
    avgActiveMinutes,
    stepsAchievementPercentage: Math.round((stepsAchieved / data.length) * 100),
    caloriesAchievementPercentage: Math.round((caloriesAchieved / data.length) * 100),
    activeAchievementPercentage: Math.round((activeAchieved / data.length) * 100),
    stepsStreak,
    caloriesStreak,
    activeStreak,
    personalBests: {
      maxSteps: Math.max(...data.map(d => d.steps)),
      maxCalories: Math.max(...data.map(d => d.calories_burned)),
      maxActiveMinutes: Math.max(...data.map(d => d.active_minutes))
    }
  };
};

// Routes
app.get('/', (req, res) => {
  const userId = req.query.user_id || 1;
  const dateRange = req.query.range || '30';
  const { start, end } = getDateRange(dateRange, req.query.start, req.query.end);

  // Get users for dropdown
  db.all(`SELECT * FROM users ORDER BY name`, (err, users) => {
    if (err) {
      console.error(err);
      return res.status(500).send('Database error');
    }

    // Get user goals
    db.all(`SELECT * FROM goals WHERE user_id = ?`, [userId], (err, goals) => {
      if (err) {
        console.error(err);
        return res.status(500).send('Database error');
      }

      // Get fitness data
      db.all(`SELECT * FROM daily_metrics 
              WHERE user_id = ? AND date BETWEEN ? AND ? 
              ORDER BY date`, 
              [userId, start, end], (err, data) => {
        if (err) {
          console.error(err);
          return res.status(500).send('Database error');
        }

        const kpis = calculateKPIs(data, goals);
        const currentUser = users.find(u => u.user_id == userId);

        res.render('dashboard', {
          users,
          currentUser,
          data,
          goals,
          kpis,
          dateRange,
          startDate: start,
          endDate: end
        });
      });
    });
  });
});

app.get('/api/chart-data/:type', (req, res) => {
  const userId = req.query.user_id || 1;
  const dateRange = req.query.range || '30';
  const chartType = req.params.type;
  const { start, end } = getDateRange(dateRange);

  db.all(`SELECT * FROM daily_metrics 
          WHERE user_id = ? AND date BETWEEN ? AND ? 
          ORDER BY date`, 
          [userId, start, end], (err, data) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    let chartData;
    switch (chartType) {
      case 'steps-trend':
        chartData = {
          labels: data.map(d => format(new Date(d.date), 'MMM dd')),
          datasets: [{
            label: 'Daily Steps',
            data: data.map(d => d.steps),
            borderColor: '#2E86AB',
            backgroundColor: 'rgba(46, 134, 171, 0.1)',
            fill: true
          }]
        };
        break;
      case 'calories-trend':
        chartData = {
          labels: data.map(d => format(new Date(d.date), 'MMM dd')),
          datasets: [{
            label: 'Calories Burned',
            data: data.map(d => d.calories_burned),
            borderColor: '#A23B72',
            backgroundColor: 'rgba(162, 59, 114, 0.1)',
            fill: true
          }]
        };
        break;
      case 'activity-distribution':
        const totalSteps = data.reduce((sum, d) => sum + d.steps, 0);
        const totalCalories = data.reduce((sum, d) => sum + d.calories_burned, 0);
        const totalActive = data.reduce((sum, d) => sum + d.active_minutes, 0);
        
        chartData = {
          labels: ['Steps Contribution', 'Calories Burned', 'Active Minutes'],
          datasets: [{
            data: [totalSteps / 100, totalCalories, totalActive * 10],
            backgroundColor: ['#2E86AB', '#A23B72', '#F18F01']
          }]
        };
        break;
    }

    res.json(chartData);
  });
});

app.post('/add-data', (req, res) => {
  const { user_id, date, steps, calories, active_minutes } = req.body;
  const distance = parseFloat((steps * 0.0008).toFixed(2));

  db.run(`INSERT OR REPLACE INTO daily_metrics 
          (user_id, date, steps, calories_burned, active_minutes, distance_km) 
          VALUES (?, ?, ?, ?, ?, ?)`,
          [user_id, date, steps, calories, active_minutes, distance], (err) => {
    if (err) {
      console.error(err);
      return res.status(500).send('Database error');
    }
    res.redirect(`/?user_id=${user_id}`);
  });
});

app.get('/export/:format', (req, res) => {
  const userId = req.query.user_id || 1;
  const dateRange = req.query.range || '30';
  const format = req.params.format;
  const { start, end } = getDateRange(dateRange);

  db.all(`SELECT dm.*, u.name as user_name 
          FROM daily_metrics dm 
          JOIN users u ON dm.user_id = u.user_id
          WHERE dm.user_id = ? AND dm.date BETWEEN ? AND ? 
          ORDER BY dm.date`, 
          [userId, start, end], (err, data) => {
    if (err) {
      return res.status(500).send('Database error');
    }

    if (format === 'csv') {
      const csvHeader = 'Date,User,Steps,Calories,Active Minutes,Distance (km)\n';
      const csvData = data.map(row => 
        `${row.date},${row.user_name},${row.steps},${row.calories_burned},${row.active_minutes},${row.distance_km}`
      ).join('\n');
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=fitness-report-${start}-to-${end}.csv`);
      res.send(csvHeader + csvData);
    } else {
      res.json(data);
    }
  });
});

app.listen(PORT, () => {
  console.log(`Fitness Tracker Server running on http://localhost:${PORT}`);
});
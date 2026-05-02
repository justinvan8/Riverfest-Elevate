const express = require('express');
const cors = require('cors');
const { Swarm } = require('./model');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.post('/api/simulate', (req, res) => {
  const { drinkPrice = 1, securityStaff = 1, durationHours = 9, swarmSize = 500 } = req.body;
  
  try {
    const swarm = new Swarm(swarmSize, Date.now()); // Using time as seed for variety
    const results = swarm.runSimulation(durationHours, drinkPrice, securityStaff);
    
    // Calculate totals for summary
    const summary = results.reduce((acc, curr) => ({
      totalRevenue: acc.totalRevenue + curr.revenue,
      avgExperience: acc.avgExperience + curr.experienceScore / durationHours,
      totalIncidents: acc.totalIncidents + curr.incidentCount
    }), { totalRevenue: 0, avgExperience: 0, totalIncidents: 0 });

    res.json({ summary, steps: results });
  } catch (err) {
    console.error('Simulation error:', err);
    res.status(500).json({ error: 'Simulation failed' });
  }
});

const PORT = process.env.PORT || 3000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Riverfest Simulation API running on http://localhost:${PORT}`);
  });
}

module.exports = app;

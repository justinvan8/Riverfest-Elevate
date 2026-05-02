const { createRNG } = require('./utils/seed');
const { loadSurveyData } = require('./data_loader');

class Agent {
  constructor(id, data, rng) {
    this.id = id;
    this.drinkCategory = data.drinkCategory; // 0, 1, 2
    this.baseSpend = data.spend;
    this.baseExperience = data.experienceScore;
    
    // Position on a 10x10 grid
    this.x = Math.floor(rng() * 10);
    this.y = Math.floor(rng() * 10);
    
    // Incident risk (higher for heavy drinkers)
    this.riskFactor = [0.001, 0.005, 0.05][this.drinkCategory];
  }

  step(rng) {
    // Random walk
    this.x += Math.floor(rng() * 3) - 1;
    this.y += Math.floor(rng() * 3) - 1;
    this.x = Math.max(0, Math.min(9, this.x));
    this.y = Math.max(0, Math.min(9, this.y));
  }
}

class Swarm {
  constructor(size = 100, seed = 'default-seed') {
    this.rng = createRNG(seed);
    const surveyData = loadSurveyData();
    this.agents = [];
    
    for (let i = 0; i < size; i++) {
      // Pick a random survey record
      const data = surveyData[Math.floor(this.rng() * surveyData.length)];
      this.agents.push(new Agent(i, data, this.rng));
    }
  }

  simulateStep(drinkPriceModifier = 1, securityLevel = 1) {
    let totalRevenue = 0;
    let totalExp = 0;
    let incidentCount = 0;
    const heatmap = Array(10).fill(0).map(() => Array(10).fill(0));

    this.agents.forEach(agent => {
      agent.step(this.rng);
      heatmap[agent.y][agent.x]++;
      
      // Calculate hourly spend
      const hourlySpend = agent.baseSpend * (agent.drinkCategory > 0 ? drinkPriceModifier : 1);
      totalRevenue += hourlySpend;
      totalExp += agent.baseExperience;
      
      // Calculate incidents
      const adjustedRisk = Math.max(0, agent.riskFactor - (securityLevel * 0.01));
      if (this.rng() < adjustedRisk) {
        incidentCount++;
        totalExp -= 1; // Incidents lower experience
      }
    });

    return {
      revenue: totalRevenue,
      experienceScore: totalExp / this.agents.length,
      incidentCount,
      heatmap
    };
  }

  runSimulation(hours = 9, drinkPriceModifier = 1, securityLevel = 1) {
    const results = [];
    for (let i = 0; i < hours; i++) {
      results.push(this.simulateStep(drinkPriceModifier, securityLevel));
    }
    return results;
  }
}

module.exports = { Swarm, Agent };

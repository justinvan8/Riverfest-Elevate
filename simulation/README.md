# Wichita Riverfest Swarm Simulation

This is the backend prototype for the Riverfest simulation, inspired by MiroFish.
It simulates attendee behavior (abstainers, moderate, heavy drinkers) over time to predict revenue, experience score, and safety incidents based on variables like drink price and security staffing.

## Setup
1. `npm install`
2. `npm run dev` to start the server on port 3000

## API
### `POST /api/simulate`
Accepts JSON body:
```json
{
  "drinkPrice": 1.2,
  "securityStaff": 2,
  "durationHours": 9,
  "swarmSize": 500
}
```
Returns a summary and hour-by-hour steps.

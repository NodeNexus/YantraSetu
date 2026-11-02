# YantraSetu

The website of a machine health kit for small factories: one box that watches the heat, the shaking and the noise of a motor.

**[Try it in your browser](https://nodenexus.github.io/YantraSetu/)**

[![YantraSetu, shown in its browser demo](https://nodenexus.github.io/YantraSetu/preview.png)](https://nodenexus.github.io/YantraSetu/)

## What it does

- Explains the idea to a factory owner: heat, vibration and sound together say more than one of them.
- Lets you break a motor on screen: worn bearing, lost grease, cavitation, or just a dropped spanner.
- Shows how the confidence gate waits before it raises an alarm, so that one bang does not stop the line.
- Lists the parts, the costs of ₹19,500 to ₹22,400 per machine, and the plan for a pilot.

## Run it

1. Get the code:
   ```bash
   git clone https://github.com/NodeNexus/YantraSetu.git
   cd YantraSetu
   npm start
   ```
2. Open <http://localhost:3000>. It needs Node.js 18 or newer and no packages.

## Pages

| Address | What is there |
|---|---|
| `/` | the idea, an interactive motor, results |
| `/how-it-works` | sensors, computer and confidence gate |
| `/live-demo` | a stream of simulated readings |
| `/feasibility` | parts, costs and roadmap |
| `/team` | the team, and how to ask for a pilot |
| `/api/telemetry` | the simulated readings as JSON |

## How it works

The website belongs to a project of the AICTE Idea Lab at Ramdeobaba University, Nagpur. The models and measurements come from the [machine health monitor](https://github.com/NodeNexus/Predictive-Machine-Health-Monitoring-for-Early-Failure-Detection-Preventive-Maintenance).

## Tested

25 tests: every page and link answers, and nobody can read files outside the website.

```bash
npm test
```

## Good to know

- The readings on the website are simulated and marked as such.

## Licence

[MIT](LICENSE)

const orchestratorService = require('../services/orchestrator.service');

// GET /health
function health(req, res) {
  res.status(200).json({
    status: 'ok',
    service: 'orchestrator-service'
  });
}

// POST /run
async function run(req, res) {
  try {
    const result = await orchestratorService.runPipeline();
    res.status(200).json(result);
  } catch (error) {
    console.error('[orchestrator-service] Error:', error.message);
    res.status(error.status || 500).json({
      error: error.message || 'Error interno en el orquestador'
    });
  }
}

module.exports = {
  health,
  run
};
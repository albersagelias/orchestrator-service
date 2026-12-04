async function runPipeline() {
  const acquisitionUrl = process.env.ACQUISITION_URL;
  const predictionUrl = process.env.PREDICTION_URL;

  if (!acquisitionUrl || !predictionUrl) {
    const error = new Error('Faltan ACQUISITION_URL o PREDICTION_URL en las variables de entorno');
    error.status = 500;
    throw error;
  }

  // 1. Llamar a acquisition-service (POST /samples)
  const acqResponse = await fetch(acquisitionUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  });

  if (!acqResponse.ok) {
    const errorText = await acqResponse.text();
    const error = new Error(`Error en acquisition-service (${acqResponse.status}): ${errorText}`);
    error.status = 502;
    throw error;
  }

  const sampleData = await acqResponse.json();

  // 2. Llamar a prediction-service (POST /predictions)
  const predPayload = {
    features: sampleData.features,
    meta: {
      dataId: sampleData.dataId,
      featureCount: sampleData.featureCount,
      source: 'orchestrator-service'
    }
  };

  const predResponse = await fetch(predictionUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(predPayload)
  });

  if (!predResponse.ok) {
    const errorText = await predResponse.text();
    const error = new Error(`Error en prediction-service (${predResponse.status}): ${errorText}`);
    error.status = 502;
    throw error;
  }

  const predictionData = await predResponse.json();

  // 3. Devolver resultado unificado
  return {
    dataId: sampleData.dataId,
    predictionId: predictionData.predictionId,
    features: sampleData.features,
    prediction: predictionData.prediction,
    timestamp: predictionData.timestamp,
    latencyMs: predictionData.latencyMs
  };
}

module.exports = {
  runPipeline
};
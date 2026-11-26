const CircuitBreaker = require('opossum');

// 1. Your unreliable async operation (e.g., an external API call)
async function fetchUserData(userId) {
  const response = await fetch(`https://example.com/users/${userId}`);
  if (!response.ok) throw new Error('Upstream service failed');
  return response.json();
}

// 2. Configure the breaker
const options = {
  timeout: 3000,               // Trip if function takes longer than 3 seconds
  errorThresholdPercentage: 50,// Trip if 50% of requests fail
  resetTimeout: 10000          // Wait 10 seconds before testing recovery (Half-Open)
};

const breaker = new CircuitBreaker(fetchUserData, options);

// 3. Define a graceful fallback when the circuit is Open
breaker.fallback((userId) => ({
  id: userId,
  name: 'Guest User (Cached/Fallback)',
  offline: true
}));

// 4. Optional: Listen to state events for logging/monitoring
breaker.on('open', () => console.warn('Circuit OPEN: External API is down'));
breaker.on('halfOpen', () => console.info('Circuit HALF-OPEN: Testing recovery'));
breaker.on('close', () => console.info('Circuit CLOSED: Service recovered'));

// 5. Execute requests through the breaker
async function getProfile(userId) {
  return await breaker.fire(userId);
}

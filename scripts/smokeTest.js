const fetch = require('node-fetch');

const API = process.env.API || 'http://localhost:3001/api';

async function run() {
  console.log('Running smoke test against', API);
  const review = {
    productId: 'product-1',
    userId: 'user-1',
    username: 'Alice',
    rating: 5,
    text: 'Great tea!'
  };

  try {
    
    const res = await fetch(`${API}/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(review),
    });

    const created = await res.json();
    console.log('Created review:', created._id || created);

    const list = await (await fetch(`${API}/reviews/product/${review.productId}`)).json();
    console.log('Fetched reviews count for product:', Array.isArray(list) ? list.length : list);
  } catch (err) {
    console.error('Smoke test failed:', err.message);
    process.exit(1);
  }
}

run();

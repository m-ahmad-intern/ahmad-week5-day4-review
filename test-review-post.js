const fetch = require('node-fetch');

async function testReviewPost() {
  try {
    const reviewData = {
      productId: "test-product-123",
      userId: "test-user-456",
      username: "TestUser",
      rating: 5,
      text: "This is a test review to check real-time updates!"
    };

    console.log('📝 Posting test review...');
    const response = await fetch('http://localhost:3001/api/reviews', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(reviewData)
    });

    if (response.ok) {
      const result = await response.json();
      console.log('✅ Review posted successfully:', result);
    } else {
      console.log('❌ Failed to post review:', response.status, response.statusText);
      const error = await response.text();
      console.log('Error details:', error);
    }
  } catch (error) {
    console.error('❌ Error posting review:', error);
  }
}

testReviewPost();

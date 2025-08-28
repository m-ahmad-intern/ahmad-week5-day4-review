const { io } = require('socket.io-client');
const fetch = require('node-fetch');

console.log('🧪 Testing real-time review notifications...');

const socket = io('http://localhost:3001', {
  transports: ['websocket', 'polling'],
  timeout: 5000,
  forceNew: true
});

socket.on('connect', async () => {
  console.log('✅ Connected to socket server:', socket.id);
  
  // Register as a test user
  socket.emit('register', { userId: 'test-listener-user' });
  console.log('📝 Registered as test listener');
  
  // Listen for review events
  socket.on('review:created', (payload) => {
    console.log('🔔 NEW REVIEW NOTIFICATION:', payload);
  });
  
  socket.on('review:reply_added', (payload) => {
    console.log('🔔 NEW REPLY NOTIFICATION:', payload);
  });
  
  socket.on('review:like_toggled', (payload) => {
    console.log('🔔 LIKE TOGGLE NOTIFICATION:', payload);
  });
  
  // Wait a bit, then post a test review
  setTimeout(async () => {
    console.log('📝 Posting test review...');
    try {
      const reviewData = {
        productId: "test-product-123",
        userId: "test-user-456",
        username: "TestUser",
        rating: 5,
        text: "This is a test review to check real-time updates!"
      };

      const response = await fetch('http://localhost:3001/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(reviewData)
      });

      if (response.ok) {
        const result = await response.json();
        console.log('✅ Review posted successfully:', result._id);
      } else {
        console.log('❌ Failed to post review:', response.status);
      }
    } catch (error) {
      console.error('❌ Error posting review:', error);
    }
  }, 2000);
});

socket.on('connect_error', (error) => {
  console.log('❌ Connection error:', error.message);
});

socket.on('disconnect', (reason) => {
  console.log('🔌 Disconnected from socket server:', reason);
});

// Keep the script running for 15 seconds
setTimeout(() => {
  console.log('👋 Closing connection...');
  socket.close();
  process.exit(0);
}, 15000);

const { io } = require('socket.io-client');

console.log('🧪 Debugging Socket.IO connection...');

const socket = io('http://localhost:3001', {
  transports: ['websocket', 'polling'],
  timeout: 5000,
  forceNew: true
});

socket.on('connect', () => {
  console.log('✅ Connected to socket server:', socket.id);
  
  // Register as a test user
  socket.emit('register', { userId: 'test-user-123' });
  console.log('📝 Sent register event');
  
  // Listen for all events
  socket.onAny((eventName, data) => {
    console.log('📡 Received event:', eventName, data);
  });
});

socket.on('connect_error', (error) => {
  console.log('❌ Connection error:', error.message);
  console.log('Error details:', error);
});

socket.on('disconnect', (reason) => {
  console.log('🔌 Disconnected from socket server:', reason);
});

socket.on('error', (error) => {
  console.log('⚠️ Socket error:', error);
});

// Keep the script running for 10 seconds
setTimeout(() => {
  console.log('👋 Closing connection...');
  socket.close();
  process.exit(0);
}, 10000);

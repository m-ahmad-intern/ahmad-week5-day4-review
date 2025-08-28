const { io } = require('socket.io-client');

console.log('🧪 Testing Socket.IO connection...');

const socket = io('http://localhost:3001', {
  transports: ['websocket']
});

socket.on('connect', () => {
  console.log('✅ Connected to socket server:', socket.id);
  
  // Register as a test user
  socket.emit('register', { userId: 'test-user-123' });
  
  // Listen for all events
  socket.onAny((eventName, data) => {
    console.log('📡 Received event:', eventName, data);
  });
});

socket.on('connect_error', (error) => {
  console.log('❌ Connection error:', error.message);
});

socket.on('disconnect', () => {
  console.log('🔌 Disconnected from socket server');
});

// Keep the script running
process.on('SIGINT', () => {
  console.log('👋 Closing connection...');
  socket.close();
  process.exit(0);
});

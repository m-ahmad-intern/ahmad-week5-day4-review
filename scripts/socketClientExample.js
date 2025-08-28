const { io } = require('socket.io-client');

const API = process.env.API || 'http://localhost:3001';
const userId = process.env.USER_ID || 'user-1';

const socket = io(API, { transports: ['websocket'] });

socket.on('connect', () => {
  console.log('connected', socket.id);
  socket.emit('register', { userId });
});

socket.on('review:created', (payload) => {
  console.log('review:created', payload);
});

socket.on('review:reply', (payload) => {
  console.log('review:reply', payload);
});

socket.on('review:liked', (payload) => {
  console.log('review:liked', payload);
});

socket.on('disconnect', () => {
  console.log('disconnected');
});

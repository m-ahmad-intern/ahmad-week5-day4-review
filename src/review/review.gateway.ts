import { WebSocketGateway, WebSocketServer, OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Injectable } from '@nestjs/common';

@WebSocketGateway({ 
  cors: { 
    origin: ['http://localhost:5173', 'http://localhost:3000'],
    methods: ['GET', 'POST'],
    credentials: true,
  },
  transports: ['websocket']
})
@Injectable()
export class ReviewGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  // Map userId -> Set of socket ids
  private userSockets = new Map<string, Set<string>>();

  handleConnection(client: Socket) {
    console.log('🔌 Client connected:', client.id);
    
    // expect client to emit 'register' after connect with { userId }
    client.on('register', (payload: { userId: string }) => {
      console.log('📝 Register event received:', payload);
      const { userId } = payload || ({} as any);
      if (!userId) {
        console.log('❌ No userId provided in register');
        return;
      }
      const existing = this.userSockets.get(userId) || new Set<string>();
      existing.add(client.id);
      this.userSockets.set(userId, existing);
      console.log('✅ User registered:', userId, 'Socket:', client.id);
      console.log('👥 Total users connected:', this.userSockets.size);
    });
  }

  handleDisconnect(client: Socket) {
    console.log('🔌 Client disconnected:', client.id);
    
    // remove socket id from any user mapping
    for (const [userId, sockets] of this.userSockets.entries()) {
      if (sockets.has(client.id)) {
        sockets.delete(client.id);
        if (sockets.size === 0) this.userSockets.delete(userId);
        else this.userSockets.set(userId, sockets);
        console.log('👋 User disconnected:', userId);
        break;
      }
    }
    console.log('👥 Total users connected:', this.userSockets.size);
  }

  // Broadcast to all connected
  broadcastReviewCreated(payload: any) {
    console.log('📢 Broadcasting review created to all clients:', payload);
    this.server.emit('review:created', payload);
  }

  // Broadcast reply added to all users
  broadcastReplyAdded(payload: any) {
    console.log('📢 Broadcasting reply added to all clients:', payload);
    this.server.emit('review:reply_added', payload);
  }

  // Broadcast like toggle to all users
  broadcastLikeToggled(payload: any) {
    console.log('📢 Broadcasting like toggled to all clients:', payload);
    this.server.emit('review:like_toggled', payload);
  }

  // Send direct notification to a userId
  sendToUser(userId: string, event: string, payload: any) {
    const sockets = this.userSockets.get(userId);
    if (!sockets) return;
    for (const socketId of sockets) {
      this.server.to(socketId).emit(event, payload);
    }
  }
}

import { Server as HTTPServer } from 'http';
import { Server as WebSocketServer, Socket } from 'socket.io';
import { JWTPayload, verifyToken } from '../middleware/auth';
import mongoose from 'mongoose';
import Conversation from '../models/Conversation';
import Message from '../models/Message';

export interface ConnectedUser {
  userId: string;
  socketId: string;
  user: JWTPayload;
}

export interface MessageData {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  messageType: 'text' | 'image' | 'file';
  fileUrl?: string;
  fileName?: string;
  fileSize?: number;
  createdAt: Date;
  sender?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    profileImage?: string;
  };
}

export class WebSocketService {
  private io: WebSocketServer;
  private connectedUsers: Map<string, ConnectedUser> = new Map();
  private userSockets: Map<string, string[]> = new Map();

  constructor(server: HTTPServer) {
    this.io = new WebSocketServer(server, {
      cors: {
        origin: process.env.FRONTEND_URL || "http://localhost:8080",
        methods: ["GET", "POST"]
      }
    });

    this.setupEventHandlers();
  }

  private setupEventHandlers() {
    this.io.on('connection', (socket: Socket) => {
      console.log(`🔌 New WebSocket connection: ${socket.id}`);

      // Authenticate user
      socket.on('authenticate', (token: string) => {
        this.handleAuthentication(socket, token);
      });

      // Join user to their personal room
      socket.on('join_user_room', (userId: string) => {
        socket.join(`user_${userId}`);
        console.log(`👤 User ${userId} joined their room`);
      });

      // Handle user online status
      socket.on('set_online_status', (userId: string) => {
        this.setUserOnline(userId, socket.id);
        this.broadcastUserStatus(userId, true);
        console.log(`🟢 User ${userId} is now online`);
      });

      // Join conversation room
      socket.on('join_conversation', (conversationId: string) => {
        socket.join(`conversation_${conversationId}`);
        console.log(`💬 Socket ${socket.id} joined conversation ${conversationId}`);
      });

      // Leave conversation room
      socket.on('leave_conversation', (conversationId: string) => {
        socket.leave(`conversation_${conversationId}`);
        console.log(`💬 Socket ${socket.id} left conversation ${conversationId}`);
      });

      // Handle messages
      socket.on('send_message', (data: {
        conversationId: string;
        content: string;
        messageType?: 'text' | 'image' | 'file';
        replyTo?: string;
      }) => {
        this.handleSendMessage(socket, data);
      });

      // Handle typing indicators
      socket.on('typing_start', (data: { conversationId: string; userId: string }) => {
        socket.to(`conversation_${data.conversationId}`).emit('user_typing', {
          userId: data.userId,
          conversationId: data.conversationId,
          isTyping: true
        });
      });

      socket.on('typing_stop', (data: { conversationId: string; userId: string }) => {
        socket.to(`conversation_${data.conversationId}`).emit('user_typing', {
          userId: data.userId,
          conversationId: data.conversationId,
          isTyping: false
        });
      });

      // Mark messages as read
      socket.on('mark_as_read', async (data: { conversationId: string; userId: string }) => {
        try {
          await this.markMessagesAsRead(data.conversationId, data.userId);
          // Notify other participants
          socket.to(`conversation_${data.conversationId}`).emit('messages_read', {
            conversationId: data.conversationId,
            userId: data.userId
          });
        } catch (error) {
          console.error('Error marking messages as read:', error);
          socket.emit('error', { message: 'Failed to mark messages as read' });
        }
      });



      // Handle disconnection
      socket.on('disconnect', () => {
        this.handleDisconnect(socket);
      });
    });
  }

  private async handleAuthentication(socket: Socket, token: string) {
    try {
      // Check if MongoDB is connected
      if (mongoose.connection.readyState !== 1) {
        socket.emit('authentication_error', { message: 'Database connection unavailable' });
        return;
      }

      const decoded = verifyToken(token);
      await this.authenticateUser(socket, decoded);
    } catch (error) {
      console.error('WebSocket authentication error:', error);
      socket.emit('authentication_error', { message: 'Invalid token' });
    }
  }

  private async authenticateUser(socket: Socket, user: JWTPayload) {
    const connectedUser: ConnectedUser = {
      userId: user.id,
      socketId: socket.id,
      user
    };

    this.connectedUsers.set(user.id, connectedUser);

    if (!this.userSockets.has(user.id)) {
      this.userSockets.set(user.id, []);
    }
    this.userSockets.get(user.id)!.push(socket.id);

    socket.emit('authenticated', {
      success: true,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role
      }
    });

    console.log(`✅ User ${user.id} authenticated via WebSocket`);
  }

  private async handleSendMessage(socket: Socket, data: {
    conversationId: string;
    content: string;
    messageType?: 'text' | 'image' | 'file';
    replyTo?: string;
  }) {
    try {
      // Check if MongoDB is connected
      if (mongoose.connection.readyState !== 1) {
        socket.emit('error', { message: 'Database connection unavailable' });
        return;
      }

      // Get user from socket (should be authenticated)
      const connectedUser = Array.from(this.connectedUsers.values())
        .find(user => user.socketId === socket.id);

      if (!connectedUser) {
        socket.emit('error', { message: 'User not authenticated' });
        return;
      }

      // Verify user is participant in conversation
      const conversation = await Conversation.findById(data.conversationId);
      if (!conversation || !conversation.isParticipant(connectedUser.userId)) {
        socket.emit('error', { message: 'Access denied to conversation' });
        return;
      }

      // Create message
      const message = new Message({
        conversationId: data.conversationId,
        senderId: connectedUser.userId,
        content: data.content,
        messageType: data.messageType || 'text',
        replyTo: data.replyTo,
        readBy: [connectedUser.userId] // Sender has read their own message
      });

      await message.save();

      // Update conversation last message
      await conversation.updateLastMessage(
        connectedUser.userId,
        data.content,
        data.messageType || 'text'
      );

      // Populate sender information
      await message.populate('senderId', 'firstName lastName email profileImage');

      // Prepare message data for clients
      const messageData: MessageData = {
        id: message._id.toString(),
        conversationId: message.conversationId,
        senderId: message.senderId.toString(),
        content: message.content,
        messageType: message.messageType,
        createdAt: message.createdAt,
        sender: message.senderId ? {
          id: message.senderId._id.toString(),
          firstName: message.senderId.firstName,
          lastName: message.senderId.lastName,
          email: message.senderId.email,
          profileImage: message.senderId.profileImage
        } : undefined
      };

      // Send to all participants in the conversation room
      this.io.to(`conversation_${data.conversationId}`).emit('new_message', messageData);

      // Send confirmation to sender
      socket.emit('message_sent', {
        success: true,
        messageId: message._id.toString()
      });

      console.log(`💬 Message sent in conversation ${data.conversationId} by user ${connectedUser.userId}`);

    } catch (error) {
      console.error('Error sending message:', error);
      socket.emit('error', { message: 'Failed to send message' });
    }
  }

  private async markMessagesAsRead(conversationId: string, userId: string) {
    try {
      // Check if MongoDB is connected
      if (mongoose.connection.readyState !== 1) {
        throw new Error('Database connection unavailable');
      }

      // Mark messages as read in database
      await Message.markConversationAsRead(conversationId, userId);

      // Update conversation unread count
      const conversation = await Conversation.findById(conversationId);
      if (conversation) {
        await conversation.markAsRead(userId);
      }

    } catch (error) {
      console.error('Error marking messages as read:', error);
      throw error;
    }
  }

  private setUserOnline(userId: string, socketId: string) {
    if (!this.userSockets.has(userId)) {
      this.userSockets.set(userId, []);
    }

    const userSockets = this.userSockets.get(userId)!;
    if (!userSockets.includes(socketId)) {
      userSockets.push(socketId);
    }
  }

  private broadcastUserStatus(userId: string, isOnline: boolean) {
    this.io.emit('user_status_change', {
      userId,
      isOnline,
      timestamp: new Date().toISOString()
    });
  }

  private handleDisconnect(socket: Socket) {
    console.log(`🔌 WebSocket disconnected: ${socket.id}`);

    // Find and remove user from connected users
    for (const [userId, connectedUser] of this.connectedUsers.entries()) {
      if (connectedUser.socketId === socket.id) {
        this.connectedUsers.delete(userId);

        // Remove socket from user's socket list
        const userSockets = this.userSockets.get(userId);
        if (userSockets) {
          const index = userSockets.indexOf(socket.id);
          if (index > -1) {
            userSockets.splice(index, 1);
          }

          // If no more sockets for this user, mark as offline
          if (userSockets.length === 0) {
            this.broadcastUserStatus(userId, false);
          }
        }
        break;
      }
    }
  }

  // Public methods for other parts of the application

  public sendNotification(userId: string, notification: {
    type: 'message' | 'connection_request' | 'job_application' | 'news' | 'general';
    title: string;
    message: string;
    data?: any;
  }) {
    this.io.to(`user_${userId}`).emit('notification', {
      ...notification,
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      isRead: false
    });
  }

  public broadcastToAll(event: string, data: any) {
    this.io.emit(event, data);
  }

  public sendToUser(userId: string, event: string, data: any) {
    this.io.to(`user_${userId}`).emit(event, data);
  }

  public getConnectedUsersCount(): number {
    return this.connectedUsers.size;
  }

  public isUserOnline(userId: string): boolean {
    return this.userSockets.has(userId) && this.userSockets.get(userId)!.length > 0;
  }

  public getOnlineUsers(): string[] {
    return Array.from(this.userSockets.keys()).filter(userId =>
      this.userSockets.get(userId)!.length > 0
    );
  }

  // Additional methods for messaging
  public async sendMessageToConversation(conversationId: string, messageData: any) {
    this.io.to(`conversation_${conversationId}`).emit('new_message', messageData);
  }

  public async notifyUserOnlineStatus(userId: string, isOnline: boolean) {
    this.io.emit('user_status_change', {
      userId,
      isOnline,
      timestamp: new Date().toISOString()
    });
  }
}

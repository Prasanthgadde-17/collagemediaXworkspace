import mongoose, { Document, Schema } from 'mongoose';

export interface IConversation extends Document {
  participants: string[]; // Array of user IDs
  name?: string; // For group chats
  avatar?: string;
  isGroup: boolean;
  admin?: string; // Admin user ID for group chats
  lastMessage?: {
    senderId: string;
    content: string;
    timestamp: Date;
    messageType: 'text' | 'image' | 'file';
  };
  unreadCount: Map<string, number>; // userId -> unread count
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;

  // Instance methods
  addParticipant(userId: string): Promise<void>;
  removeParticipant(userId: string): Promise<void>;
  updateLastMessage(senderId: string, content: string, messageType?: string): Promise<void>;
  markAsRead(userId: string): Promise<void>;
  getUnreadCount(userId: string): number;
  isParticipant(userId: string): boolean;
}

const conversationSchema = new Schema<IConversation>({
  participants: [{
    type: String,
    required: true,
    ref: 'User'
  }],
  name: {
    type: String,
    trim: true,
    maxlength: [100, 'Conversation name cannot exceed 100 characters']
  },
  avatar: {
    type: String,
    trim: true
  },
  isGroup: {
    type: Boolean,
    default: false
  },
  admin: {
    type: String,
    ref: 'User'
  },
  lastMessage: {
    senderId: {
      type: String,
      ref: 'User'
    },
    content: {
      type: String,
      maxlength: [1000, 'Message content cannot exceed 1000 characters']
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    messageType: {
      type: String,
      enum: ['text', 'image', 'file'],
      default: 'text'
    }
  },
  unreadCount: {
    type: Map,
    of: Number,
    default: new Map()
  },
  createdBy: {
    type: String,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc, ret) {
      ret.id = ret._id;
      delete ret._id;
      delete ret.__v;

      // Convert unreadCount Map to object
      if (ret.unreadCount instanceof Map) {
        ret.unreadCount = Object.fromEntries(ret.unreadCount);
      }

      return ret;
    }
  }
});

// Indexes for better query performance
conversationSchema.index({ participants: 1 });
conversationSchema.index({ updatedAt: -1 });
conversationSchema.index({ 'lastMessage.timestamp': -1 });
conversationSchema.index({ isGroup: 1 });

// Instance methods
conversationSchema.methods.addParticipant = async function(userId: string): Promise<void> {
  if (!this.participants.includes(userId)) {
    this.participants.push(userId);
    this.unreadCount.set(userId, 0);
    await this.save();
  }
};

conversationSchema.methods.removeParticipant = async function(userId: string): Promise<void> {
  const index = this.participants.indexOf(userId);
  if (index > -1) {
    this.participants.splice(index, 1);
    this.unreadCount.delete(userId);
    await this.save();
  }
};

conversationSchema.methods.updateLastMessage = async function(
  senderId: string,
  content: string,
  messageType: string = 'text'
): Promise<void> {
  this.lastMessage = {
    senderId,
    content,
    timestamp: new Date(),
    messageType: messageType as 'text' | 'image' | 'file'
  };

  // Increment unread count for all participants except sender
  this.participants.forEach(userId => {
    if (userId !== senderId) {
      const currentCount = this.unreadCount.get(userId) || 0;
      this.unreadCount.set(userId, currentCount + 1);
    } else {
      this.unreadCount.set(userId, 0); // Sender has read the message
    }
  });

  await this.save();
};

conversationSchema.methods.markAsRead = async function(userId: string): Promise<void> {
  if (this.participants.includes(userId)) {
    this.unreadCount.set(userId, 0);
    await this.save();
  }
};

conversationSchema.methods.getUnreadCount = function(userId: string): number {
  return this.unreadCount.get(userId) || 0;
};

conversationSchema.methods.isParticipant = function(userId: string): boolean {
  return this.participants.includes(userId);
};

// Static methods
conversationSchema.statics.findUserConversations = function(userId: string) {
  return this.find({
    participants: userId
  })
  .populate('participants', 'firstName lastName email profileImage')
  .populate('lastMessage.senderId', 'firstName lastName')
  .sort({ updatedAt: -1 });
};

conversationSchema.statics.findDirectConversation = function(userId1: string, userId2: string) {
  return this.findOne({
    participants: { $all: [userId1, userId2], $size: 2 },
    isGroup: false
  });
};

conversationSchema.statics.getTotalUnreadCount = async function(userId: string): Promise<number> {
  const conversations = await this.find({
    participants: userId,
    isGroup: false
  });

  let totalUnread = 0;
  conversations.forEach(conv => {
    totalUnread += conv.getUnreadCount(userId);
  });

  return totalUnread;
};

const Conversation = mongoose.model<IConversation>('Conversation', conversationSchema);

export default Conversation;

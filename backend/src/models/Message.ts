import mongoose, { Document, Schema } from 'mongoose';

export interface IMessage extends Document {
  conversationId: string;
  senderId: string;
  content: string;
  messageType: 'text' | 'image' | 'file';
  fileUrl?: string;
  fileName?: string;
  fileSize?: number;
  isRead: boolean;
  readBy: string[]; // Array of user IDs who have read the message
  replyTo?: string; // Message ID this message is replying to
  edited: boolean;
  editedAt?: Date;
  deleted: boolean;
  deletedAt?: Date;
  createdAt: Date;
  updatedAt: Date;

  // Instance methods
  markAsRead(userId: string): Promise<void>;
  editContent(newContent: string): Promise<void>;
  deleteMessage(): Promise<void>;
  addReadBy(userId: string): Promise<void>;
}

const messageSchema = new Schema<IMessage>({
  conversationId: {
    type: String,
    ref: 'Conversation',
    required: true,
    index: true
  },
  senderId: {
    type: String,
    ref: 'User',
    required: true,
    index: true
  },
  content: {
    type: String,
    required: true,
    maxlength: [2000, 'Message content cannot exceed 2000 characters']
  },
  messageType: {
    type: String,
    enum: ['text', 'image', 'file'],
    default: 'text'
  },
  fileUrl: {
    type: String,
    trim: true
  },
  fileName: {
    type: String,
    trim: true,
    maxlength: [255, 'File name cannot exceed 255 characters']
  },
  fileSize: {
    type: Number,
    min: 0
  },
  isRead: {
    type: Boolean,
    default: false
  },
  readBy: [{
    type: String,
    ref: 'User'
  }],
  replyTo: {
    type: String,
    ref: 'Message'
  },
  edited: {
    type: Boolean,
    default: false
  },
  editedAt: {
    type: Date
  },
  deleted: {
    type: Boolean,
    default: false
  },
  deletedAt: {
    type: Date
  }
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc, ret) {
      ret.id = ret._id;
      delete ret._id;
      delete ret.__v;
      return ret;
    }
  }
});

// Indexes for better query performance
messageSchema.index({ conversationId: 1, createdAt: -1 });
messageSchema.index({ senderId: 1 });
messageSchema.index({ createdAt: -1 });
messageSchema.index({ readBy: 1 });

// Instance methods
messageSchema.methods.markAsRead = async function(userId: string): Promise<void> {
  if (!this.readBy.includes(userId)) {
    this.readBy.push(userId);
    if (this.readBy.length > 0) {
      this.isRead = true;
    }
    await this.save();
  }
};

messageSchema.methods.editContent = async function(newContent: string): Promise<void> {
  this.content = newContent;
  this.edited = true;
  this.editedAt = new Date();
  await this.save();
};

messageSchema.methods.deleteMessage = async function(): Promise<void> {
  this.deleted = true;
  this.deletedAt = new Date();
  await this.save();
};

messageSchema.methods.addReadBy = async function(userId: string): Promise<void> {
  if (!this.readBy.includes(userId)) {
    this.readBy.push(userId);
    await this.save();
  }
};

// Static methods
messageSchema.statics.findConversationMessages = function(conversationId: string, limit: number = 50, skip: number = 0) {
  return this.find({
    conversationId,
    deleted: false
  })
  .populate('senderId', 'firstName lastName email profileImage')
  .populate('readBy', 'firstName lastName')
  .sort({ createdAt: -1 })
  .limit(limit)
  .skip(skip);
};

messageSchema.statics.findMessagesAfter = function(conversationId: string, afterTimestamp: Date) {
  return this.find({
    conversationId,
    createdAt: { $gt: afterTimestamp },
    deleted: false
  })
  .populate('senderId', 'firstName lastName email profileImage')
  .sort({ createdAt: 1 });
};

messageSchema.statics.markConversationAsRead = async function(conversationId: string, userId: string): Promise<void> {
  await this.updateMany(
    {
      conversationId,
      senderId: { $ne: userId },
      readBy: { $ne: userId }
    },
    {
      $push: { readBy: userId }
    }
  );
};

messageSchema.statics.getUnreadCount = async function(conversationId: string, userId: string): Promise<number> {
  const count = await this.countDocuments({
    conversationId,
    senderId: { $ne: userId },
    readBy: { $ne: userId },
    deleted: false
  });
  return count;
};

messageSchema.statics.searchMessages = function(conversationId: string, searchQuery: string, limit: number = 20) {
  return this.find({
    conversationId,
    content: { $regex: searchQuery, $options: 'i' },
    deleted: false
  })
  .populate('senderId', 'firstName lastName email profileImage')
  .sort({ createdAt: -1 })
  .limit(limit);
};

const Message = mongoose.model<IMessage>('Message', messageSchema);

export default Message;

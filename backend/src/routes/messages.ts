import { Router } from 'express';
import { authenticateToken } from '../middleware/auth';
import mongoose from 'mongoose';
import Conversation from '../models/Conversation';
import Message from '../models/Message';

const router = Router();

// Get all conversations for a user
router.get('/conversations', authenticateToken, async (req, res) => {
  try {
    // Check if MongoDB is connected
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        error: 'Database unavailable',
        message: 'Database connection is not available. Please try again later.'
      });
    }

    const userId = req.user!.id;
    const { limit = 20, page = 1 } = req.query;

    const skip = (Number(page) - 1) * Number(limit);
    const conversations = await Conversation.findUserConversations(userId)
      .limit(Number(limit))
      .skip(skip)
      .sort({ updatedAt: -1 });

    const totalConversations = await Conversation.countDocuments({
      participants: userId
    });

    // Add unread count for each conversation
    const conversationsWithUnread = conversations.map(conv => ({
      ...conv.toObject(),
      unreadCount: conv.getUnreadCount(userId)
    }));

    res.json({
      conversations: conversationsWithUnread,
      pagination: {
        currentPage: Number(page),
        totalPages: Math.ceil(totalConversations / Number(limit)),
        totalConversations,
        hasNext: skip + conversations.length < totalConversations,
        hasPrev: Number(page) > 1
      }
    });
  } catch (error) {
    console.error('Error fetching conversations:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to fetch conversations'
    });
  }
});

// Get conversation by ID
router.get('/conversations/:id', authenticateToken, async (req, res) => {
  try {
    // Check if MongoDB is connected
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        error: 'Database unavailable',
        message: 'Database connection is not available. Please try again later.'
      });
    }

    const conversationId = req.params.id;
    const userId = req.user!.id;

    const conversation = await Conversation.findById(conversationId)
      .populate('participants', 'firstName lastName email profileImage')
      .populate('lastMessage.senderId', 'firstName lastName');

    if (!conversation) {
      return res.status(404).json({
        error: 'Conversation not found',
        message: 'The requested conversation does not exist'
      });
    }

    // Check if user is participant
    if (!conversation.isParticipant(userId)) {
      return res.status(403).json({
        error: 'Access denied',
        message: 'You are not a participant in this conversation'
      });
    }

    res.json({
      conversation: {
        ...conversation.toObject(),
        unreadCount: conversation.getUnreadCount(userId)
      }
    });
  } catch (error) {
    console.error('Error fetching conversation:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to fetch conversation'
    });
  }
});

// Get messages for a conversation
router.get('/conversations/:id/messages', authenticateToken, async (req, res) => {
  try {
    // Check if MongoDB is connected
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        error: 'Database unavailable',
        message: 'Database connection is not available. Please try again later.'
      });
    }

    const conversationId = req.params.id;
    const userId = req.user!.id;
    const { limit = 50, page = 1, before } = req.query;

    // Verify user has access to conversation
    const conversation = await Conversation.findById(conversationId);
    if (!conversation || !conversation.isParticipant(userId)) {
      return res.status(403).json({
        error: 'Access denied',
        message: 'You are not a participant in this conversation'
      });
    }

    const skip = (Number(page) - 1) * Number(limit);
    let query = Message.findConversationMessages(conversationId, Number(limit), skip);

    if (before) {
      query = Message.find({
        conversationId,
        createdAt: { $lt: new Date(before as string) },
        deleted: false
      })
      .populate('senderId', 'firstName lastName email profileImage')
      .populate('readBy', 'firstName lastName')
      .sort({ createdAt: -1 })
      .limit(Number(limit));
    }

    const messages = await query;
    const totalMessages = await Message.countDocuments({
      conversationId,
      deleted: false
    });

    res.json({
      messages: messages.reverse(), // Return in chronological order
      pagination: {
        currentPage: Number(page),
        totalPages: Math.ceil(totalMessages / Number(limit)),
        totalMessages,
        hasNext: skip + messages.length < totalMessages,
        hasPrev: Number(page) > 1
      }
    });
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to fetch messages'
    });
  }
});

// Send a message
router.post('/conversations/:id/messages', authenticateToken, async (req, res) => {
  try {
    // Check if MongoDB is connected
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        error: 'Database unavailable',
        message: 'Database connection is not available. Please try again later.'
      });
    }

    const conversationId = req.params.id;
    const userId = req.user!.id;
    const { content, messageType = 'text', replyTo } = req.body;

    if (!content || content.trim().length === 0) {
      return res.status(400).json({
        error: 'Content required',
        message: 'Message content cannot be empty'
      });
    }

    // Verify user has access to conversation
    const conversation = await Conversation.findById(conversationId);
    if (!conversation || !conversation.isParticipant(userId)) {
      return res.status(403).json({
        error: 'Access denied',
        message: 'You are not a participant in this conversation'
      });
    }

    // Create message
    const message = new Message({
      conversationId,
      senderId: userId,
      content: content.trim(),
      messageType,
      replyTo,
      readBy: [userId] // Sender has read their own message
    });

    await message.save();

    // Update conversation last message
    await conversation.updateLastMessage(userId, content.trim(), messageType);

    // Populate sender information for response
    await message.populate('senderId', 'firstName lastName email profileImage');

    res.status(201).json({
      message: 'Message sent successfully',
      message: {
        id: message._id.toString(),
        conversationId: message.conversationId,
        senderId: message.senderId._id.toString(),
        content: message.content,
        messageType: message.messageType,
        createdAt: message.createdAt,
        sender: {
          id: message.senderId._id.toString(),
          firstName: message.senderId.firstName,
          lastName: message.senderId.lastName,
          email: message.senderId.email,
          profileImage: message.senderId.profileImage
        }
      }
    });
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to send message'
    });
  }
});

// Create new conversation
router.post('/conversations', authenticateToken, async (req, res) => {
  try {
    // Check if MongoDB is connected
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        error: 'Database unavailable',
        message: 'Database connection is not available. Please try again later.'
      });
    }

    const userId = req.user!.id;
    const { participantId, name, isGroup = false } = req.body;

    if (!participantId) {
      return res.status(400).json({
        error: 'Participant required',
        message: 'At least one participant is required'
      });
    }

    // Check if direct conversation already exists
    if (!isGroup) {
      const existingConversation = await Conversation.findDirectConversation(userId, participantId);
      if (existingConversation) {
        return res.json({
          message: 'Conversation already exists',
          conversation: existingConversation
        });
      }
    }

    // Create new conversation
    const conversation = new Conversation({
      participants: [userId, participantId],
      name: name || null,
      isGroup,
      createdBy: userId,
      unreadCount: new Map([
        [userId, 0],
        [participantId, 0]
      ])
    });

    await conversation.save();

    // Populate participants for response
    await conversation.populate('participants', 'firstName lastName email profileImage');

    res.status(201).json({
      message: 'Conversation created successfully',
      conversation
    });
  } catch (error) {
    console.error('Error creating conversation:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to create conversation'
    });
  }
});

// Mark conversation as read
router.put('/conversations/:id/read', authenticateToken, async (req, res) => {
  try {
    // Check if MongoDB is connected
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        error: 'Database unavailable',
        message: 'Database connection is not available. Please try again later.'
      });
    }

    const conversationId = req.params.id;
    const userId = req.user!.id;

    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return res.status(404).json({
        error: 'Conversation not found',
        message: 'The requested conversation does not exist'
      });
    }

    if (!conversation.isParticipant(userId)) {
      return res.status(403).json({
        error: 'Access denied',
        message: 'You are not a participant in this conversation'
      });
    }

    await conversation.markAsRead(userId);

    res.json({
      message: 'Conversation marked as read',
      conversation: {
        ...conversation.toObject(),
        unreadCount: conversation.getUnreadCount(userId)
      }
    });
  } catch (error) {
    console.error('Error marking conversation as read:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to mark conversation as read'
    });
  }
});

// Get unread message count
router.get('/conversations/unread/count', authenticateToken, async (req, res) => {
  try {
    // Check if MongoDB is connected
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        error: 'Database unavailable',
        message: 'Database connection is not available. Please try again later.'
      });
    }

    const userId = req.user!.id;
    const totalUnread = await Conversation.getTotalUnreadCount(userId);

    res.json({ totalUnread });
  } catch (error) {
    console.error('Error fetching unread count:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to fetch unread count'
    });
  }
});

// Search conversations
router.get('/conversations/search', authenticateToken, async (req, res) => {
  try {
    // Check if MongoDB is connected
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        error: 'Database unavailable',
        message: 'Database connection is not available. Please try again later.'
      });
    }

    const userId = req.user!.id;
    const { query, limit = 20 } = req.query;

    if (!query || typeof query !== 'string') {
      return res.status(400).json({
        error: 'Search query required',
        message: 'Search query is required'
      });
    }

    const conversations = await Conversation.find({
      participants: userId,
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { 'lastMessage.content': { $regex: query, $options: 'i' } }
      ]
    })
    .populate('participants', 'firstName lastName email profileImage')
    .populate('lastMessage.senderId', 'firstName lastName')
    .limit(Number(limit))
    .sort({ updatedAt: -1 });

    res.json({
      conversations: conversations.map(conv => ({
        ...conv.toObject(),
        unreadCount: conv.getUnreadCount(userId)
      })),
      totalResults: conversations.length
    });
  } catch (error) {
    console.error('Error searching conversations:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to search conversations'
    });
  }
});

// Delete conversation (soft delete - remove user from participants)
router.delete('/conversations/:id', authenticateToken, async (req, res) => {
  try {
    // Check if MongoDB is connected
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        error: 'Database unavailable',
        message: 'Database connection is not available. Please try again later.'
      });
    }

    const conversationId = req.params.id;
    const userId = req.user!.id;

    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return res.status(404).json({
        error: 'Conversation not found',
        message: 'The requested conversation does not exist'
      });
    }

    if (!conversation.isParticipant(userId)) {
      return res.status(403).json({
        error: 'Access denied',
        message: 'You are not a participant in this conversation'
      });
    }

    // Remove user from conversation
    await conversation.removeParticipant(userId);

    // If no participants left, we could delete the conversation entirely
    // For now, just remove the user
    if (conversation.participants.length === 0) {
      await Conversation.findByIdAndDelete(conversationId);
    }

    res.json({
      message: 'Successfully left conversation'
    });
  } catch (error) {
    console.error('Error deleting conversation:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to delete conversation'
    });
  }
});

export default router;

import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { io, Socket } from "socket.io-client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Search, Send, MoreHorizontal, Phone, Video, Info, Paperclip, Smile, Plus, Loader2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";

// Types
interface Conversation {
  id: string;
  name?: string;
  avatar?: string;
  lastMessage?: {
    senderId: string;
    content: string;
    timestamp: Date;
  };
  unreadCount: number;
  isGroup: boolean;
  participants: Array<{
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    profileImage?: string;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  messageType: 'text' | 'image' | 'file';
  createdAt: Date;
  sender?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    profileImage?: string;
  };
  isMe?: boolean;
}

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  profileImage?: string;
}

export default function Messages() {
  const navigate = useNavigate();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  // Data states
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // UI states
  const [newMessage, setNewMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoadingConversations, setIsLoadingConversations] = useState(true);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isSendingMessage, setIsSendingMessage] = useState(false);

  // Auth token
  const [authToken, setAuthToken] = useState<string | null>(null);

  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Check authentication and initialize
  useEffect(() => {
    const token = localStorage.getItem('authToken');
    const user = localStorage.getItem('user');

    if (!token || !user) {
      navigate('/login');
      return;
    }

    setAuthToken(token);
    setCurrentUser(JSON.parse(user));
  }, [navigate]);

  // Initialize Socket.IO connection
  useEffect(() => {
    if (!authToken) return;

    const socketConnection = io('http://localhost:3001', {
      auth: {
        token: authToken
      }
    });

    socketConnection.on('connect', () => {
      console.log('Connected to WebSocket server');
      setIsConnected(true);
    });

    socketConnection.on('disconnect', () => {
      console.log('Disconnected from WebSocket server');
      setIsConnected(false);
    });

    socketConnection.on('authenticated', (data) => {
      console.log('WebSocket authenticated:', data);
    });

    socketConnection.on('authentication_error', (error) => {
      console.error('WebSocket authentication error:', error);
      toast({
        title: "Connection Error",
        description: "Failed to authenticate with the server",
        variant: "destructive"
      });
    });

    socketConnection.on('new_message', (messageData: Message) => {
      console.log('New message received:', messageData);
      setMessages(prev => {
        // Check if message already exists
        const exists = prev.some(msg => msg.id === messageData.id);
        if (exists) return prev;

        return [...prev, {
          ...messageData,
          isMe: messageData.senderId === currentUser?.id
        }];
      });

      // Update conversation last message
      setConversations(prev => prev.map(conv => {
        if (conv.id === messageData.conversationId) {
          return {
            ...conv,
            lastMessage: {
              senderId: messageData.senderId,
              content: messageData.content,
              timestamp: messageData.createdAt
            },
            unreadCount: messageData.senderId !== currentUser?.id ? conv.unreadCount + 1 : conv.unreadCount
          };
        }
        return conv;
      }));
    });

    socketConnection.on('user_typing', (data) => {
      console.log('User typing:', data);
      // Handle typing indicators here
    });

    socketConnection.on('messages_read', (data) => {
      console.log('Messages read:', data);
      // Handle read receipts here
    });

    socketConnection.on('error', (error) => {
      console.error('WebSocket error:', error);
      toast({
        title: "Connection Error",
        description: error.message || "WebSocket connection error",
        variant: "destructive"
      });
    });

    setSocket(socketConnection);

    return () => {
      socketConnection.disconnect();
    };
  }, [authToken, currentUser]);

  // Load conversations
  const loadConversations = async () => {
    try {
      const response = await fetch('/api/messages/conversations', {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setConversations(data.conversations);
      } else {
        console.error('Failed to load conversations');
      }
    } catch (error) {
      console.error('Error loading conversations:', error);
    } finally {
      setIsLoadingConversations(false);
    }
  };

  // Load messages for selected conversation
  const loadMessages = async (conversationId: string) => {
    if (!authToken) return;

    setIsLoadingMessages(true);
    try {
      const response = await fetch(`/api/messages/conversations/${conversationId}/messages`, {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        const messagesWithIsMe = data.messages.map((msg: Message) => ({
          ...msg,
          isMe: msg.senderId === currentUser?.id
        }));
        setMessages(messagesWithIsMe);
      } else {
        console.error('Failed to load messages');
      }
    } catch (error) {
      console.error('Error loading messages:', error);
    } finally {
      setIsLoadingMessages(false);
    }
  };

  // Load conversations when authenticated
  useEffect(() => {
    if (authToken && currentUser) {
      loadConversations();
    }
  }, [authToken, currentUser]);

  // Join conversation room when selected
  useEffect(() => {
    if (socket && selectedConversation && currentUser) {
      socket.emit('join_conversation', selectedConversation.id);
      loadMessages(selectedConversation.id);

      return () => {
        socket.emit('leave_conversation', selectedConversation.id);
      };
    }
  }, [socket, selectedConversation, currentUser]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation || !socket || !currentUser) return;

    setIsSendingMessage(true);

    try {
      socket.emit('send_message', {
        conversationId: selectedConversation.id,
        content: newMessage.trim(),
        messageType: 'text'
      });

      setNewMessage("");
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Send Failed",
        description: "Failed to send message. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSendingMessage(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const filteredConversations = conversations.filter(conv => {
    if (!searchQuery) return true;

    const conversationName = conv.isGroup && conv.name ? conv.name :
      conv.participants.find(p => p.id !== currentUser?.id)?.firstName + ' ' +
      conv.participants.find(p => p.id !== currentUser?.id)?.lastName;

    return conversationName?.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const getConversationDisplayName = (conversation: Conversation) => {
    if (conversation.isGroup && conversation.name) {
      return conversation.name;
    }

    // For direct messages, show the other participant's name
    const otherParticipant = conversation.participants.find(p => p.id !== currentUser?.id);
    return otherParticipant ? `${otherParticipant.firstName} ${otherParticipant.lastName}` : 'Unknown';
  };

  const getConversationAvatar = (conversation: Conversation) => {
    if (conversation.isGroup) {
      return conversation.avatar || '/placeholder.svg';
    }

    // For direct messages, show the other participant's avatar
    const otherParticipant = conversation.participants.find(p => p.id !== currentUser?.id);
    return otherParticipant?.profileImage || '/placeholder.svg';
  };

  const formatMessageTime = (timestamp: Date) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();

    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return date.toLocaleDateString();
  };

  if (!authToken || !currentUser) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-8rem)]">
          {/* Conversations Sidebar */}
          <div className="lg:col-span-1">
            <Card className="h-full shadow-workspace-lg border-0">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    Messages
                    {isConnected && (
                      <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                    )}
                  </CardTitle>
                  <Button variant="ghost" size="sm">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search conversations..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[calc(100vh-16rem)]">
                  {isLoadingConversations ? (
                    <div className="flex items-center justify-center p-4">
                      <Loader2 className="h-6 w-6 animate-spin" />
                    </div>
                  ) : (
                    <div className="space-y-1 p-3">
                      {filteredConversations.length === 0 ? (
                        <div className="text-center py-8">
                          <p className="text-muted-foreground">No conversations yet</p>
                          <p className="text-sm text-muted-foreground">Start a conversation to begin messaging</p>
                        </div>
                      ) : (
                        filteredConversations.map((conversation) => (
                          <div
                            key={conversation.id}
                            onClick={() => setSelectedConversation(conversation)}
                            className={`p-3 rounded-lg cursor-pointer transition-all duration-200 ${
                              selectedConversation?.id === conversation.id
                                ? "bg-primary/10 border border-primary/20"
                                : "hover:bg-muted/50"
                            }`}
                          >
                            <div className="flex items-start space-x-3">
                              <div className="relative">
                                <Avatar className="h-10 w-10">
                                  <AvatarImage src={getConversationAvatar(conversation)} />
                                  <AvatarFallback>
                                    {getConversationDisplayName(conversation)[0]}
                                  </AvatarFallback>
                                </Avatar>
                                {conversation.isGroup && (
                                  <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 bg-blue-500 border-2 border-background rounded-full flex items-center justify-center">
                                    <span className="text-xs text-white font-bold">G</span>
                                  </div>
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                  <h4 className="font-medium text-foreground truncate">
                                    {getConversationDisplayName(conversation)}
                                  </h4>
                                  <span className="text-xs text-muted-foreground">
                                    {conversation.lastMessage ?
                                      formatMessageTime(new Date(conversation.lastMessage.timestamp)) :
                                      formatMessageTime(new Date(conversation.createdAt))
                                    }
                                  </span>
                                </div>
                                <p className="text-sm text-muted-foreground mb-1 truncate">
                                  {conversation.isGroup ? 'Group Chat' : 'Direct Message'}
                                </p>
                                <div className="flex items-center justify-between">
                                  <p className="text-sm text-muted-foreground truncate flex-1">
                                    {conversation.lastMessage?.content || 'No messages yet'}
                                  </p>
                                  {conversation.unreadCount > 0 && (
                                    <Badge className="ml-2 h-5 min-w-5 text-xs">
                                      {conversation.unreadCount}
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </ScrollArea>
              </CardContent>
            </Card>
          </div>

          {/* Chat Area */}
          <div className="lg:col-span-3">
            {selectedConversation ? (
              <Card className="h-full shadow-workspace-lg border-0 flex flex-col">
                {/* Chat Header */}
                <CardHeader className="flex-shrink-0 border-b">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="relative">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={getConversationAvatar(selectedConversation)} />
                          <AvatarFallback>
                            {getConversationDisplayName(selectedConversation)[0]}
                          </AvatarFallback>
                        </Avatar>
                        {selectedConversation.isGroup && (
                          <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 bg-blue-500 border-2 border-background rounded-full flex items-center justify-center">
                            <span className="text-xs text-white font-bold">G</span>
                          </div>
                        )}
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground">
                          {getConversationDisplayName(selectedConversation)}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {selectedConversation.isGroup ? 'Group Chat' : 'Direct Message'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button variant="ghost" size="sm">
                        <Phone className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Video className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Info className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>

                {/* Messages */}
                <CardContent className="flex-1 p-0 overflow-hidden">
                  <ScrollArea className="h-full p-4">
                    {isLoadingMessages ? (
                      <div className="flex items-center justify-center h-full">
                        <Loader2 className="h-6 w-6 animate-spin" />
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {messages.length === 0 ? (
                          <div className="text-center py-8">
                            <p className="text-muted-foreground">No messages yet</p>
                            <p className="text-sm text-muted-foreground">Send a message to start the conversation</p>
                          </div>
                        ) : (
                          messages.map((message) => (
                            <div
                              key={message.id}
                              className={`flex ${message.isMe ? "justify-end" : "justify-start"}`}
                            >
                              <div className={`flex items-end space-x-2 max-w-xs lg:max-w-md ${message.isMe ? "flex-row-reverse space-x-reverse" : ""}`}>
                                {!message.isMe && (
                                  <Avatar className="h-6 w-6">
                                    <AvatarImage src={message.sender?.profileImage || getConversationAvatar(selectedConversation)} />
                                    <AvatarFallback className="text-xs">
                                      {message.sender?.firstName[0] || getConversationDisplayName(selectedConversation)[0]}
                                    </AvatarFallback>
                                  </Avatar>
                                )}
                                <div className={`px-4 py-2 rounded-2xl ${
                                  message.isMe
                                    ? "bg-primary text-primary-foreground"
                                    : "bg-muted text-foreground"
                                }`}>
                                  <p className="text-sm">{message.content}</p>
                                  <p className="text-xs opacity-70 mt-1">
                                    {formatMessageTime(new Date(message.createdAt))}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                        <div ref={messagesEndRef} />
                      </div>
                    )}
                  </ScrollArea>
                </CardContent>

                {/* Message Input */}
                <div className="flex-shrink-0 border-t p-4">
                  <div className="flex items-center space-x-2">
                    <Button variant="ghost" size="sm">
                      <Paperclip className="h-4 w-4" />
                    </Button>
                    <div className="flex-1 relative">
                      <Input
                        placeholder="Type a message..."
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyPress={handleKeyPress}
                        className="pr-10"
                        disabled={isSendingMessage}
                      />
                      <Button variant="ghost" size="sm" className="absolute right-1 top-1/2 -translate-y-1/2">
                        <Smile className="h-4 w-4" />
                      </Button>
                    </div>
                    <Button
                      onClick={handleSendMessage}
                      disabled={!newMessage.trim() || isSendingMessage}
                      variant="workspace"
                      size="sm"
                    >
                      {isSendingMessage ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </Card>
            ) : (
              <Card className="h-full shadow-workspace-lg border-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                    <Send className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Select a conversation</h3>
                  <p className="text-muted-foreground">Choose a conversation from the sidebar to start messaging</p>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
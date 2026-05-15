import ChatMessage from '../models/ChatMessage.js';

export const saveMessage = async (req, res) => {
  try {
    const { role, content } = req.body;
    const newMessage = await ChatMessage.create({ role, content });
    res.status(201).json(newMessage);
  } catch (error) {
    console.error('Error saving chat message:', error);
    res.status(500).json({ message: 'Failed to save chat message', error: error.message });
  }
};

export const saveMessages = async (req, res) => {
  try {
    const messages = req.body; // Array of {role, content}
    const newMessages = await ChatMessage.insertMany(messages);
    res.status(201).json(newMessages);
  } catch (error) {
    console.error('Error saving chat messages:', error);
    res.status(500).json({ message: 'Failed to save chat messages', error: error.message });
  }
};

export const getChatHistory = async (req, res) => {
  try {
    // Get last 50 messages, sorted by oldest first to maintain conversation flow
    const messages = await ChatMessage.find()
      .sort({ createdAt: -1 })
      .limit(50);
      
    // Reverse to chronological order
    res.status(200).json(messages.reverse());
  } catch (error) {
    console.error('Error fetching chat history:', error);
    res.status(500).json({ message: 'Failed to fetch chat history', error: error.message });
  }
};

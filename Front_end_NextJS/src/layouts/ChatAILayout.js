// src/layouts/ChatAILayout.jsx
import React, { useState, useEffect } from 'react';
import ChatAIView from '../page/chatAI/ChatAIView';
import '../css/ChatAILayout.css';

const ChatAILayout = () => {
  const [isChatOpen, setIsChatOpen] = useState(false);

  const toggleChat = () => {
    setIsChatOpen(!isChatOpen);
  };

  // Ngăn chặn scroll body khi chat mở
  useEffect(() => {
    if (isChatOpen) {
      // Lưu vị trí scroll hiện tại
      const scrollY = window.scrollY;
      
      // Thêm class để chặn scroll body
      document.body.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = '100%';
      
      return () => {
        // Khôi phục scroll body khi chat đóng
        document.body.style.overflow = '';
        document.body.style.position = '';
        document.body.style.top = '';
        document.body.style.width = '';
        window.scrollTo(0, scrollY);
      };
    }
  }, [isChatOpen]);

  // Ngăn chặn event bubbling từ chat window
  const handleChatClick = (e) => {
    e.stopPropagation();
  };

  return (
    <div className="chat-ai-layout">
      {/* Overlay để chặn interaction với nền khi chat mở */}
      <div 
        className={`chat-overlay ${isChatOpen ? 'active' : ''}`}
        onClick={toggleChat}
      />
      
      {/* Chat Toggle Button */}
      <button 
        className={`chat-toggle-btn ${isChatOpen ? 'active' : ''}`}
        onClick={toggleChat}
        aria-label={isChatOpen ? "Đóng chat AI" : "Mở chat AI"}
      >
        {isChatOpen ? '✕' : '🤖'}
      </button>

      {/* Chat Window */}
      <div 
        className={`chat-window ${isChatOpen ? 'open' : ''}`}
        onClick={handleChatClick}
        role="dialog"
        aria-modal="true"
        aria-labelledby="chat-title"
      >
        <div className="chat-header">
          <div className="chat-title" id="chat-title">
            <span className="ai-icon">🤖</span>
            <h3>AI Shopping Assistant</h3>
            <span className="typing-indicator">Đang nhập...</span>
          </div>
          <button 
            className="close-chat" 
            onClick={toggleChat}
            aria-label="Đóng chat"
          >
            ✕
          </button>
        </div>
        
        <div className="chat-content">
          {/* Render ChatAIView trực tiếp */}
          <ChatAIView isOpen={isChatOpen} />
        </div>
      </div>
    </div>
  );
};

export default ChatAILayout;
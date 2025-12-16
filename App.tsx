import { useState, useRef, useEffect } from 'react';
import './App.css';

// Типы
type User = {
  id: string;
  name: string;
  isOnline: boolean;
};

type Message = {
  id: string;
  text: string;
  senderId: string;
  recipientId: string;
  chatId: string;
  time: string;
};

type Chat = {
  id: string;
  userId: string;
  userName: string;
  lastMessage: string;
  lastTime: string;
  isOnline: boolean;
};

// Данные
const me: User = { id: "me", name: "Вы", isOnline: true };
const users: User[] = [
  { id: "1", name: "Володя", isOnline: true },
  { id: "2", name: "Мария", isOnline: false },
  { id: "3", name: "Алексей", isOnline: true },
  { id: "4", name: "Екатерина", isOnline: true },
  { id: "5", name: "Дмитрий", isOnline: false }
];

function App() {
  const [chats, setChats] = useState<Chat[]>([
    { id: "chat1", userId: "1", userName: "Володя", lastMessage: "Привет! Как дела?", lastTime: "12:40", isOnline: true },
    { id: "chat2", userId: "2", userName: "Мария", lastMessage: "Жду твоего ответа", lastTime: "11:20", isOnline: false },
    { id: "chat3", userId: "3", userName: "Алексей", lastMessage: "сооооооооооон", lastTime: "10:15", isOnline: true }
  ]);

  const [messages, setMessages] = useState<Message[]>([
    { id: "1", text: "Привет! Как дела?", senderId: "1", recipientId: "me", chatId: "chat1", time: "12:40" },
    { id: "2", text: "Привет! Всё отлично!", senderId: "me", recipientId: "1", chatId: "chat1", time: "12:41" },
  ]);

  const [activeChatId, setActiveChatId] = useState("chat1");
  const [newMessage, setNewMessage] = useState("");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Получение данных
  const activeChat = chats.find(chat => chat.id === activeChatId);
  const recipient = users.find(user => user.id === activeChat?.userId);
  const chatMessages = messages.filter(msg => msg.chatId === activeChatId);
  const availableUsers = users.filter(user => 
    !chats.some(chat => chat.userId === user.id) && user.id !== me.id
  );

  // Автопрокрутка
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  // Функции
  const sendMessage = () => {
    if (!newMessage.trim() || !activeChat || !recipient) return;
    
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const message: Message = {
      id: Date.now().toString(),
      text: newMessage,
      senderId: me.id,
      recipientId: recipient.id,
      chatId: activeChatId,
      time
    };

    setMessages(prev => [...prev, message]);
    setChats(prev => prev.map(chat => 
      chat.id === activeChatId 
        ? { ...chat, lastMessage: newMessage, lastTime: time }
        : chat
    ));
    setNewMessage("");
  };

  const createChat = (userId: string) => {
    const existingChat = chats.find(chat => chat.userId === userId);
    if (existingChat) {
      setActiveChatId(existingChat.id);
      setShowModal(false);
      return;
    }

    const user = users.find(u => u.id === userId);
    if (!user) return;

    const newChat: Chat = {
      id: `chat_${Date.now()}`,
      userId: user.id,
      userName: user.name,
      lastMessage: "Новый чат",
      lastTime: "только что",
      isOnline: user.isOnline
    };

    setChats(prev => [...prev, newChat]);
    setActiveChatId(newChat.id);
    setShowModal(false);
  };

  const deleteChat = (chatId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setChats(prev => prev.filter(chat => chat.id !== chatId));
    setMessages(prev => prev.filter(msg => msg.chatId !== chatId));
    
    if (chatId === activeChatId && chats.length > 1) {
      setActiveChatId(chats.filter(chat => chat.id !== chatId)[0].id);
    }
  };

  const filteredChats = chats.filter(chat => 
    chat.userName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="app">
      {/* Левая панель */}
      <div className="chats-sidebar">
        <div className="poisk">
          <input 
            type="text" 
            placeholder="Поиск..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="chats-list">
          {filteredChats.map(chat => (
            <div 
              key={chat.id}
              className={`chat-item ${activeChatId === chat.id ? 'active' : ''}`}
              onClick={() => setActiveChatId(chat.id)}
            >
              <div className="chat-avatar">
                <div className={`status ${chat.isOnline ? 'online' : 'offline'}`}></div>
              </div>
              <div>
                <div className="chat-name">{chat.userName}</div>
                <div className="last-message">{chat.lastMessage}</div>
              </div>
              <div className="chat-time">{chat.lastTime}</div>
              <button 
                className="delete-btn"
                onClick={(e) => deleteChat(chat.id, e)}
              >
                ×
              </button>
            </div>
          ))}
        </div>

        <button className="new-chat-btn" onClick={() => setShowModal(true)}>
          Новый чат
        </button>

        {showModal && (
          <div className="modal">
            <div className="modal-header">
              <h3>Выберите собеседника</h3>
              <button onClick={() => setShowModal(false)}>×</button>
            </div>
            <div className="modal-users">
              {availableUsers.map(user => (
                <div 
                  key={user.id}
                  className="modal-user"
                  onClick={() => createChat(user.id)}
                >
                  <div className={`status ${user.isOnline ? 'online' : 'offline'}`}></div>
                  <div>
                    <div className="user-name">{user.name}</div>
                    <div className="user-status">{user.isOnline ? 'online' : 'offline'}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Правая панель */}
      <div className="chat-main">
        {activeChat && recipient ? (
          <>
            <div className="chat-header">
              <div className="user-info">
                <div className={`status ${recipient.isOnline ? 'online' : 'offline'}`}></div>
                <div>
                  <div className="user-name">{recipient.name}</div>
                  <div className="user-status">{recipient.isOnline ? 'в сети' : 'не в сети'}</div>
                </div>
              </div>
            </div>

            <div className="messages-area">
              {chatMessages.map(msg => (
                <div 
                  key={msg.id}
                  className={`message ${msg.senderId === me.id ? 'sent' : 'received'}`}
                >
                  <div className="message-bubble">
                    <div className="message-text">{msg.text}</div>
                    <div className="message-time">{msg.time}</div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <div className="input-panel">
              <input 
                type="text" 
                placeholder="Введите сообщение..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
              />
              <button onClick={sendMessage} disabled={!newMessage.trim()}>
                Отправить
              </button>
            </div>
          </>
        ) : (
          <div className="no-chat">Выберите чат</div>
        )}
      </div>
    </div>
  );
}

export default App;
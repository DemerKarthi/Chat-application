import { useState } from 'react'
import { socket } from '../Socket';
import "../styles/chat.css";

const MessageInput = ({ chat }) => {
    const [text, setText] = useState('');

    const [typing, setTyping] = useState(false);
    let typingTimeout = null;

    const handleTyping = (e) => {
        setText(e.target.value);

        if (!typing) {
            socket.emit('typing', { conversationId: chat.conversationId });
            setTyping(true);
        }

        clearTimeout(typingTimeout);

        typingTimeout = setTimeout(() => {
            socket.emit('stopTyping', { conversationId: chat.conversationId });
            setTyping(false);
        }, 1500);
    }

    const sendMessage = () => {
        if (!text || !chat) return;

        socket.emit('sendMessage', {
            conversationId: chat.conversationId,
            content: text
        });
        setText('');
    }
    return (
        <div className="input-area">
            <input type="text" value={text} onChange={handleTyping} className="input-box" placeholder="Type a message..." />
            <button onClick={sendMessage} className="send-btn">Send</button>
        </div>
    )
}

export default MessageInput
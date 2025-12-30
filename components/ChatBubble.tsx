
import React from 'react';
import { ChatMessage } from '../types';

interface ChatBubbleProps {
  message: ChatMessage;
}

const ChatBubble: React.FC<ChatBubbleProps> = ({ message }) => {
  const isDias = message.sender.toLowerCase().includes('dias');
  const isNena = message.sender.toLowerCase().includes('nena');

  // Posicionamento: Dias à direita, Nena ou outros à esquerda
  const alignRight = isDias;

  return (
    <div className={`flex w-full mb-3 ${alignRight ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex flex-col max-w-[85%] ${alignRight ? 'items-end' : 'items-start'}`}>
        <div className={`px-4 py-2 rounded-2xl text-sm shadow-md relative ${
          isDias 
            ? 'bg-[#005c4b] text-[#e9edef] rounded-tr-none' 
            : isNena 
              ? 'bg-[#374151] text-[#e9edef] rounded-tl-none'
              : 'bg-[#202c33] text-[#e9edef] rounded-tl-none'
        }`}>
          <div className={`font-bold text-[10px] mb-1 opacity-80 ${isDias ? 'text-[#00a884]' : 'text-gray-400'}`}>
            {message.sender}
          </div>
          <div className="whitespace-pre-wrap leading-relaxed">{message.content}</div>
          <div className="text-[9px] text-gray-500 text-right mt-1">
            {message.date.toLocaleDateString()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatBubble;

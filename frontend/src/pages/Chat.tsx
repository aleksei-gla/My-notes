import { useState } from 'react';
import { Card } from '@/components/common/Card';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { Send, MessageSquare } from 'lucide-react';
import { formatRelativeTime } from '@/utils/format';

export const Chat = () => {
  const [message, setMessage] = useState('');

  // Mock data - replace with actual API calls
  const conversations = [
    { id: '1', name: 'ABC Parts Shop', lastMessage: 'We have the part available', time: new Date() },
    { id: '2', name: 'XYZ Wreckers', lastMessage: 'Price: $250', time: new Date() },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
      {/* Conversations List */}
      <Card className="overflow-y-auto">
        <h2 className="text-lg font-semibold mb-4">Conversations</h2>
        <div className="space-y-2">
          {conversations.map((conv) => (
            <div
              key={conv.id}
              className="p-3 border rounded-lg hover:bg-gray-50 cursor-pointer"
            >
              <p className="font-semibold">{conv.name}</p>
              <p className="text-sm text-gray-600 truncate">{conv.lastMessage}</p>
              <p className="text-xs text-gray-500 mt-1">{formatRelativeTime(conv.time)}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Chat Window */}
      <div className="lg:col-span-2 flex flex-col">
        <Card className="flex-1 flex flex-col">
          <div className="border-b pb-4 mb-4">
            <h2 className="text-lg font-semibold">ABC Parts Shop</h2>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto space-y-4 mb-4">
            <div className="flex justify-start">
              <div className="bg-gray-100 rounded-lg p-3 max-w-[70%]">
                <p>Hello, we have the front bumper you're looking for.</p>
                <p className="text-xs text-gray-500 mt-1">{formatRelativeTime(new Date())}</p>
              </div>
            </div>
            <div className="flex justify-end">
              <div className="bg-primary-600 text-white rounded-lg p-3 max-w-[70%]">
                <p>Great! What's the price?</p>
                <p className="text-xs text-primary-100 mt-1">{formatRelativeTime(new Date())}</p>
              </div>
            </div>
          </div>

          {/* Message Input */}
          <div className="flex gap-2">
            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type a message..."
              onKeyPress={(e) => {
                if (e.key === 'Enter' && message.trim()) {
                  // Send message
                  setMessage('');
                }
              }}
            />
            <Button>
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};

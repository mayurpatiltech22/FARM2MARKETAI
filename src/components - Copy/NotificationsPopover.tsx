import { useState } from 'react';
import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { useAuth } from '@/contexts/AuthContext';

// Mock notifications for the SIH demo scenario
const MOCK_NOTIFICATIONS = [
  {
    id: 1,
    title: "New Offer Received",
    message: "ABC Foods has offered ₹2400/qtl for your Onion Lot.",
    time: "2 mins ago",
    read: false,
    type: "farmer"
  },
  {
    id: 2,
    title: "AI Match Found",
    message: "A new crop lot matches your requirement for Grade A Tomato.",
    time: "1 hour ago",
    read: false,
    type: "buyer"
  }
];

export function NotificationsPopover() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);

  if (!user) return null;

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-red-600"></span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <div className="flex justify-between items-center p-4 border-b">
          <h4 className="font-semibold">Notifications</h4>
          {unreadCount > 0 && (
            <Button variant="ghost" size="sm" onClick={markAllAsRead} className="h-auto p-0 text-xs text-primary">
              Mark all as read
            </Button>
          )}
        </div>
        <div className="max-h-80 overflow-y-auto">
          {notifications.map((notif) => (
            <div key={notif.id} className={`p-4 border-b last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors ${!notif.read ? 'bg-primary/5 dark:bg-primary/10' : ''}`}>
              <h5 className="font-medium text-sm">{notif.title}</h5>
              <p className="text-xs text-slate-500 mt-1">{notif.message}</p>
              <span className="text-[10px] text-slate-400 mt-2 block">{notif.time}</span>
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

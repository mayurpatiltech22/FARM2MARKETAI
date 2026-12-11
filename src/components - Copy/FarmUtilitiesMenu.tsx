import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Cloud, 
  Truck, 
  Warehouse, 
  Scroll, 
  ChevronDown, 
  ChevronUp,
  Menu,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface UtilityItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  description: string;
  path: string;
  badge?: string;
}

const utilityItems: UtilityItem[] = [
  {
    id: 'weather',
    label: 'Weather Forecast',
    icon: <Cloud className="h-5 w-5" />,
    description: 'Real-time weather data and alerts',
    path: '/weather',
    badge: 'Live'
  },
  {
    id: 'equipment',
    label: 'Logistics Hub',
    icon: <Truck className="h-5 w-5" />,
    description: 'Book transport for commodities',
    path: '/equipment',
  },
  {
    id: 'labor',
    label: 'Warehousing',
    icon: <Warehouse className="h-5 w-5" />,
    description: 'Find secure storage facilities',
    path: '/labor',
  },
  {
    id: 'schemes',
    label: 'Government Schemes',
    icon: <Scroll className="h-5 w-5" />,
    description: 'Subsidies and benefits for farmers',
    path: '/schemes',
  },
];

interface FarmUtilitiesMenuProps {
  variant?: 'header' | 'sidebar' | 'floating';
  orientation?: 'horizontal' | 'vertical';
}

export const FarmUtilitiesMenu = ({ 
  variant = 'header', 
  orientation = 'horizontal' 
}: FarmUtilitiesMenuProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  if (variant === 'header') {
    return (
      <div className="relative">
        <Button
          variant={isOpen ? 'secondary' : 'ghost'}
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2"
        >
          <Menu className="h-4 w-4" />
          <span>Farm Utilities</span>
          {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </Button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="absolute top-full left-0 mt-2 w-80 bg-background border rounded-lg shadow-lg z-50"
            >
              <Card>
                <CardContent className="p-2">
                  <div className="space-y-1">
                    {utilityItems.map((item) => (
                      <Link
                        key={item.id}
                        to={item.path}
                        onClick={() => setIsOpen(false)}
                        className="block"
                      >
                        <Button
                          variant={isActive(item.path) ? 'secondary' : 'ghost'}
                          className="w-full justify-start gap-3 h-auto py-3"
                        >
                          <div className="flex items-center gap-3 flex-1">
                            <div className={`p-2 rounded-lg ${
                              isActive(item.path) ? 'bg-primary/10 text-primary' : 'bg-muted'
                            }`}>
                              {item.icon}
                            </div>
                            <div className="text-left flex-1">
                              <div className="flex items-center gap-2">
                                <span className="font-medium">{item.label}</span>
                                {item.badge && (
                                  <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                                    {item.badge}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-muted-foreground">{item.description}</p>
                            </div>
                          </div>
                        </Button>
                      </Link>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  if (variant === 'sidebar') {
    return (
      <div className="space-y-2">
        <Button
          variant="ghost"
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full justify-between"
        >
          <div className="flex items-center gap-2">
            <Menu className="h-4 w-4" />
            <span>Farm Utilities</span>
          </div>
          {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </Button>

        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <div className="space-y-1 pl-4 border-l-2 border-border">
                {utilityItems.map((item) => (
                  <Link key={item.id} to={item.path}>
                    <Button
                      variant={isActive(item.path) ? 'secondary' : 'ghost'}
                      className="w-full justify-start gap-2"
                    >
                      {item.icon}
                      <span className="flex-1 text-left">{item.label}</span>
                      {item.badge && (
                        <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                          {item.badge}
                        </span>
                      )}
                    </Button>
                  </Link>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // Floating variant for mobile
  return (
    <div className="fixed bottom-4 right-4 z-50">
      <Button
        size="lg"
        onClick={() => setIsOpen(!isOpen)}
        className="rounded-full shadow-lg"
      >
        {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            className="absolute bottom-16 right-0 w-72"
          >
            <Card>
              <CardContent className="p-2">
                <div className="space-y-1">
                  {utilityItems.map((item) => (
                    <Link
                      key={item.id}
                      to={item.path}
                      onClick={() => setIsOpen(false)}
                      className="block"
                    >
                      <Button
                        variant={isActive(item.path) ? 'secondary' : 'ghost'}
                        className="w-full justify-start gap-3 h-auto py-3"
                      >
                        <div className={`p-2 rounded-lg ${
                          isActive(item.path) ? 'bg-primary/10 text-primary' : 'bg-muted'
                        }`}>
                          {item.icon}
                        </div>
                        <div className="text-left flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{item.label}</span>
                            {item.badge && (
                              <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                                {item.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground">{item.description}</p>
                        </div>
                      </Button>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FarmUtilitiesMenu;
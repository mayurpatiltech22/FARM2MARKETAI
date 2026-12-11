import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Sprout, Menu, ShoppingCart, User, LogOut } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { LanguageSelector } from "@/components/LanguageSelector";
import { NotificationsPopover } from "@/components/NotificationsPopover";

export const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, signOut } = useAuth();
  const { totalItems } = useCart();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const isHomePage = location.pathname === '/';

  const scrollToSection = (id: string) => {
    if (!isHomePage) {
      navigate('/');
      setTimeout(() => {
        const element = document.getElementById(id);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    } else {
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
    setMobileMenuOpen(false);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-lg bg-gradient-primary flex items-center justify-center">
            <Sprout className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-bold text-lg">KrishiConnect</h1>
            <p className="text-xs text-muted-foreground">Maharashtra Agriculture</p>
          </div>
        </Link>
        
        <nav className="hidden md:flex items-center gap-6">
          <Link to="/auctions" className="text-sm font-bold text-amber-600 hover:text-amber-700 transition-colors flex items-center gap-1 border border-amber-500/50 bg-amber-500/10 px-2 py-1 rounded-full">
            🔨 Live e-Auctions
          </Link>
          <Link to="/dashboard" className="text-sm font-bold text-primary hover:text-primary/80 transition-colors flex items-center gap-1">
            🤖 AI Advisor
          </Link>
          <Link to="/crop-lots" className="text-sm font-medium hover:text-primary transition-colors">B2B Marketplace</Link>
          <Link to="/buyer-requirements" className="text-sm font-medium hover:text-primary transition-colors">Buyer Requirements</Link>
          <Link to="/transactions" className="text-sm font-medium hover:text-primary transition-colors">Transactions</Link>
          <Link to="/market-prices" className="text-sm font-medium hover:text-primary transition-colors">{t('nav.market')}</Link>
          
          <LanguageSelector />
          
          {user ? (
            <div className="flex items-center gap-4">
              <NotificationsPopover />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    <User className="h-4 w-4 mr-2" />
                    Account
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={handleSignOut}>
                    <LogOut className="h-4 w-4 mr-2" />
                    {t('nav.logout')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : (
            <Button variant="default" size="sm" className="bg-gradient-primary" asChild>
              <Link to="/auth">Sign In</Link>
            </Button>
          )}
        </nav>
        
        <div className="flex items-center gap-2 md:hidden">
          {user && <NotificationsPopover />}
          <Link to="/cart" className="relative">
            <Button variant="ghost" size="icon">
              <ShoppingCart className="h-5 w-5" />
              {totalItems > 0 && (
                <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs">
                  {totalItems}
                </Badge>
              )}
            </Button>
          </Link>
          
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px]">
              <div className="flex justify-end mt-4">
                <LanguageSelector />
              </div>
              <nav className="flex flex-col gap-4 mt-4">
                <Link to="/auctions" onClick={() => setMobileMenuOpen(false)} className="text-lg font-bold text-amber-600 hover:text-amber-700 transition-colors flex items-center gap-2 border border-amber-500/50 bg-amber-500/10 px-3 py-2 rounded-xl">
                  🔨 Live e-Auctions
                </Link>
                <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)} className="text-lg font-bold text-primary hover:text-primary/80 transition-colors flex items-center gap-2">
                  🤖 AI Advisor
                </Link>
                <Link to="/crop-lots" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium hover:text-primary transition-colors">B2B Marketplace</Link>
                <Link to="/buyer-requirements" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium hover:text-primary transition-colors">Buyer Requirements</Link>
                <Link to="/transactions" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium hover:text-primary transition-colors">Transactions</Link>
                <Link to="/market-prices" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium hover:text-primary transition-colors">{t('nav.market')}</Link>
                
                {user ? (
                  <>
                    <Button variant="outline" onClick={handleSignOut}>
                      <LogOut className="h-4 w-4 mr-2" />
                      {t('nav.logout')}
                    </Button>
                  </>
                ) : (
                  <Button variant="default" className="bg-gradient-primary mt-4" asChild>
                    <Link to="/auth" onClick={() => setMobileMenuOpen(false)}>{t('nav.login')}</Link>
                  </Button>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
};

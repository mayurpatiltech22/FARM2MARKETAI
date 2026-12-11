import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { CartProvider } from "@/contexts/CartContext";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Cart from "./pages/Cart";
import Orders from "./pages/Orders";
import MarketPricesPage from "./pages/MarketPricesPage";
import CropLots from "./pages/CropLots";
import Transactions from "./pages/Transactions";
import FarmerDashboard from "./pages/FarmerDashboard";
import LiveAuctionsPage from "./pages/LiveAuctionsPage";
import NotFound from "./pages/NotFound";
import BuyerRequirements from "./pages/BuyerRequirements";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <CartProvider>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/market-prices" element={<MarketPricesPage />} />
              <Route path="/crop-lots" element={<CropLots />} />
              <Route path="/auctions" element={<LiveAuctionsPage />} />
              <Route path="/transactions" element={<Transactions />} />
              <Route path="/dashboard" element={<FarmerDashboard />} />
              <Route path="/buyer-requirements" element={<BuyerRequirements />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </CartProvider>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

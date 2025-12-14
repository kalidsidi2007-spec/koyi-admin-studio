import { motion } from 'framer-motion';
import { Gem, Heart, Sparkles, ShoppingBag } from 'lucide-react';
import { useGame } from '@/contexts/GameContext';
import { GameHeader } from '@/user/components/GameHeader';
import { BottomTabBar } from '@/user/components/BottomTabBar';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

const SHOP_ITEMS = [
  {
    id: 'lives-5',
    name: '5 Vies',
    description: 'Recharge complète',
    price: 10,
    icon: Heart,
    color: 'bg-red-500',
  },
  {
    id: 'avatar-crown',
    name: 'Couronne dorée',
    description: 'Pour ton avatar',
    price: 50,
    icon: Sparkles,
    color: 'bg-yellow-500',
  },
  {
    id: 'avatar-cape',
    name: 'Cape royale',
    description: 'Style unique',
    price: 75,
    icon: ShoppingBag,
    color: 'bg-purple-500',
  },
];

const GEM_PACKS = [
  { id: 'gems-50', amount: 50, price: '0.99€', bonus: 0 },
  { id: 'gems-150', amount: 150, price: '2.49€', bonus: 15 },
  { id: 'gems-500', amount: 500, price: '6.99€', bonus: 75 },
];

export default function ShopPage() {
  const { gems, spendGems, addGems, refillLives } = useGame();

  const handlePurchase = (item: typeof SHOP_ITEMS[0]) => {
    if (gems >= item.price) {
      if (item.id === 'lives-5') {
        refillLives();
      }
      spendGems(item.price);
      toast.success(`${item.name} acheté !`);
    } else {
      toast.error('Pas assez de gemmes !');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-background">
      <GameHeader />
      
      <div className="pt-20 px-4 pb-28 overflow-y-auto" style={{ minHeight: 'calc(100vh - 70px)' }}>
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6"
        >
          <h1 className="text-2xl font-bold text-foreground flex items-center justify-center gap-2">
            <Gem className="w-6 h-6 text-blue-500" />
            Boutique
          </h1>
          <div className="flex items-center justify-center gap-2 mt-2">
            <span className="text-lg">💎</span>
            <span className="text-xl font-bold text-blue-600">{gems}</span>
            <span className="text-muted-foreground">gemmes</span>
          </div>
        </motion.div>

        {/* Shop Items */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <h2 className="font-bold text-foreground mb-3">Articles</h2>
          <div className="space-y-3">
            {SHOP_ITEMS.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + index * 0.1 }}
                className="bg-card rounded-2xl p-4 border shadow-sm flex items-center gap-4"
              >
                <div className={`w-12 h-12 ${item.color} rounded-xl flex items-center justify-center`}>
                  <item.icon className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold">{item.name}</h3>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </div>
                <Button
                  onClick={() => handlePurchase(item)}
                  disabled={gems < item.price}
                  size="sm"
                  className="bg-blue-500 hover:bg-blue-600"
                >
                  <Gem className="w-4 h-4 mr-1" />
                  {item.price}
                </Button>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Gem Packs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h2 className="font-bold text-foreground mb-3">Acheter des gemmes</h2>
          <div className="grid grid-cols-3 gap-3">
            {GEM_PACKS.map((pack, index) => (
              <motion.div
                key={pack.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + index * 0.1 }}
                whileTap={{ scale: 0.95 }}
                className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-4 text-white text-center cursor-pointer relative overflow-hidden"
              >
                {pack.bonus > 0 && (
                  <div className="absolute top-0 right-0 bg-accent text-accent-foreground text-xs font-bold px-2 py-0.5 rounded-bl-lg">
                    +{pack.bonus}
                  </div>
                )}
                <Gem className="w-8 h-8 mx-auto mb-2" />
                <p className="text-xl font-bold">{pack.amount}</p>
                <p className="text-sm opacity-80">{pack.price}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      <BottomTabBar />
    </div>
  );
}

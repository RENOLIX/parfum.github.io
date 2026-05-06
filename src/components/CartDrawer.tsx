import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCart } from "@/hooks/use-cart";
import { formatDzd } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export default function CartDrawer() {
  const { items, isOpen, closeCart, removeItem, updateQuantity, total } = useCart();
  const navigate = useNavigate();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.35, ease: "easeInOut" }}
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-border bg-background"
          >
            <div className="flex items-center justify-between border-b border-border px-8 py-6">
              <div>
                <h2 className="font-serif text-xl uppercase tracking-widest">Votre Panier</h2>
                {items.length > 0 && (
                  <p className="mt-1 text-xs tracking-wider text-muted-foreground">
                    {items.length} article{items.length > 1 ? "s" : ""}
                  </p>
                )}
              </div>
              <button onClick={closeCart} className="cursor-pointer transition-opacity hover:opacity-60">
                <X size={20} strokeWidth={1.5} />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto px-8 py-6">
              <AnimatePresence>
                {items.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex h-64 flex-col items-center justify-center gap-4 text-muted-foreground"
                  >
                    <ShoppingBag size={40} strokeWidth={1} />
                    <p className="text-sm uppercase tracking-widest">Panier vide</p>
                    <button
                      onClick={() => {
                        closeCart();
                        navigate("/collection");
                      }}
                      className="mt-2 cursor-pointer text-xs uppercase tracking-[0.2em] underline underline-offset-4 transition-opacity hover:opacity-70"
                    >
                      Explorer la collection
                    </button>
                  </motion.div>
                ) : (
                  items.map((item) => (
                    <motion.div
                      key={item.productId}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 30 }}
                      className="flex gap-4"
                    >
                      <div className="h-24 w-20 flex-shrink-0 overflow-hidden bg-secondary">
                        <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                      </div>
                      <div className="flex flex-1 flex-col justify-between">
                        <div>
                          <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                            {item.brand}
                          </p>
                          <p className="mt-0.5 font-serif text-base">{item.name}</p>
                          <p className="mt-0.5 text-xs text-muted-foreground">{item.size}</p>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3 border border-border">
                            <button
                              onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                              className="cursor-pointer px-2 py-1 transition-colors hover:bg-secondary"
                            >
                              <Minus size={12} />
                            </button>
                            <span className="w-4 text-center text-sm">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                              className="cursor-pointer px-2 py-1 transition-colors hover:bg-secondary"
                            >
                              <Plus size={12} />
                            </button>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="text-sm font-light">{formatDzd(item.price * item.quantity)}</span>
                            <button
                              onClick={() => removeItem(item.productId)}
                              className="cursor-pointer text-muted-foreground transition-colors hover:text-destructive"
                            >
                              <Trash2 size={14} strokeWidth={1.5} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>

            {items.length > 0 && (
              <div className="space-y-4 border-t border-border px-8 py-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Total</span>
                  <span className="font-serif text-2xl">{formatDzd(total())}</span>
                </div>
                <p className="text-xs tracking-wide text-muted-foreground">
                  Livraison offerte dès {formatDzd(15000)} d'achat
                </p>
                <Button
                  className="w-full py-6 text-xs uppercase tracking-[0.2em]"
                  onClick={() => {
                    closeCart();
                    navigate("/checkout");
                  }}
                >
                  Commander
                </Button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

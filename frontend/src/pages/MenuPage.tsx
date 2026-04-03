import { useState, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useCategories, useProducts, useCreateOrder, useTables } from '@/hooks/useData';
import { useCartStore } from '@/stores/cartStore';
import { useAuthStore } from '@/stores/authStore';
import { useUIStore } from '@/stores/uiStore';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import { PageLoader } from '@/components/ui/Spinner';
import { formatCurrency } from '@/lib/utils';
import { ShoppingCart, Plus, Minus, Trash2, X, Send } from 'lucide-react';
import type { Product, ProductVariant, SelectedCustomization } from '@/types';

export default function MenuPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { data: categories, isLoading: catLoading } = useCategories();
  const { data: products, isLoading: prodLoading } = useProducts();
  const { data: tables } = useTables();
  const createOrder = useCreateOrder();
  const addToast = useUIStore((s) => s.addToast);
  const cart = useCartStore();
  const user = useAuthStore((s) => s.user);

  const [activeCat, setActiveCat] = useState<string | null>(null);
  const [customizing, setCustomizing] = useState<Product | null>(null);
  const [selVariant, setSelVariant] = useState<ProductVariant | undefined>();
  const [selCustomizations, setSelCustomizations] = useState<SelectedCustomization[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  // Set table from URL
  const tableId = params.get('table') ?? cart.tableId;
  if (tableId && tableId !== cart.tableId) cart.setTable(tableId);

  const currentTable = tables?.find((t) => t.id === tableId);

  const filtered = useMemo(() => {
    if (!products) return [];
    if (!activeCat) return products.filter((p) => p.isActive);
    return products.filter((p) => p.isActive && p.categoryId === activeCat);
  }, [products, activeCat]);

  if (catLoading || prodLoading) return <PageLoader message="Loading menu..." />;

  function openCustomizer(product: Product) {
    setCustomizing(product);
    setSelVariant(product.variants?.find((v) => v.isDefault));
    setSelCustomizations([]);
  }

  function addToCart() {
    if (!customizing) return;
    cart.addItem(customizing, selVariant, selCustomizations);
    setCustomizing(null);
    addToast({ type: 'success', message: `${customizing.name} added to cart` });
  }

  function quickAdd(product: Product) {
    const defaultVariant = product.variants?.find((v) => v.isDefault);
    if (product.customizations && product.customizations.length > 0) {
      openCustomizer(product);
    } else {
      cart.addItem(product, defaultVariant);
      addToast({ type: 'success', message: `${product.name} added` });
    }
  }

  async function submitOrder() {
    if (cart.items.length === 0) {
      addToast({ type: 'warning', message: 'Cart is empty' });
      return;
    }

    if (!user?.id) {
      addToast({ type: 'error', message: 'You must be logged in to place an order' });
      console.error('submitOrder: user not defined', { user });
      return;
    }

    try {
      console.log('submitOrder: Starting order creation', { items: cart.items.length, user: user?.id });
      
      const orderData = {
        tableId: cart.tableId ?? undefined,
        waiterId: user.id, // Pass logged-in user as waiter
        notes: cart.notes || undefined,
        items: cart.items.map((item) => ({
          productId: item.product.id,
          variantId: item.variant?.id,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.totalPrice,
          specialInstructions: item.specialInstructions,
        })),
      };
      
      console.log('submitOrder: Sending to API', orderData);
      
      const result = await createOrder.mutateAsync(orderData);
      console.log('submitOrder: Success!', result);
      
      cart.clear();
      setCartOpen(false);
      addToast({ type: 'success', message: 'Order placed successfully!' });
      navigate('/orders');
    } catch (error) {
      console.error('submitOrder: Failed', error);
      const message = error instanceof Error ? error.message : 'Failed to place order';
      addToast({ type: 'error', message });
    }
  }

  const itemPrice = customizing
    ? Number(customizing.basePrice) + Number(selVariant?.priceModifier ?? 0) + selCustomizations.reduce((s, c) => s + Number(c.priceModifier) * c.quantity, 0)
    : 0;

  return (
    <div className="animate-fade-in">
      {/* Top bar */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {currentTable && (
            <Badge className="bg-accent/10 text-accent-dark">Table {currentTable.tableNumber}</Badge>
          )}
          {!currentTable && (
            <select
              className="rounded-xl border border-border bg-surface px-3 py-2 text-sm"
              value={cart.tableId ?? ''}
              onChange={(e) => cart.setTable(e.target.value || null)}
            >
              <option value="">No Table (Takeaway)</option>
              {tables?.filter((t) => t.status === 'OCCUPIED' || t.status === 'AVAILABLE').map((t) => (
                <option key={t.id} value={t.id}>Table {t.tableNumber}</option>
              ))}
            </select>
          )}
        </div>

        <Button
          variant="secondary"
          onClick={() => setCartOpen(true)}
          icon={<ShoppingCart size={16} />}
        >
          Cart ({cart.itemCount()}) — {formatCurrency(cart.subtotal())}
        </Button>
      </div>

      {/* Category tabs */}
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveCat(null)}
          className={`whitespace-nowrap rounded-xl px-4 py-2 text-sm font-medium transition ${
            !activeCat ? 'bg-primary text-white' : 'bg-white text-text-muted hover:bg-surface-dark border border-border'
          }`}
        >
          All
        </button>
        {categories?.filter((c) => c.isActive).map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCat(cat.id)}
            className={`whitespace-nowrap rounded-xl px-4 py-2 text-sm font-medium transition ${
              activeCat === cat.id ? 'bg-primary text-white' : 'bg-white text-text-muted hover:bg-surface-dark border border-border'
            }`}
          >
            {cat.icon && <span className="mr-1">{cat.icon}</span>}
            {cat.name}
          </button>
        ))}
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {filtered.map((product) => (
          <Card key={product.id} hoverable onClick={() => quickAdd(product)} className="p-4">
            {product.imageUrl && (
              <div className="mb-3 aspect-square overflow-hidden rounded-xl bg-surface">
                <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
              </div>
            )}
            <h3 className="text-sm font-semibold text-text">{product.name}</h3>
            {product.description && (
              <p className="mt-0.5 line-clamp-2 text-xs text-text-muted">{product.description}</p>
            )}
            <div className="mt-2 flex items-center justify-between">
              <span className="text-base font-bold text-accent-dark">{formatCurrency(product.basePrice)}</span>
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-accent/10 text-accent-dark">
                <Plus size={14} />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Customization Modal */}
      <Modal open={!!customizing} onClose={() => setCustomizing(null)} title={customizing?.name ?? ''}>
        {customizing && (
          <div className="space-y-4">
            {/* Variants */}
            {customizing.variants && customizing.variants.length > 0 && (
              <div>
                <h4 className="mb-2 text-sm font-bold text-text">Size / Variant</h4>
                <div className="flex flex-wrap gap-2">
                  {customizing.variants.map((v) => (
                    <button
                      key={v.id}
                      onClick={() => setSelVariant(v)}
                      className={`rounded-xl border px-4 py-2 text-sm transition ${
                        selVariant?.id === v.id
                          ? 'border-accent bg-accent/10 text-accent-dark font-medium'
                          : 'border-border text-text-muted hover:border-accent/30'
                      }`}
                    >
                      {v.name}
                      {Number(v.priceModifier) !== 0 && (
                        <span className="ml-1 text-xs">+{formatCurrency(v.priceModifier)}</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Customizations */}
            {customizing.customizations?.map((cust) => (
              <div key={cust.id}>
                <h4 className="mb-2 text-sm font-bold text-text">
                  {cust.name} {cust.isRequired && <span className="text-danger">*</span>}
                </h4>
                <div className="flex flex-wrap gap-2">
                  {cust.options?.map((opt) => {
                    const selected = selCustomizations.find(
                      (s) => s.optionId === opt.id
                    );
                    return (
                      <button
                        key={opt.id}
                        onClick={() => {
                          if (selected) {
                            setSelCustomizations((prev) =>
                              prev.filter((s) => s.optionId !== opt.id)
                            );
                          } else {
                            if (cust.type === 'SINGLE_SELECT') {
                              setSelCustomizations((prev) => [
                                ...prev.filter((s) => s.customizationId !== cust.id),
                                { customizationId: cust.id, optionId: opt.id, optionName: opt.name, priceModifier: Number(opt.priceModifier), quantity: 1 },
                              ]);
                            } else {
                              setSelCustomizations((prev) => [
                                ...prev,
                                { customizationId: cust.id, optionId: opt.id, optionName: opt.name, priceModifier: Number(opt.priceModifier), quantity: 1 },
                              ]);
                            }
                          }
                        }}
                        className={`rounded-xl border px-3 py-2 text-sm transition ${
                          selected
                            ? 'border-accent bg-accent/10 text-accent-dark font-medium'
                            : 'border-border text-text-muted hover:border-accent/30'
                        }`}
                      >
                        {opt.name}
                        {Number(opt.priceModifier) > 0 && (
                          <span className="ml-1 text-xs">+{formatCurrency(opt.priceModifier)}</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-border pt-4">
              <span className="text-lg font-bold text-text">{formatCurrency(itemPrice)}</span>
              <Button variant="secondary" onClick={addToCart} icon={<Plus size={16} />}>
                Add to Cart
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Cart Slide-over */}
      <Modal open={cartOpen} onClose={() => setCartOpen(false)} title="Your Order" size="lg">
        <div className="space-y-4">
          {cart.items.length === 0 ? (
            <p className="py-8 text-center text-sm text-text-muted">Cart is empty. Add some items!</p>
          ) : (
            <>
              <div className="max-h-80 space-y-2 overflow-y-auto">
                {cart.items.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3 rounded-xl bg-surface p-3">
                    <div className="flex-1">
                      <div className="text-sm font-semibold text-text">
                        {item.product.name}
                        {item.variant && <span className="ml-1 text-xs text-text-muted">({item.variant.name})</span>}
                      </div>
                      {item.selectedCustomizations.length > 0 && (
                        <div className="mt-0.5 text-xs text-text-muted">
                          {item.selectedCustomizations.map((c) => c.optionName).join(', ')}
                        </div>
                      )}
                      <div className="mt-1 text-xs text-text-muted">{formatCurrency(item.unitPrice)} each</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => item.quantity > 1 ? cart.updateQuantity(idx, item.quantity - 1) : cart.removeItem(idx)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-white border border-border hover:bg-surface-dark"
                      >
                        {item.quantity === 1 ? <Trash2 size={12} className="text-danger" /> : <Minus size={12} />}
                      </button>
                      <span className="w-6 text-center text-sm font-bold">{item.quantity}</span>
                      <button
                        onClick={() => cart.updateQuantity(idx, item.quantity + 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-white border border-border hover:bg-surface-dark"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                    <span className="w-16 text-right text-sm font-bold">{formatCurrency(item.totalPrice)}</span>
                    <button onClick={() => cart.removeItem(idx)} className="text-text-muted hover:text-danger">
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>

              {/* Notes */}
              <textarea
                value={cart.notes}
                onChange={(e) => cart.setNotes(e.target.value)}
                placeholder="Order notes (optional)..."
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
                rows={2}
              />

              {/* Total + Submit */}
              <div className="rounded-xl bg-primary p-4">
                <div className="flex items-center justify-between text-white">
                  <div>
                    <div className="text-sm opacity-75">{cart.itemCount()} items</div>
                    <div className="text-2xl font-bold">{formatCurrency(cart.subtotal())}</div>
                  </div>
                  <Button
                    variant="secondary"
                    size="lg"
                    onClick={submitOrder}
                    loading={createOrder.isPending}
                    icon={<Send size={16} />}
                  >
                    Place Order
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </Modal>
    </div>
  );
}

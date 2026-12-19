import { X, Plus, Minus, Trash2, ShoppingBag } from 'lucide-react';
import type { CartItem } from '../types';

interface CartDrawerProps {
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (productId: number, delta: number) => void;
  onRemove: (productId: number) => void;
  onCheckout: () => void;
  checkingOut: boolean;
}

export default function CartDrawer({
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onCheckout,
  checkingOut,
}: CartDrawerProps) {
  const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b p-4">
          <div className="flex items-center gap-2 font-bold text-gray-800">
            <ShoppingBag size={20} className="text-blue-600" />
            <span>Giỏ hàng ({items.reduce((s, i) => s + i.quantity, 0)})</span>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={22} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {items.length === 0 ? (
            <p className="mt-10 text-center text-gray-400">Giỏ hàng đang trống</p>
          ) : (
            <div className="space-y-4">
              {items.map(({ product, quantity }) => (
                <div key={product.id} className="flex gap-3 rounded-xl border p-3">
                  <img
                    src={product.imageUrl || 'https://via.placeholder.com/80'}
                    alt={product.name}
                    className="h-16 w-16 rounded-lg object-cover"
                  />
                  <div className="flex-1">
                    <h4 className="line-clamp-1 font-medium text-gray-800">{product.name}</h4>
                    <p className="text-sm font-semibold text-blue-600">
                      {product.price.toLocaleString('vi-VN')}đ
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onUpdateQty(product.id, -1)}
                          className="rounded border p-1 hover:bg-gray-100"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-6 text-center text-sm font-medium">{quantity}</span>
                        <button
                          onClick={() => onUpdateQty(product.id, 1)}
                          disabled={quantity >= product.stock}
                          className="rounded border p-1 hover:bg-gray-100 disabled:opacity-40"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <button
                        onClick={() => onRemove(product.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t p-4">
          <div className="mb-4 flex items-center justify-between text-lg font-bold">
            <span>Tổng cộng:</span>
            <span className="text-blue-600">{total.toLocaleString('vi-VN')}đ</span>
          </div>
          <button
            onClick={onCheckout}
            disabled={items.length === 0 || checkingOut}
            className="w-full rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {checkingOut ? 'Đang xử lý đơn...' : 'Đặt hàng ngay'}
          </button>
        </div>
      </div>
    </div>
  );
}
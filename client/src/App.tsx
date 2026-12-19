import { useState, useEffect } from 'react';
import { ShoppingCart, Search, User as UserIcon, LogOut, Package, Shield, Store } from 'lucide-react';
import api from './api/axios';
import type { CartItem, Order, Product, User } from './types';
import AuthModal from './components/AuthModal';
import CartDrawer from './components/CartDrawer';
import AdminPanel from './components/AdminPanel';

const CATEGORIES = ['ALL', 'Phụ kiện', 'Âm thanh', 'Màn hình'];

export default function App() {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [tab, setTab] = useState<'shop' | 'orders' | 'admin'>('shop');
  const [products, setProducts] = useState<Product[]>([]);
  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showAuth, setShowAuth] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);

  const fetchProducts = async () => {
    try {
      const res = await api.get('/products', { params: { search, category } });
      setProducts(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchMyOrders = async () => {
    if (!user) return;
    try {
      const res = await api.get('/orders/my-orders');
      setMyOrders(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [search, category]);

  useEffect(() => {
    if (tab === 'orders') fetchMyOrders();
  }, [tab, user]);

  const handleAuthSuccess = (loggedUser: User, token: string) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(loggedUser));
    setUser(loggedUser);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setTab('shop');
  };

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) return prev;
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateCartQty = (productId: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.product.id === productId ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const removeFromCart = (productId: number) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const handleCheckout = async () => {
    if (!user) {
      setShowCart(false);
      setShowAuth(true);
      return;
    }
    setCheckingOut(true);
    try {
      await api.post('/orders', {
        items: cart.map((i) => ({ productId: i.product.id, quantity: i.quantity })),
      });
      setCart([]);
      setShowCart(false);
      fetchProducts();
      setTab('orders');
      alert('Đặt hàng thành công! Tồn kho đã được cập nhật.');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Đặt hàng thất bại');
    } finally {
      setCheckingOut(false);
    }
  };

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <button
            onClick={() => setTab('shop')}
            className="flex items-center gap-2 text-xl font-bold text-blue-600"
          >
            <Store size={24} /> MiniShop
          </button>

          <div className="flex items-center gap-3">
            {user && (
              <button
                onClick={() => setTab('orders')}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium ${
                  tab === 'orders' ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Package size={18} /> Đơn của tôi
              </button>
            )}

            {user?.role === 'ADMIN' && (
              <button
                onClick={() => setTab('admin')}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium ${
                  tab === 'admin' ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Shield size={18} /> Quản trị
              </button>
            )}

            <button
              onClick={() => setShowCart(true)}
              className="relative rounded-lg p-2 text-gray-700 hover:bg-gray-100"
            >
              <ShoppingCart size={22} />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
                  {cartCount}
                </span>
              )}
            </button>

            {user ? (
              <div className="flex items-center gap-2 border-l pl-3">
                <span className="hidden text-sm font-medium sm:inline">{user.name}</span>
                <button
                  onClick={handleLogout}
                  title="Đăng xuất"
                  className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-red-600"
                >
                  <LogOut size={18} />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowAuth(true)}
                className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                <UserIcon size={16} /> Đăng nhập
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 py-8">
        {tab === 'shop' && (
          <>
            {/* Tìm kiếm & Lọc danh mục */}
            <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative w-full sm:max-w-sm">
                <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Tìm kiếm sản phẩm..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border bg-white py-2 pl-10 pr-4 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                      category === cat
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {cat === 'ALL' ? 'Tất cả' : cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Lưới sản phẩm */}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="flex flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition hover:shadow-md"
                >
                  <img
                    src={product.imageUrl || 'https://via.placeholder.com/400x250'}
                    alt={product.name}
                    className="h-48 w-full object-cover"
                  />
                  <div className="flex flex-1 flex-col p-5">
                    <div className="mb-1 flex items-center justify-between text-xs text-gray-500">
                      <span className="rounded-full bg-gray-100 px-2.5 py-0.5 font-medium">
                        {product.category}
                      </span>
                      <span>Còn {product.stock} cái</span>
                    </div>
                    <h3 className="mb-1 text-lg font-bold text-gray-800">{product.name}</h3>
                    <p className="mb-4 line-clamp-2 flex-1 text-sm text-gray-500">
                      {product.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold text-blue-600">
                        {product.price.toLocaleString('vi-VN')}đ
                      </span>
                      <button
                        onClick={() => addToCart(product)}
                        disabled={product.stock === 0}
                        className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:bg-gray-300"
                      >
                        {product.stock === 0 ? 'Hết hàng' : 'Thêm vào giỏ'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === 'orders' && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">Lịch sử đơn hàng của tôi</h2>
            {myOrders.length === 0 ? (
              <p className="text-gray-500">Bạn chưa có đơn hàng nào.</p>
            ) : (
              myOrders.map((order) => (
                <div key={order.id} className="rounded-2xl border bg-white p-5 shadow-sm">
                  <div className="mb-3 flex items-center justify-between border-b pb-3">
                    <span className="font-bold">Đơn hàng #{order.id}</span>
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-600">
                      {order.status}
                    </span>
                  </div>
                  <div className="space-y-1 text-sm text-gray-600">
                    {order.items.map((item) => (
                      <p key={item.id}>
                        • {item.product.name} x{item.quantity} —{' '}
                        {(item.priceAtPurchase * item.quantity).toLocaleString('vi-VN')}đ
                      </p>
                    ))}
                  </div>
                  <p className="mt-3 text-right font-bold text-blue-600">
                    Tổng cộng: {order.totalAmount.toLocaleString('vi-VN')}đ
                  </p>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'admin' && user?.role === 'ADMIN' && (
          <AdminPanel products={products} onRefreshProducts={fetchProducts} />
        )}
      </main>

      {/* Modals */}
      {showAuth && (
        <AuthModal onClose={() => setShowAuth(false)} onSuccess={handleAuthSuccess} />
      )}
      {showCart && (
        <CartDrawer
          items={cart}
          onClose={() => setShowCart(false)}
          onUpdateQty={updateCartQty}
          onRemove={removeFromCart}
          onCheckout={handleCheckout}
          checkingOut={checkingOut}
        />
      )}
    </div>
  );
}
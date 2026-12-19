import { useState, useEffect, type FormEvent } from 'react';
import { Plus, Trash2, DollarSign, ShoppingBag } from 'lucide-react';
import api from '../api/axios';
import type { Order, Product } from '../types';

interface AdminPanelProps {
  products: Product[];
  onRefreshProducts: () => void;
}

export default function AdminPanel({ products, onRefreshProducts }: AdminPanelProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [form, setForm] = useState({
    name: '',
    price: '',
    stock: '10',
    category: 'Phụ kiện',
    imageUrl: '',
    description: '',
  });

  const fetchOrders = async () => {
    try {
      const res = await api.get('/orders');
      setOrders(res.data.orders);
      setTotalRevenue(res.data.totalRevenue);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleAddProduct = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/products', {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock),
      });
      setForm({ name: '', price: '', stock: '10', category: 'Phụ kiện', imageUrl: '', description: '' });
      onRefreshProducts();
      alert('Đã thêm sản phẩm mới!');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Lỗi khi thêm sản phẩm');
    }
  };

  const handleDeleteProduct = async (id: number) => {
    if (!confirm('Bạn chắc chắn muốn xóa sản phẩm này?')) return;
    try {
      await api.delete(`/products/${id}`);
      onRefreshProducts();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Không thể xóa sản phẩm');
    }
  };

  const handleStatusChange = async (orderId: number, status: string) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { status });
      fetchOrders();
    } catch (error) {
      alert('Lỗi cập nhật trạng thái');
    }
  };

  return (
    <div className="space-y-8">
      {/* Thống kê nhanh */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-4 rounded-2xl border bg-white p-5 shadow-sm">
          <div className="rounded-xl bg-green-100 p-3 text-green-600">
            <DollarSign size={28} />
          </div>
          <div>
            <p className="text-sm text-gray-500">Tổng doanh thu (không tính đơn hủy)</p>
            <p className="text-2xl font-bold text-gray-800">
              {totalRevenue.toLocaleString('vi-VN')}đ
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-2xl border bg-white p-5 shadow-sm">
          <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
            <ShoppingBag size={28} />
          </div>
          <div>
            <p className="text-sm text-gray-500">Tổng số đơn hàng</p>
            <p className="text-2xl font-bold text-gray-800">{orders.length} đơn</p>
          </div>
        </div>
      </div>

      {/* Form thêm sản phẩm */}
      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-gray-800">
          <Plus size={20} className="text-blue-600" /> Thêm sản phẩm mới
        </h3>
        <form onSubmit={handleAddProduct} className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            required
            placeholder="Tên sản phẩm"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="rounded-lg border px-3 py-2"
          />
          <input
            type="number"
            required
            placeholder="Giá (VNĐ)"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            className="rounded-lg border px-3 py-2"
          />
          <input
            type="number"
            required
            placeholder="Tồn kho"
            value={form.stock}
            onChange={(e) => setForm({ ...form, stock: e.target.value })}
            className="rounded-lg border px-3 py-2"
          />
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="rounded-lg border px-3 py-2"
          >
            <option value="Phụ kiện">Phụ kiện</option>
            <option value="Âm thanh">Âm thanh</option>
            <option value="Màn hình">Màn hình</option>
          </select>
          <input
            type="text"
            placeholder="Link ảnh (URL)"
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            className="rounded-lg border px-3 py-2 sm:col-span-2"
          />
          <button
            type="submit"
            className="rounded-lg bg-blue-600 py-2.5 font-semibold text-white hover:bg-blue-700 sm:col-span-2"
          >
            Lưu sản phẩm
          </button>
        </form>
      </div>

      {/* Quản lý sản phẩm */}
      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-bold text-gray-800">Kho sản phẩm ({products.length})</h3>
        <div className="divide-y">
          {products.map((p) => (
            <div key={p.id} className="flex items-center justify-between py-3">
              <div>
                <p className="font-medium text-gray-800">{p.name}</p>
                <p className="text-sm text-gray-500">
                  {p.price.toLocaleString('vi-VN')}đ • Kho: <b>{p.stock}</b> • {p.category}
                </p>
              </div>
              <button
                onClick={() => handleDeleteProduct(p.id)}
                className="rounded-lg p-2 text-red-500 hover:bg-red-50"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Quản lý đơn hàng */}
      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-bold text-gray-800">Danh sách đơn hàng</h3>
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="rounded-xl border p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                <div>
                  <span className="font-bold text-gray-800">Đơn #{order.id}</span>
                  <span className="ml-2 text-sm text-gray-500">
                    ({order.user?.name} - {order.user?.email})
                  </span>
                </div>
                <select
                  value={order.status}
                  onChange={(e) => handleStatusChange(order.id, e.target.value)}
                  className="rounded-lg border bg-gray-50 px-3 py-1 text-sm font-medium"
                >
                  <option value="PENDING">PENDING (Chờ xử lý)</option>
                  <option value="PAID">PAID (Đã thanh toán)</option>
                  <option value="SHIPPED">SHIPPED (Đã giao)</option>
                  <option value="CANCELLED">CANCELLED (Đã hủy)</option>
                </select>
              </div>
              <div className="mt-2 space-y-1 text-sm text-gray-600">
                {order.items.map((item) => (
                  <p key={item.id}>
                    • {item.product.name} x{item.quantity} ({item.priceAtPurchase.toLocaleString('vi-VN')}đ)
                  </p>
                ))}
              </div>
              <p className="mt-2 text-right font-bold text-blue-600">
                Tổng: {order.totalAmount.toLocaleString('vi-VN')}đ
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
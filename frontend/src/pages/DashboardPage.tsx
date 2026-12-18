export function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Tổng quan Cửa hàng</h1>
        <p className="text-sm text-slate-500 mt-1">
          Khung Giai đoạn 0 đã sẵn sàng. Các chức năng Sản phẩm, Kho và Đơn hàng sẽ được xây dựng từ Giai đoạn 1.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-sm text-slate-500">Trạng thái Backend</div>
          <div className="text-xl font-bold text-[#059669] mt-1">Đã kết nối (JWT)</div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-sm text-slate-500">Đơn nháp chờ chốt</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">0</div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-sm text-slate-500">Mẫu đang mở bán</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">0</div>
        </div>
      </div>
    </div>
  )
}

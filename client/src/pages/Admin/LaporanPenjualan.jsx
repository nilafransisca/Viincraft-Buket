import React, { useEffect, useState } from 'react'
import SidebarAdmin from '../../components/SidebarAdmin'
import HeaderAdmin from '../../components/HeaderAdmin'
import { FaCalendarAlt, FaSearch, FaFilePdf, FaFileCsv, FaFilter } from 'react-icons/fa';
import axios from 'axios';
import Loading from '../../components/Loading';
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import TransactionDetail from '../../components/TransactionDetail';

function LaporanPenjualan() {
    const apiURL = import.meta.env.VITE_API_URL;
    const [tanggalMulai, setTanggalMulai] = useState('');
    const [tanggalSelesai, setTanggalSelesai] = useState('');
    const [laporan, setLaporan] = useState([]);
    const [rejected, setRejected] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState({});
    const [openTransactionDetail, setOpenTransactionDetail] = useState(false);
    const [filterStatus, setFilterStatus] = useState('Daftar Penjualan');
    const [includeRejected, setIncludeRejected] = useState(false);

    useEffect(() => {
        async function fetchData() {
            const now = new Date(Date.now())
            const year = now.getFullYear();
            const month = now.getMonth() + 1; // getMonth() 0-based

            const paddedMonth = String(month).padStart(2, '0');

            // Ambil hari terakhir bulan (misal 28, 30, atau 31)
            const lastDayOfMonth = new Date(year, month, 0).getDate();

            const start = `${year}-${paddedMonth}-01`;
            const end = `${year}-${paddedMonth}-${String(lastDayOfMonth).padStart(2, '0')}`;
            setTanggalMulai(start)
            setTanggalSelesai(end)

            const response = (await axios.post(`${apiURL}/orders/get/done/by-date`, {
                start_date: start,
                end_date: end
            })).data;

            if (response.success) {
                setLaporan(response.orders);
            }

            const rejectedRes = (await axios.post(`${apiURL}/orders/get/rejected/by-date`, {
                start_date: start,
                end_date: end
            })).data;

            if (rejectedRes.success) {
                setRejected(rejectedRes.orders);
            }

            setLoading(false);
        }

        fetchData();
    }, []);

    if (loading) {
        return <Loading />
    }

    const calculateTotal = () => {
        return laporan.reduce((total, order) => total + order.total_price, 0);
    }

    const formatRupiah = (number) => {
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(number);
    }

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const options = { day: 'numeric', month: 'long', year: 'numeric' };
        return date.toLocaleDateString('id-ID', options);
    }

    const handleFilterChange = (newStatus) => {
        setFilterStatus(newStatus);
    };



    const handleExportPDF = () => {
        const doc = new jsPDF();

        const tableColumn = ["Tanggal", "Produk", "Pelanggan", "Total", "Admin", "Status"];
        const tableRows = laporan.map(item => [
            formatDate(item.updatedAt),
            item.order_items.map(oi => oi.product.name).join(", "),
            item.recipient_name,
            item.total_price,
            item.payment?.admin?.name || "-",
            item.order_status
        ]);

        const readableStart = tanggalMulai.split("-").reverse().join("/");
        const readableEnd = tanggalSelesai.split("-").reverse().join("/");
        const filenameStart = tanggalMulai.split("-").join("-");
        const filenameEnd = tanggalSelesai.split("-").join("-");

        doc.setFontSize(12);
        doc.text("Laporan Penjualan", 14, 15);
        doc.setFontSize(10);
        doc.text(`Periode: ${readableStart} - ${readableEnd}`, 14, 22);

        // Tabel pertama: Laporan Penjualan
        autoTable(doc, {
            startY: 26,
            head: [tableColumn],
            body: tableRows,
        });

        // Tabel kedua: Pesanan Ditolak
        if (includeRejected) {
            const rejectedColumn = ["Tanggal", "Produk", "Pelanggan", "Total", "Status", "Alasan Penolakan"];
            const rejectedRows = rejected.map(item => [
                formatDate(item.updatedAt),
                item.order_items.map(oi => oi.product.name).join(", "),
                item.recipient_name,
                item.total_price,
                item.order_status,
                item.rejected_reason || "-"
            ]);

            // Hitung posisi Y akhir dari tabel pertama
            const finalY = doc.lastAutoTable.finalY + 10;

            // Tambahkan judul untuk tabel kedua
            doc.setFontSize(12);
            doc.text("Pesanan Ditolak", 14, finalY);

            autoTable(doc, {
                startY: finalY + 4,
                head: [rejectedColumn],
                body: rejectedRows,
            });
        }

        doc.save(`laporan_penjualan_${filenameStart}_sampai_${filenameEnd}.pdf`);
    };


    const handleExportCSV = () => {
        const headers = ["Tanggal", "Produk", "Pelanggan", "Total", "Admin", "Status"];

        const escapeCSV = (text) => {
            if (typeof text === "string") {
                return `"${text.replace(/"/g, '""')}"`; // Escape double quotes
            }
            return `"${text}"`;
        };

        const rows = laporan.map(item => [
            escapeCSV(formatDate(item.updatedAt)),
            escapeCSV(item.order_items.map(oi => oi.product.name).join(", ")),
            escapeCSV(item.recipient_name),
            escapeCSV(item.total_price),
            escapeCSV(item.payment?.admin?.name || "-"),
            escapeCSV(item.order_status)
        ]);

        const readableStart = tanggalMulai.split("-").reverse().join("/");
        const readableEnd = tanggalSelesai.split("-").reverse().join("/");
        const filenameStart = tanggalMulai.split("-").join("-");
        const filenameEnd = tanggalSelesai.split("-").join("-");
        const periodeKeterangan = `Periode: ${readableStart} - ${readableEnd}`;

        const csvArray = [
            [escapeCSV(periodeKeterangan)],
            headers.map(escapeCSV),
            ...rows
        ];

        if (includeRejected) {
            const rejectedHeaders = ["Tanggal", "Produk", "Pelanggan", "Total", "Status", "Alasan Penolakan"];
            const rejectedRows = rejected.map(item => [
                escapeCSV(formatDate(item.updatedAt)),
                escapeCSV(item.order_items.map(oi => oi.product.name).join(", ")),
                escapeCSV(item.recipient_name),
                escapeCSV(item.total_price),
                escapeCSV(item.order_status),
                escapeCSV(item.rejected_reason || "-")
            ]);

            csvArray.push([], [escapeCSV("Pesanan Ditolak")]);
            csvArray.push(rejectedHeaders.map(escapeCSV));
            csvArray.push(...rejectedRows);
        }

        const csvContent = "data:text/csv;charset=utf-8,"
            + csvArray.map(e => e.join(",")).join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `laporan_penjualan_${filenameStart}_sampai_${filenameEnd}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };



    const handleSearch = async () => {
        setLoading(true);
        const response = (await axios.post(`${apiURL}/orders/get/done/by-date`, {
            start_date: tanggalMulai,
            end_date: tanggalSelesai
        })).data;
        if (response.success) {
            setLaporan(response.orders);
        }
        setLoading(false);
    }

    const handleOpenDetail = (order) => {
        setSelectedOrder(order);
        setOpenTransactionDetail(true);
    };

    return (
        <div className='flex min-h-screen bg-gray-100'>
            <SidebarAdmin />
            <div className='flex-1 bg-gray-200'>
                <HeaderAdmin />

                {/* Laporan Content */}
                <main className="p-6 ml-64">
                    <div className="mb-6">
                        <h2 className="text-2xl font-semibold mb-4">Laporan Penjualan</h2>

                        {/* Filter tanggal */}
                        <div className="bg-white p-6 rounded-lg shadow-sm mb-6">
                            <h3 className="text-lg font-semibold mb-4">Filter Laporan</h3>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Mulai</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <FaCalendarAlt className="text-gray-400" />
                                        </div>
                                        <input
                                            type="date"
                                            className="pl-10 pr-4 py-2 border rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-[#6D253C]"
                                            value={tanggalMulai}
                                            onChange={(e) => setTanggalMulai(e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Selesai</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <FaCalendarAlt className="text-gray-400" />
                                        </div>
                                        <input
                                            type="date"
                                            className="pl-10 pr-4 py-2 border rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-[#6D253C]"
                                            value={tanggalSelesai}
                                            onChange={(e) => setTanggalSelesai(e.target.value)}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="mt-4 flex space-x-2">
                                <button className="px-4 py-2 bg-[#6D253C] text-white rounded-lg hover:bg-[#8e3350] flex items-center cursor-pointer" onClick={handleSearch}>
                                    <FaSearch className="mr-2" />
                                    Tampilkan Laporan
                                </button>
                                <button className="px-4 py-2 bg-[#6D253C] text-white rounded-lg hover:bg-[#8e3350] flex items-center cursor-pointer" onClick={handleExportPDF}>
                                    <FaFilePdf className="mr-2" />
                                    Export PDF
                                </button>
                                <button className="px-4 py-2 bg-[#6D253C] text-white rounded-lg hover:bg-[#8e3350] flex items-center cursor-pointer" onClick={handleExportCSV}>
                                    <FaFileCsv className="mr-2" />
                                    Export CSV
                                </button>
                                <div className='flex items-center justify-center px-4 py-2 bg-[#6D253C] text-white rounded-lg hover:bg-[#8e3350] cursor-pointer' onClick={() => setIncludeRejected(!includeRejected)}>
                                    <input type='checkbox' checked={includeRejected} onChange={(e) => setIncludeRejected(e.target.checked)} className='mr-2 size-4 cursor-pointer' />
                                    Tambahkan Pesanan Ditolak
                                </div>
                            </div>
                        </div>

                        {/* Filter status */}
                        <div className="mb-3 w-fit ml-auto flex items-center justify-center gap-6">
                            <div className="flex items-center space-x-4">
                                <div className="flex items-center space-x-2">
                                    <FaFilter className="text-gray-500" />
                                    <select
                                        className="bg-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#6D253C] cursor-pointer min-w-60"
                                        value={filterStatus}
                                        onChange={(e) => handleFilterChange(e.target.value)}
                                    >
                                        <option value="Daftar Penjualan">Daftar Penjualan</option>
                                        <option value="Pesanan Ditolak">Pesanan Ditolak</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Tabel Laporan */}
                        {filterStatus === "Daftar Penjualan" && (
                            <div className="bg-white p-6 rounded-lg shadow-sm mb-8">
                                <div className="flex justify-between items-center mb-4">
                                    <div>
                                        <h3 className="text-lg font-semibold">Daftar Penjualan</h3>
                                        <p className="text-sm text-gray-500">Periode: {tanggalMulai.split('-').reverse().join('/')} - {tanggalSelesai.split('-').reverse().join('/')}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm text-gray-500">Total Transaksi: {laporan.length}</p>
                                        <p className="text-lg font-semibold">Total: {formatRupiah(calculateTotal())}</p>
                                    </div>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full" id="sales-report-table">
                                        <thead>
                                            <tr className="text-left text-xs font-semibold text-gray-500 uppercase border-b">
                                                <th className="px-4 py-3">Tanggal</th>
                                                <th className="px-4 py-3">Produk</th>
                                                <th className="px-4 py-3">Pelanggan</th>
                                                <th className="px-4 py-3">Total</th>
                                                <th className="px-4 py-3">Admin</th>
                                                <th className="px-4 py-3">Status</th>
                                                <th className='px-4 py-3'>Aksi</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y">
                                            {laporan.map((item, index) => (
                                                <tr key={index} className="text-sm hover:bg-gray-50">
                                                    <td className="px-4 py-3 text-gray-500">{formatDate(item.updatedAt)}</td>
                                                    <td className="px-4 py-3">
                                                        {item.order_items.map((orderItem, idx) => orderItem.product.name).join(', ')}
                                                    </td>
                                                    <td className="px-4 py-3">{item.recipient_name}</td>
                                                    <td className="px-4 py-3 font-medium">{item.total_price}</td>
                                                    <td className="px-4 py-3">{item.payment.admin.name}</td>
                                                    <td className="px-4 py-3">
                                                        <span className={`px-2 py-1 text-xs rounded-full
                                                                bg-green-100 text-green-700`}>
                                                            {item.order_status}
                                                        </span>
                                                    </td>
                                                    <td className='px-4 py-3'>
                                                        <div className="flex items-center space-x-2">
                                                            <button
                                                                className="px-3 py-1 text-xs bg-[#6D253C] text-white rounded hover:bg-[#8e3350] cursor-pointer"
                                                                onClick={() => handleOpenDetail(item)}
                                                            >
                                                                Detail
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {laporan.length === 0 && (
                                    <div className="text-center py-8">
                                        <p className="text-gray-500">Tidak ada data penjualan yang ditemukan</p>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Tabel Pesanan Ditolak */}
                        {filterStatus === "Pesanan Ditolak" && (
                            <div className="bg-white p-6 rounded-lg shadow-sm mb-8">
                                <div className="flex justify-between items-center mb-4">
                                    <div>
                                        <h3 className="text-lg font-semibold">Pesanan Ditolak</h3>
                                        <p className="text-sm text-gray-500">Periode: {tanggalMulai.split('-').reverse().join('/')} - {tanggalSelesai.split('-').reverse().join('/')}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm text-gray-500">Total Pesanan: {rejected.length}</p>
                                    </div>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full" id="sales-report-table">
                                        <thead>
                                            <tr className="text-left text-xs font-semibold text-gray-500 uppercase border-b">
                                                <th className="px-4 py-3">Tanggal</th>
                                                <th className="px-4 py-3">Produk</th>
                                                <th className="px-4 py-3">Pelanggan</th>
                                                <th className="px-4 py-3">Total</th>
                                                <th className="px-4 py-3">Status</th>
                                                <th className='px-4 py-3'>Aksi</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y">
                                            {rejected.map((item, index) => (
                                                <tr key={index} className="text-sm hover:bg-gray-50">
                                                    <td className="px-4 py-3 text-gray-500">{formatDate(item.updatedAt)}</td>
                                                    <td className="px-4 py-3">
                                                        {item.order_items.map((orderItem) => orderItem.product.name).join(', ')}
                                                    </td>
                                                    <td className="px-4 py-3">{item.recipient_name}</td>
                                                    <td className="px-4 py-3 font-medium">{item.total_price}</td>
                                                    <td className="px-4 py-3">
                                                        <span className={`px-2 py-1 text-xs rounded-full
                                                                bg-red-100 text-red-700`}>
                                                            {item.order_status}
                                                        </span>
                                                    </td>
                                                    <td className='px-4 py-3'>
                                                        <div className="flex items-center space-x-2">
                                                            <button
                                                                className="px-3 py-1 text-xs bg-[#6D253C] text-white rounded hover:bg-[#8e3350] cursor-pointer"
                                                                onClick={() => handleOpenDetail(item)}
                                                            >
                                                                Detail
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {laporan.length === 0 && (
                                    <div className="text-center py-8">
                                        <p className="text-gray-500">Tidak ada data penjualan yang ditemukan</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </main>
            </div>

            {openTransactionDetail && (
                <TransactionDetail open={openTransactionDetail} onOpenChange={setOpenTransactionDetail} order={selectedOrder} />
            )}
        </div>
    )
}

export default LaporanPenjualan

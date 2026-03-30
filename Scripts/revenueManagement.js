






document.addEventListener("DOMContentLoaded", function () {

    fetch('/RevenueManagement/GetMonthlyRevenue')
        .then(res => res.json())
        .then(result => {
            if (result.success) {
                // Tính tổng doanh thu toàn bộ hệ thống
                const total = result.data.reduce((sum, item) => sum + item.TotalRevenue, 0);
                console.log(result.data);
                // Format tiền tệ VNĐ
                const formatted = total.toLocaleString('vi-VN', {
                    style: 'currency',
                    currency: 'VND',
                    maximumFractionDigits: 0
                });

                // Cập nhật giao diện
                document.getElementById('totalRevenue').textContent = formatted;
            } else {
                console.log(result.message);
            }
        })
        .catch(err => {
            console.error('Error fetching revenue:', err);
        });

    // Area Chart
    fetch('/RevenueManagement/GetMonthlyRevenue')
        .then(res => res.json())
        .then(result => {
            if (result.success) {
                const data = result.data;

                // Sắp xếp lại dữ liệu đủ 12 tháng gần nhất
                const now = new Date();
                const months = [];
                const revenues = [];

                for (let i = 11; i >= 0; i--) {
                    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
                    const key = d.toISOString().slice(0, 7); // yyyy-MM

                    months.push(d.toLocaleString('default', { month: 'short', year: 'numeric' }));
                    const found = data.find(x => x.Month === key);
                    revenues.push(found ? found.TotalRevenue : 0);
                }

                // Tạo biểu đồ Area
                const ctx = document.getElementById("myAreaChart").getContext('2d');
                const myAreaChart = new Chart(ctx, {
                    type: 'line',
                    data: {
                        labels: months,
                        datasets: [{
                            label: "Revenue",
                            data: revenues,
                            backgroundColor: "rgba(78, 115, 223, 0.05)",
                            borderColor: "rgba(78, 115, 223, 1)",
                            pointRadius: 3,
                            pointBackgroundColor: "rgba(78, 115, 223, 1)",
                            pointBorderColor: "rgba(78, 115, 223, 1)",
                            pointHoverRadius: 3,
                            pointHoverBackgroundColor: "rgba(78, 115, 223, 1)",
                            pointHoverBorderColor: "rgba(78, 115, 223, 1)",
                            pointHitRadius: 10,
                            pointBorderWidth: 2,
                            tension: 0.4 // Làm đường cong nhấp nhô
                        }]
                    },
                    options: {
                        maintainAspectRatio: false,
                        layout: { padding: { left: 10, right: 25, top: 25, bottom: 0 } },
                        scales: {
                            x: { grid: { display: false }, ticks: { maxTicksLimit: 12 } },
                            y: {
                                ticks: {
                                    callback: value => value.toLocaleString('vi-VN') + ' ₫',
                                    maxTicksLimit: 5,
                                },
                                grid: { color: "rgb(234, 236, 244)", zeroLineColor: "rgb(234, 236, 244)" }
                            }
                        },
                        plugins: {
                            legend: { display: false },
                            tooltip: {
                                callbacks: {
                                    label: function (context) {
                                        const val = context.parsed.y;
                                        return 'Revenue: ' + val.toLocaleString('vi-VN') + ' ₫';
                                    }
                                }
                            }
                        }
                    }
                });
            }
        })
        .catch(err => {
            console.error('Chart load error:', err);
        });


    // Pie Chart

    fetch('/RevenueManagement/GetMonthlyRevenue')
        .then(res => res.json())
        .then(res => {
            if (res.success && res.data.length > 0) {
                // Tính tổng delivery và table trên toàn bộ dữ liệu
                const totalDelivery = res.data.reduce((sum, item) => sum + (item.DeliveryRevenue || 0), 0);
                const totalTable = res.data.reduce((sum, item) => sum + (item.TableRevenue || 0), 0);

                // Gọi hàm render chart với tổng
                renderPieChart(totalDelivery, totalTable);
            }
        });

    function renderPieChart(delivery, table) {
        const ctx = document.getElementById("myPieChart").getContext('2d');

        new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ["Delivery", "Reservation"],
                datasets: [{
                    data: [delivery, table],
                    backgroundColor: ['#4e73df', '#1cc88a'],
                    hoverBackgroundColor: ['#2e59d9', '#17a673'],
                    hoverBorderColor: "rgba(234, 236, 244, 1)"
                }]
            },
            options: {
                maintainAspectRatio: false,
                plugins: {
                    tooltip: {
                        backgroundColor: "rgb(255,255,255)",
                        bodyFontColor: "#858796",
                        borderColor: '#dddfeb',
                        borderWidth: 1,
                        xPadding: 15,
                        yPadding: 15,
                        displayColors: false,
                        caretPadding: 10,
                        callbacks: {
                            label: function (context) {
                                const label = context.label || '';
                                const value = context.raw || 0;
                                return `${label}: ${value.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })}`;
                            }
                        }
                    },
                    legend: {
                        display: false
                    }
                },
                cutout: '60%'
            }
        });
    }


});
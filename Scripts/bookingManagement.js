window.addEventListener("pageshow", function (event) {
    if (event.persisted || performance.getEntriesByType("navigation")[0]?.type === "back_forward") {
        location.reload();
    }
});

async function fetchToGetAllCustomerBookings() {
    try {
        const response = await fetch("/BookingManagement/GetAllCustomerBookings");

        if (!response.ok) {
            throw new Error("Network response was not ok");
        }

        const data = await response.json();

        return data;
    } catch (error) {
        console.error("Failed to fetch customer bookings:", error);
        return null;
    }
}

function formatDate(dotNetDateString) {
    const timestamp = parseInt(dotNetDateString.match(/\d+/)[0]);
    const date = new Date(timestamp);

    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const hour = String(date.getHours()).padStart(2, '0');
    const minute = String(date.getMinutes()).padStart(2, '0');

    return `${day}/${month}, ${hour}h${minute}`;
}

function formatMoney(number) {
    return number?.toLocaleString("vi-VN") ?? "0";
}

async function RenderTableOfBookings() {
    const data = await fetchToGetAllCustomerBookings();
    console.log(data);
    const wrapper = document.getElementById("tableOfAllBookings");
    wrapper.innerHTML = ""; // clear cũ

    if (!data || data.length === 0) {
        wrapper.innerHTML = `
            <div class="card shadow mb-4 text-center p-4">
                <i class="fas fa-calendar-times fa-2x text-gray-400 mb-2"></i><br/>
                <h5 class="text-muted">Chưa có booking nào.</h5>
            </div>
        `;
        return;
    }

    const tableHtml = `
        <div class="card shadow mb-4">
            <div class="card-header py-3">
                <h6 class="m-0 font-weight-bold text-primary">Danh sách Booking</h6>
                <a id="refreshBookingBtn" class="btn btn-primary" href="javascript:void(0);">
                    <i class="fa-solid fa-arrows-rotate"></i>
                    <span>Refresh</span>
                </a>
            </div>
            <div class="card-body">
                <div class="table-responsive">
                    <table class="table table-bordered" id="bookingTable" width="100%" cellspacing="0">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Booking ID</th>
                                <th>Recipient</th>
                                <th>Phone</th>
                                <th>Booking Date</th>
                                <th>Delivery Date</th>
                                <th>Address</th>
                                <th>Payment</th>
                                <th>Status</th>
                                <th><strong>Total Price</strong></th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${data.map((b, i) => `
                                <tr>
                                    <td>${i + 1}</td>
                                    <td>${b.BookingId || ''}</td>
                                    <td>${b.Recipient || ''}</td>
                                    <td>${b.Phone || ''}</td>
                                    <td>${formatDate(b.BookingDate)}</td>
                                    <td>${formatDate(b.DeliveryDate)}</td>
                                    <td>${b.DeliveryAddress || ''}</td>
                                    <td>${b.IsPayment ? 'Đã thanh toán' : 'Chưa thanh toán'} (${b.PaymentMethod || ''})</td>
                                    <td class="">${b.OrderStatus || ''}</td>
                                    <td>
                                        ${b.Products?.reduce((sum, p) => sum + p.Price * p.Quantity, 0).toLocaleString("vi-VN")}₫
                                    </td>
                                    <td>
                                        <button class="btn btn-primary btn-sm view-detail-btn" data-id="${b.BookingId}">
                                            <i class="fas fa-eye"></i> View
                                        </button>
                                    </td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;

    wrapper.innerHTML = tableHtml;

    // Init hoặc re-init DataTable
    if ($.fn.DataTable.isDataTable('#bookingTable')) {
        $('#bookingTable').DataTable().destroy();
    }
    $('#bookingTable').DataTable({
    columnDefs: [
        {
            targets: [1, 8], 
            searchable: true
        },
        {
            targets: '_all',   
            searchable: false
        }
    ]
});
}



document.addEventListener("DOMContentLoaded", async () => {
    await RenderTableOfBookings();

    $(document).on("click", ".view-detail-btn", function () {
        const bookingId = parseInt($(this).data("id"));
        renderOrderDetailPopup(bookingId);
    });

    $(document).on("click", "#refreshBookingBtn", async function () {
        const $btn = $(this);
        $btn.addClass("disabled");
        $btn.find("i").addClass("fa-spin");

        await RenderTableOfBookings();

        $btn.removeClass("disabled");
        $btn.find("i").removeClass("fa-spin");
    });
});


// Render Detail
async function renderOrderDetailPopup(orderId) {
    const dataOrders = await fetchToGetAllCustomerBookings();

    const order = dataOrders.find(o => o.BookingId == orderId);
    if (!order) return;

    // Remove any existing popup
    const oldPopup = document.querySelector("#order-detail-popup");
    if (oldPopup) oldPopup.remove();

    // Create popup wrapper
    const wrapper = document.createElement("div");
    wrapper.id = "order-detail-popup";
    wrapper.style.position = "fixed";
    wrapper.style.top = 0;
    wrapper.style.left = 0;
    wrapper.style.right = 0;
    wrapper.style.bottom = 0;
    wrapper.style.backgroundColor = "rgba(0, 0, 0, 0.6)";
    wrapper.style.display = "flex";
    wrapper.style.alignItems = "center";
    wrapper.style.justifyContent = "center";
    wrapper.style.zIndex = 9999;

    // Create inner content
    const content = document.createElement("div");
    content.style.width = "700px";
    content.style.maxHeight = "90vh";
    content.style.overflowY = "auto";
    content.style.background = "#fff";
    content.style.padding = "20px";
    content.style.borderRadius = "10px";
    content.style.boxShadow = "0 0 15px rgba(0,0,0,0.3)";
    content.innerHTML = `
        <h2 style="margin-top:0;">Booking Summary Order Id ${order.BookingId}</h2>
        <p><b>Booking date:</b> ${formatDate(order.BookingDate)} ~ <b>Delivery date:</b> ${formatDate(order.DeliveryDate)}</p>
        <p><b>Payment method:</b> ${order.PaymentMethod}</p>
        <p>
            <b>Status:</b>
            <select onchange="updateOrderStatus('${order.BookingId}', this.value)" style="margin-left: 10px;">
                <option value="Processing" ${order.OrderStatus === 'Processing' ? 'selected' : ''}>Processing</option>
                <option value="Out for delivery" ${order.OrderStatus === 'Out for delivery' ? 'selected' : ''}>Out for delivery</option>
                <option value="Delivered" ${order.OrderStatus === 'Delivered' ? 'selected' : ''}>Delivered</option>
            </select>
        </p>
        <hr/>
        <h3>Delivery Information</h3>
        <p><b>Recipient:</b> ${order.Recipient}</p>
        <p><b>Phone:</b> ${order.Phone}</p>
        <p><b>Address:</b> ${order.DeliveryAddress}</p>
        <hr/>
        <h3>Products</h3>
        ${order.Products.map(p => `
        <div class="product-row" data-product-id="${p.ProductID}" data-item-type="${p.ItemType}" style="display: flex; align-items: center; margin-bottom: 10px; position: relative;">
            <img src="${p.CoverUrl}" style="width: 60px; height: 60px; border-radius: 10px; object-fit: cover; margin-right: 10px;">
        
            <div style="flex: 1;">
                <div><b>${p.Name}</b> x${p.Quantity}</div>
                <div style="color: gray;">${p.Category}</div>

                ${p.ProductStatus === 'Disabled' ?
                    `<div style="color: red; font-size: 13px;"><span><i class="fa-solid fa-triangle-exclamation"></i></span> This product is disabled</div>`
                    : ''}
            </div>

            <div style="text-align: right;">
                <div style="font-weight: bold;">${p.Price.toLocaleString()} vnd</div>
            </div>

            <button class="btn btn-danger"  onclick="deleteProduct(${order.BookingId}, ${p.ProductId}, '${p.ItemType}', this)"
            style="margin-left: 10px; font-size: 14px;">
                <span><i class="fa-solid fa-x"></i></span>
            </button>
        </div>`).join("")}
        <hr/>
        <h3>Your Requirement</h3>
        <p>${order.CustomerRequirement || "No requirement"}</p>
        <div style="text-align: right; margin-top: 20px;">
            <button onclick="document.getElementById('order-detail-popup').remove()" style="padding: 8px 16px;">Close</button>
        </div>
    `;

    wrapper.appendChild(content);
    document.body.appendChild(wrapper);
}

function deleteProduct(bookingId, productId, itemType, btn) {
    console.log(bookingId);
    console.log(productId);
    console.log(itemType);
    console.log("---------------------")
    const BookingID = parseInt(bookingId);
    const ProductID = parseInt(productId);
    if (!confirm("Are you sure you want to delete this product?")) return;

    fetch('/BookingManagement/DeleteProductFromBooking', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            bookingId: BookingID,
            productId: ProductID,
            itemType: itemType
        })
    })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                const row = btn.closest('.product-row');
                if (row) row.remove();
            } else {
                alert("Failed to delete: " + data.message);
            }
        })
        .catch(err => {
            console.error(err);
            alert("Error occurred while deleting. Err is: " + err);
        });
}

function updateOrderStatusInTable(bookingId, newStatus) {
    const rows = document.querySelectorAll("#bookingTable tbody tr");

    rows.forEach(row => {
        const bookingIdCell = row.children[1];
        if (bookingIdCell && bookingIdCell.textContent.trim() == bookingId) {
            const paymentCell = row.children[7]; 
            const statusCell = row.children[8];  

            statusCell.textContent = newStatus;

            paymentCell.textContent = (newStatus.toLowerCase() === "delivered")
                ? "Đã thanh toán"
                : "Chưa thanh toán";
        }
    });
}

async function updateOrderStatus(bookingId, newStatus) {
    console.log(bookingId);
    console.log(newStatus);
    console.log("----------------");
    try {
        const response = await fetch(`/BookingManagement/UpdateOrderStatus`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                bookingId,
                newStatus
            })
        });

        const result = await response.json();
        if (result.success) {
            updateOrderStatusInTable(bookingId, newStatus);
            alert("Order status updated successfully.");
        } else {
            alert("Failed to update status.");
        }
    } catch (error) {
        console.error("Error updating status:", error);
        alert("Error occurred while updating status.");
    }
}

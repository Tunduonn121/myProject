window.addEventListener("pageshow", function (event) {
    if (event.persisted || performance.getEntriesByType("navigation")[0]?.type === "back_forward") {
        location.reload();
    }
});

let selectedMenuItems = [];

async function fetchToGetAllCustomerBookings() {
    try {
        const response = await fetch("/BookingManagement/GetAllBookingTables");

        if (!response.ok) {
            throw new Error("Network response was not ok");
        }

        const result = await response.json();
        const data = result.data;

        return data;
    } catch (error) {
        console.error("Failed to fetch customer bookings:", error);
        return null;
    }
}

function formatDate(dotNetDateString) {
    if (!dotNetDateString) return "";
    const timestamp = parseInt(dotNetDateString.match(/\d+/)[0]);
    const date = new Date(timestamp);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const hour = String(date.getHours()).padStart(2, '0');
    const minute = String(date.getMinutes()).padStart(2, '0');
    return `${day}/${month}`;
}

function formatMoney(number) {
    return number?.toLocaleString("vi-VN") ?? "0";
}

async function renderTableOfReservations() {
    const data = await fetchToGetAllCustomerBookings();
    console.log(data);
    const wrapper = document.getElementById("tableOfAllReservations");
    wrapper.innerHTML = "";

    if (!data || data.length === 0) {
        wrapper.innerHTML = `
                    <div class="card shadow mb-4 text-center p-4">
                        <i class="fas fa-calendar-times fa-2x text-gray-400 mb-2"></i><br/>
                        <h5 class="text-muted">Chưa có đặt bàn nào.</h5>
                    </div>
                `;
        return;
    }

    const tableHtml = `
                <div class="card shadow mb-4">
                    <div class="card-header py-3 d-flex justify-content-between align-items-center">
                        <h6 class="m-0 font-weight-bold text-primary">Danh sách Đặt Bàn</h6>
                        <a id="refreshBookingBtn" class="btn btn-primary" href="javascript:void(0);">
                            <i class="fa-solid fa-arrows-rotate"></i> <span>Refresh</span>
                        </a>
                    </div>
                    <div class="card-body">
                        <div class="table-responsive">
                            <table class="table table-bordered" id="bookingTable" width="100%" cellspacing="0">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Booking ID</th>
                                        <th>Guest Name</th>
                                        <th>Phone</th>
                                        <th>Booking Date</th>
                                        <th>Time Slot</th>
                                        <th>Guest Count</th>
                                        <th>Tables</th>
                                        <th>Payment</th>
                                        <th>Status</th>
                                        <th>Total</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${data.map((b, i) => `
                                        <tr>
                                            <td>${i + 1}</td>
                                            <td>${b.BookingTableId}</td>
                                            <td>${b.GuestName}</td>
                                            <td>${b.GuestPhone}</td>
                                            <td>${formatDate(b.BookingDate)}</td>
                                            <td>${b.BookingTime}</td>
                                            <td>${b.GuestCount}</td>
                                            <td>${b.TableCode ? b.TableCode : "<span>Chưa có chỗ</span>"}</td>
                                            <td>${b.IsPayment ? "Đã thanh toán" : "Chưa thanh toán"}</td>
                                            <td>${b.BookingStatus}</td>
                                            <td>
                                                ${b.Menu?.reduce((sum, p) => sum + (p.Price * p.Quantity), 0).toLocaleString("vi-VN")}₫
                                            </td>
                                            <td>
                                                <button class="btn btn-primary btn-sm view-detail-btn" data-id="${b.BookingTableId}">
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

    // Init DataTable
    if ($.fn.DataTable.isDataTable('#bookingTable')) {
        $('#bookingTable').DataTable().destroy();
    }
    $('#bookingTable').DataTable();
}

document.addEventListener("DOMContentLoaded", async () => {
    await renderTableOfReservations();

    $(document).on("click", "#refreshBookingBtn", async function () {
        const $btn = $(this);
        $btn.addClass("disabled");
        $btn.find("i").addClass("fa-spin");

        await renderTableOfReservations();

        $btn.removeClass("disabled");
        $btn.find("i").removeClass("fa-spin");
    });

    document.addEventListener("click", async function (e) {
        if (e.target.closest(".view-detail-btn")) {
            const bookingId = parseInt(e.target.closest(".view-detail-btn").dataset.id);

            const bookings = await fetchToGetAllCustomerBookings();
            if (!bookings || !bookings.length) {
                alert("Không tìm thấy danh sách đặt bàn.");
                return;
            }

            const booking = bookings.find(b => b.BookingTableId === bookingId);
            if (!booking) {
                alert("Không tìm thấy đơn đặt bàn tương ứng.");
                return;
            }

            renderBookingDetailPopup(booking);
            $('#bookingDetailModal').modal('show');
        }
    });
});


/** View Detail */

function renderBookingDetailPopup(b) {

    const paymentDropdown = `
    <label><strong>Payment Status:</strong></label>
    <select id="paymentStatusDropdown" class="form-control">
        <option value="false" ${b.IsPayment === false ? 'selected' : ''}>Chưa thanh toán</option>
        <option value="true" ${b.IsPayment === true ? 'selected' : ''}>Đã thanh toán</option>
    </select>
`;

    const bookingStatusDropdown = `
    <label><strong>Booking Status:</strong></label>
    <select id="bookingStatusDropdown" class="form-control">
        <option value="Pending" ${b.BookingStatus === "Pending" ? 'selected' : ''}>Pending</option>
        <option value="Confirmed" ${b.BookingStatus === "Confirmed" ? 'selected' : ''}>Confirmed</option>
        <option value="Cancelled" ${b.BookingStatus === "Cancelled" ? 'selected' : ''}>Cancelled</option>
    </select>
`;


    const infoSection = `
        <h3 class="text-center mb-4 font-weight-bold">Reservation Information ID ${b.BookingTableId}</h3>
        <div class="row mb-4">
            <div class="col-md-6">
                <p><strong>Full Name:</strong> ${b.GuestName}</p>
                <p><strong>Phone:</strong> ${b.GuestPhone}</p>
                <p><strong>Arrival Date:</strong> ${formatDate(b.BookingDate)}</p>
                <p><strong>Special Requirements:</strong> ${b.Note || "None"}</p>
            </div>
            <div class="col-md-6">
                <p><strong>Email:</strong> ${b.GuestEmail}</p>
                <p><strong>Number of Guest:</strong> ${b.GuestCount}</p>
                <p><strong>Arrival Time:</strong> ${b.BookingTime}</p>
            </div>
            <div class="col-md-6">
                ${paymentDropdown}
                ${bookingStatusDropdown}
            </div>
        </div>
    `;


    const meals = b.Menu?.filter(m => m.ItemType === "meals") || [];
    const drinks = b.Menu?.filter(m => m.ItemType === "drinks") || [];

    const renderProduct = (item) => `
        <div class="d-flex align-items-center mb-3">
            <img src="${item.CoverUrl}" alt="${item.Name}" class="rounded mr-3 menu-item-img" width="50" height="50"/>
            <div>
                <strong>${item.Name}</strong> <br/>
                <small>${item.Price.toLocaleString("vi-VN")} vnd</small> x${item.Quantity}<br/>
                <small class="text-muted">${item.Category}</small>
            </div>
        </div>
    `;

    const menuSection = `
        <h3 class="text-center font-weight-bold">Your Menu</h3>
        ${b.Menu?.length ? `
            ${meals.length ? `<h5 class="mt-3">Meals</h5> ${meals.map(renderProduct).join("")}` : ""}
            ${drinks.length ? `<h5 class="mt-3">Drinks</h5> ${drinks.map(renderProduct).join("")}` : ""}
        ` : `
            <div class="text-center my-4">
                <p class="text-muted">Chưa có thực đơn được đặt.</p>
                <button class="btn btn-outline-primary">Add Menu</button>
            </div>
        `}
    `;

    const tableCodeSection = `
    <div class="text-center mt-4">
        ${b.TableCode
            ? `<p class="mb-0"><strong>Table Code:</strong> ${b.TableCode}</p>`
            : `<button class="btn btn-outline-danger choose-table-btn" data-id="${b.BookingTableId}" data-time="${b.BookingTime}" data-date="${b.BookingDate}">Choose Table</button>`}
    </div>
`;

    document.getElementById("bookingDetailContent").innerHTML = `
        ${infoSection}
        <hr/>
        ${menuSection}
        <hr/>
        ${tableCodeSection}
    `;
    $('#submitMenuSelection').data("booking-id", b.BookingTableId);
}

/** Render add Menu item */
function toggleMenuSelection(show = true) {
    document.getElementById("bookingDetailContent").classList.toggle("d-none", show);
    document.getElementById("menuSelectionSection").classList.toggle("d-none", !show);
}

$(document).on("click", "#bookingDetailContent .btn-outline-primary", function () {
    $('#menuSelectionModal').modal('show');
});

$(document).on("click", "#backToDetailBtn", function () {
    toggleMenuSelection(false);
});

$(document).on("input", "#menuSearchInput", async function () {
    const query = this.value.trim().toLowerCase();
    const resultContainer = document.getElementById("searchResult");
    if (!query) {
        resultContainer.innerHTML = "";
        return;
    }

    const res = await fetch("/BookingManagement/SearchMenuItems?query=" + encodeURIComponent(query));
    const items = await res.json();

    //const resultContainer = document.getElementById("searchResult");
    resultContainer.innerHTML = items.map(item => `
        <div class="col">
            <div class="card h-100">
                <img src="${item.CoverUrl}" class="card-img-top" alt="${item.Name}">
                <div class="card-body">
                    <h5 class="card-title">${item.Name}</h5>
                    <p class="card-text">${item.Price.toLocaleString("vi-VN")} VND</p>
                    <div class="d-flex align-items-center">
                        <input type="number" min="1" value="1" class="form-control form-control-sm me-2 quantity-input" data-id="${item.ProductId}">
                        <button class="btn btn-primary btn-sm add-menu-item" data-type=${item.ItemType} data-id="${item.ProductId}">Add</button>
                    </div>
                </div>
            </div>
        </div>`).join("");
});

$(document).on("click", ".add-menu-item", function () {
    const id = $(this).data("id");
    const itemType = $(this).data("type");
    const card = $(this).closest(".card");
    const name = card.find(".card-title").text();
    const price = parseFloat(card.find(".card-text").text().replace(/[^\d]/g, ""));
    const quantity = parseInt(card.find(".quantity-input").val());
    console.log(selectedMenuItems);
    if (!selectedMenuItems.find(i => i.ProductId === id)) {
        selectedMenuItems.push({ ProductId: id, Name: name, Quantity: quantity, Price: price, ItemType: itemType });
        renderSelectedMenuItems();
    }
});

function renderSelectedMenuItems() {
    const container = document.getElementById("selectedMenuList");
    container.innerHTML = ``;
    container.innerHTML = selectedMenuItems.map(item => `
        <div class="list-group-item d-flex justify-content-between align-items-center">
            <div>
                ${item.Name} - ${item.Quantity} x ${item.Price.toLocaleString("vi-VN")} VND
            </div>
            <button class="btn btn-sm btn-danger remove-menu-item" data-id="${item.ProductId}">&times;</button>
        </div>
    `).join("");
}

$(document).on("click", ".remove-menu-item", function () {
    const id = $(this).data("id");
    selectedMenuItems = selectedMenuItems.filter(item => item.ProductId !== id);
    renderSelectedMenuItems();
});

$('#submitMenuSelection').on('click', function () {
    const bookingId = $(this).data('booking-id');
    const id = parseInt(bookingId);
    console.log(selectedMenuItems);
    console.log(bookingId);
    console.log(id);

    fetch('/BookingManagement/AddMenuDetail', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            bookingTableId: id,
            items: selectedMenuItems
        })
    })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                selectedMenuItems = [];
                document.querySelector("#menuSearchInput").value = '';
                document.querySelector("#selectedMenuList").innerHTML = '';
                document.querySelectorAll("#menuSelectionModal .quantity-input").forEach(input => input.value = 1);
                document.querySelector("#searchResult")?.replaceChildren(); // clear search if needed
                $('#menuSelectionModal').modal('hide');
                $('#bookingDetailModal').modal('hide');
                renderTableOfReservations();
            } else {
                alert("Failed to add menu.");
            }
        })
        .catch(error => {
            console.error(error);
            alert("Something went wrong.");
        });
});

// Choose Table

function formatDateFromDotNet(dateString) {
    if (!dateString) return "";

    const timestamp = parseInt(dateString.replace(/[^0-9]/g, ""));
    const date = new Date(timestamp);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0'); // getMonth() là từ 0-11
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

let selectedTableId = null;
let bookingTimeLabel = '';
let bookingDate = '';
let currentBookingId = null;

$(document).on("click", ".choose-table-btn", async function () {
    currentBookingId = $(this).data("id");
    bookingTimeLabel = $(this).data("time") || '';
    bookingDate = $(this).data("date") || '';
    selectedTableId = null;

    if (!bookingDate || !bookingTimeLabel) {
        alert("Missing booking date or time.");
        return;
    }

    await renderAvailableTables();
    $('#chooseTableModal').modal('show');
});

async function renderAvailableTables() {
    console.log("Booking Date:", bookingDate);
    console.log("Booking Time Label:", bookingTimeLabel);
    const formattedDate = formatDateFromDotNet(bookingDate);
    bookingDate = formattedDate;
    try {
        const url = `/BookingManagement/GetAvailableTables?bookingDate=${bookingDate}&timeLabel=${encodeURIComponent(bookingTimeLabel)}`;
        const res = await fetch(url);

        if (!res.ok) {
            const errorText = await res.text();
            console.error("Server returned error:", errorText);
            alert(`Server Error ${res.status}: ${errorText}`);
            return;
        }

        const result = await res.json();

        if (!result.success) {
            alert(result.message || "Failed to load tables.");
            return;
        }

        const floor = $('#floorFilter').val();
        const filtered = floor ? result.data.filter(t => t.Area === floor) : result.data;
        console.log(result.testData);
        console.log(result.idTimeSlot);
        console.log(result.bookingDateTest);
        console.log(result.dataTest);
        if (filtered.length === 0) {
            document.getElementById("tableList").innerHTML = `<p class="text-danger">No tables available for selected criteria.</p>`;
            return;
        }

        const html = filtered.map(table => `
            <div class="col">
                <div class="card choose-table-card ${selectedTableId === table.TableID ? 'border-primary' : ''}" data-id="${table.TableID}">
                    <div class="card-body">
                        <h5 class="card-title">${table.TableCode}</h5>
                        <p class="card-text">Area: ${table.Area}</p>
                        <p class="card-text">Capacity: ${table.Capacity}</p>
                    </div>
                </div>
            </div>
        `).join("");

        document.getElementById("tableList").innerHTML = html;

    } catch (error) {
        console.error("Client fetch error:", error);
        alert("Client Error: Unable to fetch available tables.");
    }
}

// ✅ Bắt sự kiện click vào thẻ table card để chọn bàn
$(document).on("click", ".choose-table-card", function () {
    $(".choose-table-card").removeClass("border-primary");
    $(this).addClass("border-primary");
    selectedTableId = $(this).data("id");
});

// ✅ Gửi bàn đã chọn về server
$("#confirmChooseTableBtn").on("click", async function () {
    if (!selectedTableId) {
        alert("Please select a table first.");
        return;
    }

    console.log(currentBookingId);
    console.log(selectedTableId);

    try {
        const res = await fetch('/BookingManagement/AssignTableToBooking', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                bookingTableId: currentBookingId,
                tableId: selectedTableId
            })
        });

        const result = await res.json();

        if (result.success) {
            alert("Table assigned successfully!");
            $('#chooseTableModal').modal('hide');
            renderTableOfReservations();
        } else {
            alert(result.message || "Assigning table failed.");
        }
    } catch (err) {
        console.error("Assign table error:", err);
        alert("Client Error: Unable to assign table.");
    }
});


// Filter Floor
$('#floorFilter').on('change', function () {
    renderAvailableTables();
});


// Update Payment and Status

$(document).on('change', '#paymentStatusDropdown', async function () {
    const bookingId = $('#submitMenuSelection').data("booking-id");
    const updatedPayment = $(this).val();

    const res = await fetch('/BookingManagement/UpdatePaymentStatus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            bookingTableId: bookingId,
            isPayment: updatedPayment === 'true'
        })
    });

    const result = await res.json();
    if (result.success) {
        alert("Cập nhật thanh toán thành công!");
        renderTableOfReservations();
    } else {
        alert("Cập nhật thất bại: " + result.message);
    }
});

$(document).on('change', '#bookingStatusDropdown', async function () {
    const bookingId = $('#submitMenuSelection').data("booking-id");
    const updatedStatus = $(this).val();

    const res = await fetch('/BookingManagement/UpdateBookingStatus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            bookingTableId: bookingId,
            bookingStatus: updatedStatus
        })
    });

    const result = await res.json();
    if (result.success) {
        alert("Cập nhật trạng thái đơn hàng thành công!");
        renderTableOfReservations();
    } else {
        alert("Cập nhật thất bại: " + result.message);
    }
});

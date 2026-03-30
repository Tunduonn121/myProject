export function initBookingTab() {

    const currentFilter = getCurrentFilterFromURL();
    highLightActiveFilterBooking(currentFilter);
    loadBookings(currentFilter);
    bindFilterTabEvents();
    bindPopStateEvent();
}

function getCurrentFilterFromURL() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get("filter") || "All";
}

function highLightActiveFilterBooking(filter) {
    document.querySelectorAll(".filter-tab").forEach(tab => {
        tab.classList.toggle("active", tab.dataset.filter === filter);
    });
}

async function loadBookings(filter) {
    const wrapper = document.querySelector("#bookingContentWrapper");
    wrapper.innerHTML = `
        <div class="loading-booking">
            <div class="dot-wrapper">
                <div class="dot"></div>
                <div class="dot"></div>
                <div class="dot"></div>
            </div>
        </div>
    `;
    const data = await fetchBookingData(filter);
    //console.log(data);
    renderBookingList(data);
}

async function fetchBookingData(filter) {

    try {

        const response = await fetch(`/CustomerBooking/GetCustomerBooking?filter=${filter}`);
        const result = await response.json();

        if (!result.success) {
            if (result.typeError === "sessionExpired") {
                window.location.href = result.redirectUrl;
                return null;
            }
            console.log(result.message);
            return [];
        }

        return result.data || [];

    } catch (err) {
        console.log(err + `from fetchBookingData(${filter}) at bookingFoodsAndDrinks.js`);
    }

}

function renderBookingList(data = []) {
    const wrapper = document.querySelector("#bookingContentWrapper");

    if (!wrapper) {
        return;
    }

    if (!data || data.length === 0) {
        document.querySelector(".account-content").classList.remove("hasOrder");
        wrapper.innerHTML = renderEmptyList();
        return;
    }

    document.querySelector(".account-content").classList.add("hasOrder");
    wrapper.innerHTML = data.map(renderBookingItem).join("");
    handleDetailBooking(data);
    handleBuyAgain(data);
    handleShowMessage();
    removeMessage();
}

function renderEmptyList() {
    return `

        <div class="empty-list-wrapper">
            <div class="empty-list-content">
                <div class="empty-list-img"></div>
                <p>You have no orders yet.</p>
            </div>
        </div>

    `;
}

function renderBookingItem(booking) {

    let statusIcon = `<i class="fa-solid fa-clipboard-list"></i>`;
    if (booking.OrderStatus === "Out for delivery") {
        statusIcon = `<i class="fa-solid fa-truck"></i>`;
    } else if (booking.OrderStatus === "Delivered") {
        statusIcon = `<i class="fa-solid fa-circle-check"></i>`;
    }

    const producArr = booking.Products;
    let products = ``;
    let totalPrice = 0;
    const n = producArr.length;
    for (var i = 0; i < n; ++i) {
        if (i < n - 1) {
            products += `${producArr[i].Name} x${producArr[i].Quantity}, `;
        } else {
            products += `${producArr[i].Name} x${producArr[i].Quantity}`;
        }
        totalPrice += producArr[i].Price * producArr[i].Quantity;
    }

    return `
        <div class="booking-item">
            <section class="main-booking-content">
                <div class="brief-booking">
                    <div class="booking-status">
                        ${statusIcon}
                        <span>${booking.OrderStatus}</span>
                    </div>

                    ${booking.OrderStatus === "Delivered" ? `<div class="complete-tag">Completed</div>` : '<div></div>'}
                </div>
                <div class="horizontal-line"></div>
                <div class="main-booking">
                    <img src="/Content/images/customers/imgAsideOfLoginPage.jpg" alt="" />
                    <div class="products">${products}</div>
                </div>
            </section>

            <div class="horizontal-section">
                <div class="left"></div>
                <div class="right"></div>
            </div>

            <section class="total-price">
                <div class="price-wrapper">
                    <span class="title">Total price: </span>
                    <div class="price">${totalPrice.toLocaleString('vi-VN') }<span> VND</span></div>
                </div>
            </section>

            <section class="product-detail">
                    <div class="btn-wrapper">
                        <span class="buy-again-warning">
                            ${booking.OrderStatus === "Delivered" ? '<i title="Note before buying again" class="fa-regular fa-circle-question"></i>' : ''}
                        </span>
                        ${booking.OrderStatus === "Delivered" ? `<button class="red-btn buy-again-btn" data-id="${booking.BookingId}">Buy again</button>` : ''}
                        <button class="red-btn detail-btn" data-id="${booking.BookingId}">Detail</button>
                    </div>
            </section>
        </div>
    `;
}

function handleShowMessage() {

    const message = document.querySelectorAll(".buy-again-warning i");
    if (!message) return;

    message.forEach(el => {

        el.onclick = () => {
            document.querySelector("#buyAgainMessage").classList.add("show");
            document.querySelector("body").classList.add("no-scroll");
        };

    });

}

function removeMessage() {

    const buyAgainMessage = document.querySelector("#buyAgainMessage");
    const understandBtn = buyAgainMessage.querySelector(".btn-wrapper .understand-btn");
    understandBtn.onclick = () => {

        buyAgainMessage.classList.remove("show");
        document.querySelector("body").classList.remove("no-scroll");

    };

}


async function fetchBuyAgain(booking) {

    try {

        const response = await fetch(`/Cart/BuyAgain`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ booking })
        });

        const result = await response.json();

        if (!result.success) {
            if (result.redirectUrl) {
                window.location.href = result.redirectUrl;
            }
            console.log(result.message);
        } else {
            window.location.href = result.redirectUrl;
        }

    } catch (err) {
        console.log(err + " from fetchBuyAgain() at bookingFoodsAndDrinks.js");
    }

}

function handleBuyAgain(data) {

    const buyAgainBtns = document.querySelectorAll(".product-detail .btn-wrapper .buy-again-btn");
    buyAgainBtns.forEach(btn => {

        btn.onclick = function() {
            const dataId = this.dataset.id;
            const bookingId = parseInt(dataId);
            console.log(bookingId);
            const booking = data.find(b => b.BookingId == bookingId);
            console.log(booking);
            fetchBuyAgain(booking);
        };

    });

}

function handleDetailBooking(data) {

    const detailBtns = document.querySelectorAll(".product-detail .btn-wrapper .detail-btn");
    detailBtns.forEach(btn => {

        btn.onclick = function () {

            const dataId = this.dataset.id;
            const bookingId = parseInt(dataId);
            document.querySelector("body").classList.add("no-scroll");
            renderDetailBooking(bookingId);
        };

    });
}

function convertDotNetDateToInput(dateStr) {

    const milliseconds = parseInt(dateStr.replace(/\/Date\((\d+)\)\//, '$1'));
    const date = new Date(milliseconds);

    // Format yyyy-MM-dd
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0'); //
    const dd = String(date.getDate()).padStart(2, '0');

    const hh = String(date.getHours()).padStart(2, '0');
    const min = String(date.getMinutes()).padStart(2, '0');

    return `${dd}-${mm}-${yyyy} ${hh}h${min}`;
}

async function renderDetailBooking(bookingId) {

    //const accountSection = document.querySelector("#accountSection");
    const detailBookingWrapper = document.createElement("div");
    detailBookingWrapper.setAttribute("id", "detailBookingWrapper");
    document.body.appendChild(detailBookingWrapper);

    const closeBtn = document.createElement("button");
    closeBtn.setAttribute("class", "closeDetail");
    closeBtn.innerHTML = `<i class="fa-solid fa-rectangle-xmark"></i>`;
    detailBookingWrapper.appendChild(closeBtn);



    const detailBookingContent = document.createElement("div");
    detailBookingContent.setAttribute("id", "detailBookingContent");
    detailBookingContent.innerHTML = `
            <div class="loading-booking">
                <div class="dot-wrapper">
                    <div class="dot"></div>
                    <div class="dot"></div>
                    <div class="dot"></div>
                </div>
            </div>
        `;
    detailBookingWrapper.appendChild(detailBookingContent);

    const data = await fetchBookingData();
    const detailBooking = data.find(b => b.BookingId == bookingId);
    console.log(detailBooking);

    const bookingDate = convertDotNetDateToInput(detailBooking.BookingDate);
    const deliveryDate = convertDotNetDateToInput(detailBooking.DeliveryDate);

    detailBookingContent.innerHTML = `
        <h2>Order Summary</h2>
        <section class="date-time-wrapper">
            <i class="fa-solid fa-calendar"></i>
            <div class="booking-date">
                <label>Booking date: </label>
                <p>${bookingDate}</p>
            </div>
            <span style="color: #00bfa5;"> ~ </span>
            <div class="delivery-date">
                <label>Delivery date: </label>
                <p>${deliveryDate}</p>
            </div>
        </section>

        <section class="payment-method">
            <i class="fa-solid fa-wallet"></i>
            <label>Payment method: </label>
            <p>${detailBooking.PaymentMethod}</p>
        </section>
        
        <section class="is-shipping">
            <i class="fa-solid fa-truck-fast"></i>
            <label>Status: </label>
            <p>${detailBooking.OrderStatus}</p>
        </section>

        <hr/>
        <h2>Delivery Information</h2>
        <section class="delivery-infor">
            <div class="name">
                <i class="fa-solid fa-user"></i>
                <label>Recipient: </label>
                <p>${detailBooking.Recipient}</p>
            </div>
            <div class="phone">
                <i class="fa-solid fa-phone"></i>
                <label>Phone number: </label>
                <p>${detailBooking.Phone}</p>
            </div>
            <div class="address">
                <i class="fa-solid fa-location-dot"></i>
                <label>address: </label>
                <p>${detailBooking.DeliveryAddress}</p>
            </div>
        </section>

        <hr/>
        <h2>Products</h2>
        <section class="products">
            
        </section>
        <hr/>

        <h2>Your Requirement</h2>
        <p class="requirement">${detailBooking.CustomerRequirement}</p>
    `;

    //detailBookingWrapper.appendChild(detailBookingContent);

    const products = detailBooking.Products;
    console.log(products);
    const productWrapper = detailBookingContent.querySelector(".products");
    let html = ``;

    products.forEach(item => {
        html += `

            <div class="product-item">
                <img src="${item.CoverUrl}" alt="" />
                <div class="product-name-wrapper">
                    <div class="name-price">
                        <p class="name">${item.Name} <span>x${item.Quantity}</span></p>
                        <p class="price">${item.Price.toLocaleString('vi-VN') } vnd</p>
                    </div>
                    <p class="type-and-category">
                        ${item.Type} ~ ${item.Category}
                    </p>
                </div>
            </div>

        `;

    });
    productWrapper.innerHTML = html;

    closeDetailBooking();
}

function closeDetailBooking() {
    const detailBookingWrapper = document.querySelector("#detailBookingWrapper");
    if (!detailBookingWrapper) return;

    document.querySelector("#detailBookingWrapper .closeDetail").onclick = () => {
        detailBookingWrapper.remove();
        document.querySelector("body").classList.remove("no-scroll");
    }
}

function bindFilterTabEvents() {
    document.querySelectorAll(".filter-tab").forEach(tab => {
        tab.addEventListener("click", (e) => {
            e.preventDefault();

            const url = new URL(tab.href);
            const filter = url.searchParams.get("filter") || "All";

            history.pushState({ filter }, "", url.pathname + "?filter=" + filter);

            highLightActiveFilterBooking(filter);
            loadBookings(filter);
        });
    });
}

function bindPopStateEvent() {
    window.addEventListener("popstate", () => {
        const filter = getCurrentFilterFromURL();
        highlightActiveFilter(filter);
        loadBookings(filter);
    });
}



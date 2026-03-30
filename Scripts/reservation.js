export function initReservation() {
    const currentFilter = getCurrentFilterFromURL();
    highLightActiveFilterReservation(currentFilter);
    loadReservations(currentFilter);
    bindFilterTabEvents();
    bindPopStateEvent();
}

function getCurrentFilterFromURL() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get("filter") || "All";
}

function highLightActiveFilterReservation(filter) {
    console.log(filter);
    document.querySelectorAll(".filter-tab").forEach(tab => {
        tab.classList.toggle("active", tab.dataset.filter === filter);
    });
}

async function loadReservations(filter) {

    const wrapper = document.querySelector("#reservationContentWrapper");
    wrapper.innerHTML = `
        <div class="loading-booking">
            <div class="dot-wrapper">
                <div class="dot"></div>
                <div class="dot"></div>
                <div class="dot"></div>
            </div>
        </div>
    `;
    const data = await fetchReservationData(filter);
    console.log(data);
    renderReservationList(data);
    handleDetailReservation(data);
}

async function fetchReservationData(filter) {
    try {

        const response = await fetch(`/CustomerBooking/GetCustomerReservation?filter=${filter}`);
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
        console.log(err + " from fetReservationData at reservation.js");
    }
}

function renderReservationList(data = []) {

    const wrapper = document.querySelector("#reservationContentWrapper");
    if (!wrapper) {
        return;
    }
    if (!data || data.length === 0) {
        document.querySelector(".account-content").classList.remove("hasOrder");
        wrapper.innerHTML = renderEmptyList();
        return;
    }

    document.querySelector(".account-content").classList.add("hasOrder");
    wrapper.innerHTML = data.map(renderReservationItem).join("");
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

function convertDotNetDateToInput(dateStr) {

    const milliseconds = parseInt(dateStr.replace(/\/Date\((\d+)\)\//, '$1'));
    const date = new Date(milliseconds);

    // Format yyyy-MM-dd
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0'); //
    const dd = String(date.getDate()).padStart(2, '0');

    return `${dd}-${mm}-${yyyy}`;
}

function renderReservationItem(reservation) {
    let statusIcon = `<i class="fa-solid fa-hourglass-end"></i>`;
    if (reservation.BookingStatus === "Confirmed") {
        statusIcon = `<i class="fa-solid fa-circle-check"></i>`;
    } else if (reservation.BookingStatus === "Cancelled") {
        statusIcon = `<i class="fa-solid fa-ban"></i>`
    }

    const menuArr = reservation.Menu;
    let totalPrice = 0;
    const n = menuArr.length;
    for (var i = 0; i < n; ++i) {
        totalPrice += menuArr[i].Price * menuArr[i].Quantity;
    }

    const bookingDate = convertDotNetDateToInput(reservation.BookingDate);
    return `
        <div class="reservation-item">
            <section class="main-reservation-content">
                <div class="brief-resevation">
                    <div class="booking-status">
                        ${statusIcon}
                        <span>${reservation.BookingStatus}</span>
                    </div>
                    ${(reservation.BookingStatus === "Confirmed" && reservation.IsPayment === true)
                        ? `<div class="complete-tag">Completed</div>`
                        : '<div></div>'
                    }
                </div>
                <div class="horizontal-line"></div>
                <div class="main-booking">
                    <img src="/Content/images/reservationLogo.png" alt="" />
                    <p class="just-a-message">
                        Dear <span class="a-name">${reservation.GuestName}</span>, 
                        your reservation for ${bookingDate} is currently <span class="a-status">${reservation.BookingStatus}</span>.
                        We’ll notify you once it’s confirmed!"
                    </p>
                </div>
            </section>

            <div class="horizontal-section">
                <div class="left"></div>
                <div class="right"></div>
            </div>

            <section class="total-price">
                <div class="price-wrapper">
                    <span class="title">Paid expenses: </span>
                    <div class="price">${totalPrice.toLocaleString('vi-VN')}<span> VND</span></div>
                </div>
            </section>

            <section class="reservation-detail">
                    <div class="btn-wrapper">
                        <button class="red-btn detail-btn" data-id="${reservation.BookingTableId}">Detail</button>
                    </div>
            </section>
        </div>
    `;
}

function handleDetailReservation(data) {

    const detailBtns = document.querySelectorAll(".reservation-detail .btn-wrapper .detail-btn");
    detailBtns.forEach(btn => {

        btn.onclick = function () {

            const dataId = this.dataset.id;
            const bookingId = parseInt(dataId);
            document.querySelector("body").classList.add("no-scroll");
            renderDetailReservation(bookingId, data);
        };

    });
}

function renderDetailReservation(bookingId, data) {

    const body = document.querySelector("body");
    const reservationDetailWrapper = document.createElement("div");
    reservationDetailWrapper.setAttribute("id", "reservationDetailWrapper");

    const closeDetailBtn = document.createElement("button");
    closeDetailBtn.setAttribute("class", "close-detail-btn");
    closeDetailBtn.innerHTML = `<i class="fa-solid fa-square-xmark"></i>`;
    reservationDetailWrapper.appendChild(closeDetailBtn);

    body.appendChild(reservationDetailWrapper);
    handleCloseDetailBtn();


    const reservationDetailContent = document.createElement("div");
    reservationDetailContent.setAttribute("id", "detailContentWrapper");

    const detail = data.find(r => r.BookingTableId === bookingId);
    const arrivalDate = convertDotNetDateToInput(detail.BookingDate);

    reservationDetailContent.innerHTML = `

        <div class="inner-content">
            <h2>Your Reservation Information</h2>
            <div class="row">
                <div class="col-md-6">
                    <label>Full Name:</label>
                    <p>${detail.GuestName}</p>
                </div>
                <div class="col-md-6">
                    <label>Email:</label>
                    <p>${detail.GuestEmail}</p>
                </div>
                <div class="col-md-6">
                    <label>Email:</label>
                    <p>${detail.GuestPhone}</p>
                </div>
                <div class="col-md-6">
                    <label>Number of guest:</label>
                    <p>${detail.GuestCount}</p>
                </div>
                <div class="col-md-6">
                    <label>Arrival Date:</label>
                    <p>${arrivalDate}</p>
                </div>
                <div class="col-md-6">
                    <label>Arrival Time:</label>
                    <p>${detail.BookingTime}</p>
                </div>
                <div class="col-md-12">
                    <label>Special Requirements:</label>
                    <p>${detail.Note}</p>
                </div>
            </div>
            <section class="menu-wrapper">
                <h2 class="menu-title">Your Menu</h2>
                <div class="menu-content-wrapper"></div>
            </section>
        <div class="table-code">
            <div><span>Table Code: </span>${detail.TableCode ?? ""}</div>
        </div>
        </div>

    `;

    reservationDetailWrapper.appendChild(reservationDetailContent);

    const menuWrapper = document.querySelector(".menu-content-wrapper");
    const menu = detail.Menu;
    if (menu.length === 0) {
        menuWrapper.innerHTML = `

            <div style="text-align: center; margin: 10px 0;">No menu has been assigned to this reservation yet.</div>
        
        `;
    } else {

        const meals = menu.filter(m => m.ItemType === "meals");
        const drinks = menu.filter(m => m.ItemType === "drinks");

        let mealsContent = ``;
        if (meals.length > 0) {
            mealsContent = `<h3>Meals</h3>`;
            meals.forEach(item => {

                mealsContent += `

                    <div class="menu-item">
                        <img src="${item.CoverUrl}" alt="" />
                        <div class="menu-item-infor"> 
                            <div class="name-wrapper">
                                <div class="name-and-price">
                                    <div class="name">${item.Name}</div>
                                    <div class="price">${item.Price.toLocaleString('vi-VN')} vnd</div>
                                </div>
                                <div class="quantity"> x${item.Quantity}</div>
                            </div>
                            <hr/>
                            <div class="type-end-category">
                                ${item.Type} ~ ${item.Category}
                            </div>
                        </div>
                    </div>

                `;

            });
        }
        let drinksContent = ``;
        if (drinks.length > 0) {
            drinksContent = `<h3>Drinks</h3>`
            drinks.forEach(item => {

                drinksContent += `

                    <div class="menu-item">
                        <img src="${item.CoverUrl}" alt="" />
                        <div class="menu-item-infor"> 
                            <div class="name-wrapper">
                                <div class="name-and-price">
                                    <div class="name">${item.Name}</div>
                                    <div class="price">${item.Price.toLocaleString('vi-VN')} vnd</div>
                                </div>
                                <div class="quantity"> x${item.Quantity}</div>
                            </div>
                            <hr/>
                            <div class="type-end-category">
                                ${item.Type} ~ ${item.Category}
                            </div>
                        </div>
                    </div>

                `;

            });
        }

        menuWrapper.innerHTML = `

            <section class="menu-meals">
                ${mealsContent}
            </section>
            <section class="menu-drinks">
                ${drinksContent}
            </section>

        `;

    }


}

function handleCloseDetailBtn() {

    const closeBtn = document.querySelector(".close-detail-btn");
    const reservationDetailWrapper = document.querySelector("#reservationDetailWrapper");
    closeBtn.onclick = () => {
        document.querySelector("body").classList.remove("no-scroll");
        reservationDetailWrapper.remove();
    }

}

function bindFilterTabEvents() {
    document.querySelectorAll(".filter-tab").forEach(tab => {
        tab.addEventListener("click", (e) => {
            e.preventDefault();

            const url = new URL(tab.href);
            const filter = url.searchParams.get("filter") || "All";

            history.pushState({ filter }, "", url.pathname + "?filter=" + filter);

            highLightActiveFilterReservation(filter);
            loadReservations(filter);
        });
    });
}

function bindPopStateEvent() {
    window.addEventListener("popstate", () => {
        const filter = getCurrentFilterFromURL();
        highLightActiveFilterReservation(filter);
        loadReservations(filter);
    });
}

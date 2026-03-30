
/** Handle when user click back and forward button of browser */

window.addEventListener("pageshow", function (event) {
    if (event.persisted || performance.getEntriesByType("navigation")[0]?.type === "back_forward") {
        location.reload();
    }
});


/** Render View of place order */

const nameDisplay = document.querySelector(".inner-content #customer-contact .cus-name");
const phoneDisplay = document.querySelector(".inner-content #customer-contact .cus-phone");
const addressDisplay = document.querySelector(".infor-content .inner-content #cus-address");
const defaultDisplay = document.querySelector(".infor-content .inner-content .default-infor");
const changeInforBtn = document.querySelector(".inner-content-wrapper .change-btn-wrapper button");
const totalToPay = document.querySelector("#totalToPay .price");
const placeOrderSection = document.querySelector("#placeOrderSection");
const deliveryInforWrapper = document.querySelector("#deliveryInfor");;


let inforObj = {
    inforId: null,
    paymentMethod: "PayLater"
}

async function getInforId() {

    const addressContent = document.querySelector("#addressList .address-content");
    const checkBoxList = addressContent.querySelectorAll(".select-btn");
    checkBoxList.forEach(checkbox => {

        checkbox.onclick = function() {

            checkBoxList.forEach(item => item.classList.remove("active"));
            this.classList.add("active");
            const inforId = parseInt(this.closest(".cus-infor").getAttribute("data-inforid"));
            handleConfirmButton();
        };

    });


    addressContent.querySelectorAll(".cus-infor .right-section").forEach(item => {

        item.onclick =  function (e) {

            const nameAndPhoneWrapper = this.querySelector(".cus-contact .phone-name-wrapper");
            const name = nameAndPhoneWrapper.querySelector(".name");
            const phone = nameAndPhoneWrapper.querySelector(".phone");
            const address = this.querySelector(".address");
            if (e.target.contains(address) || e.target.contains(name) || e.target.contains(phone)) {
                checkBoxList.forEach(item => item.classList.remove("active"));
                this.closest(".cus-infor").querySelector(".select-btn").classList.add("active");
                const inforId =  parseInt(this.closest(".cus-infor").getAttribute("data-inforid"));
                console.log(inforId);
                handleConfirmButton();
            }

        };

    });
}



/** Handle confirm button */
function handleConfirmButton() {

    let selectedInforId = null;
    const checkboxes = document.querySelectorAll(".cus-infor .select-btn");

    checkboxes.forEach(item => {

        if (item.classList.contains("active")) {
            selectedInforId = parseInt(item.closest(".cus-infor").getAttribute("data-inforid"));
        }

    });

    console.log(selectedInforId);

    const confirmBtn = document.querySelector(`#addressList .action-btn-wrapper button[data-action="true"]`);

    confirmBtn.onclick = () => {

        displayDeliveryInfor(selectedInforId);
        const deliveryInforList = document.querySelector("#deliveryInforList");
        const addressList = deliveryInforList.querySelector("#addressList");
        deliveryInforList.removeChild(addressList);
        deliveryInforList.parentNode.removeChild(deliveryInforList);

    };

}


function fetchPlaceOrderData() {

    fetch(`/PlaceOrder/GetPlaceOrderData`)
        .then(res => res.json())
        .then(res => {
            if (res.success == true) {
                console.log(res.infor);
                console.log(res.placeOrderItems);
                if (res.isGuest == false) {
                    // Do something of like user
                } else {
                    changeInforBtn.style.display = "none";
                }
                //displayDeliveryInfor(res);
                renderPlaceOrderItems(res.placeOrderItems);
                showTotalPriceToPay(res);
            } else {
                window.alert("Something went wrong");
            }
        });
}

async function displayDeliveryInfor(inforId) {

    const res = await fetch(`/PlaceOrder/GetPlaceOrderData`);

    const result = await res.json();

    if (inforId === null || inforId === undefined) {
        if (result.isGuest === true) {

            nameDisplay.innerText = result.infor.name;
            phoneDisplay.innerText = result.infor.phone;
            addressDisplay.innerText = result.infor.address;
            changeInforBtn.style.display = "none";
        } else {
            nameDisplay.innerText = result.defaultInfor.name;
            phoneDisplay.innerText = result.defaultInfor.phone;
            addressDisplay.innerText = result.defaultInfor.address;
            deliveryInforWrapper.setAttribute("data-inforId", result.defaultInfor.id);
            defaultDisplay.style.display = "block";
        }
    } else {
        console.log("From displayDeliveryInfor");
        console.log(result.infor);
        let orderDeliveryInfor = result.infor.filter(infor => infor.id == inforId)[0];
        console.log(orderDeliveryInfor);
        console.log("name: " + orderDeliveryInfor.name);
        nameDisplay.innerText = orderDeliveryInfor.name;
        phoneDisplay.innerText = orderDeliveryInfor.phone;
        addressDisplay.innerText = orderDeliveryInfor.address;
        deliveryInforWrapper.setAttribute("data-inforId", orderDeliveryInfor.id);
        //defaultDisplay
        orderDeliveryInfor.isSelect === true ? defaultDisplay.style.display = "block" : defaultDisplay.style.display = "none";
    }
    console.log("displayDeliveryInfor");
    inforObj.inforId = parseInt(deliveryInforWrapper.getAttribute("data-inforId"));
    console.log("id from inforObj: " + inforObj.inforId);
}

function renderPlaceOrderItems(data) {

    const itemWrapper = document.querySelector("#placeOrderItemsWrapper");
    let html = ``;
    data.forEach(item => {

        html +=
            `
                <div class="place-order-item" data-item-id="${item.productId}" data-item-type="${item.itemType}" data-item-quantity="${item.itemQuantity}"
                data-item-price="${item.productPrice}">
                    <div class="item-title">
                        <h2>Product</h2>
                        <div></div>
                        <div>Unit price</div>
                        <div>Quantity</div>
                        <div>Total price</div>
                    </div>

                    <div class="item-infor">

                        <div class="product-name">
                            <img src="${item.productCover}" />
                            <div class="item-name">
                                <p>${item.productName}</p>
                                <p> ${item.productType} ~ ${item.productCategoy} </p>
                            </div>
                        </div>
                        <div class="tmp"></div>
                        <div class="unit-price">${item.productPrice.toLocaleString('vi-VN')} VND</div>
                         <div class="quantity">${item.itemQuantity} </div>
                         <div class="total-price">${item.TotalPrice.toLocaleString('vi-VN')} VND</div>

                    </div>

                    <div class="total-section row g-0">
                        <div class="customer-message col-lg-7 col-12">
                            <p>
                                Got any special requests? Let us know — we're all ears 👂 and ready to serve 🍽️🍳
                            </p>
                            <textarea placeholder="Type your request here..."></textarea>
                        </div>

                        <div class="order-total-section col-lg-5 col-12">
                            <p>Total price (${item.itemQuantity} products): <span class="total">${item.TotalPrice.toLocaleString('vi-VN')}</span> <span>VND</span></p>
                        </div>
                    </div>
                </div>
            `;

    });
    itemWrapper.innerHTML = html;
}


function showTotalPriceToPay(res) {
    
    const total = res.placeOrderItems.reduce((sum, item) => sum + item.TotalPrice, 0);
    totalToPay.innerText = total.toLocaleString('vi-VN');

}

/** Handle change delivery infor button and show information */

function handleChangeDeliveryInfor() {

    changeInforBtn.addEventListener("click", () => {
        const deliveryInforList = document.createElement("div");
        deliveryInforList.setAttribute("id", "deliveryInforList");
        placeOrderSection.appendChild(deliveryInforList);
        showCusDeliveryInforsData();
    })

}

async function showCusDeliveryInforsData() {

    const deliveryInforList = document.querySelector("#deliveryInforList");
    if (deliveryInforList == null) {
        console.log("deliveryInforList is not created!!!");
        return;
    }

    const res = await fetch(`/DeliveryInformation/GetDeliveryInforsData`);
    const result = await res.json();
    console.log("Hello, world");
    console.log(result.listOfDeliveryInfor);

    const addressList = document.createElement("div");
    addressList.setAttribute("id", "addressList");

    const customerAddressTitle = document.createElement("div");
    customerAddressTitle.setAttribute("class", "address-title");

    customerAddressTitle.innerHTML = `
        <div>My Shipping Address</div>  
    `;

    const addessInnerContent = document.createElement("div");
    addessInnerContent.setAttribute("class", "address-content");

    result.listOfDeliveryInfor.forEach(infor => {

        addessInnerContent.innerHTML += `
            <div class="cus-infor" data-inforId="${infor.id}">
                <div class="select-infor-btn">
                    <div class="select-btn" data-select="true">
                        <div></div>
                    </div>
                </div>

                <div class="right-section">
                    <div class="cus-contact">
                        <div class="phone-name-wrapper">
                            <div class="name">${infor.name}</div> <div class=separate>|</div>
                            <div class="phone"> ${infor.phone}</div>
                        </div>
                        <button>Update</button>
                    </div>
                    <p class="address">${infor.address}</p>

                    <div class="default-wrapper">
                        ${infor.isSelect != false ? "<span>Default</span>" : ""}
                    </div>
                </div>
            </div>
        `;

    });

    const addNewAddressBtn = document.createElement("button");
    addNewAddressBtn.setAttribute("class", "add-address-btn");
    addNewAddressBtn.innerHTML = `

        <span>
            <i class="fa-solid fa-plus"></i>
        </span>
        <span>Add New Shipping Address</span>

    `;
    addessInnerContent.appendChild(addNewAddressBtn);


    addressList.appendChild(customerAddressTitle);
    addressList.appendChild(addessInnerContent);

    const actionBtnWrapper = document.createElement("div");
    actionBtnWrapper.setAttribute("class", "action-btn-wrapper");

    actionBtnWrapper.innerHTML = `
        <button data-action="false" class="red-btn">Cancel</button>
        <button data-action="true" class="red-btn">Confirm</button>
    `;

    addressList.appendChild(actionBtnWrapper);
    deliveryInforList.appendChild(addressList);

    await handleAddNewInforBtn();
    getInforId();
    highLightCheckboxForDefaultInfor();
    handleConfirmButton();
    handleUpdateBtn();
    closeAddressList();
}


/** Handle checkbox of default delivery infor */
async function getPlaceOrderData() {

    const res = await fetch(`/PlaceOrder/GetPlaceOrderData`);
    const result = await res.json();

    if (result.success === true) {
        return result;
    }

}

async function highLightCheckboxForDefaultInfor() {

    const deliveryInfor = document.querySelector("#deliveryInfor");
    document.querySelectorAll(".cus-infor .select-btn").forEach(btn => {

        btn.closest(".cus-infor").getAttribute("data-inforid") === `${deliveryInfor.getAttribute("data-inforid")}`
            ? btn.classList.add("active") : btn.classList.remove("active");

    });


}
// highLightCheckbox (when user choose other infor) --------------------------------------------------


function closeAddressList() {

    document.addEventListener("click", function (e) {
        if (e.target.matches("#addressList .action-btn-wrapper button[data-action='false']")) {
            const deliveryInforList = document.querySelector("#deliveryInforList");
            if (deliveryInforList !== null) {
                const addressList = deliveryInforList.querySelector("#addressList");
                if (addressList !== null) {
                    deliveryInforList.removeChild(addressList);
                }
                deliveryInforList.parentNode?.removeChild(deliveryInforList);
            }
        }
    });
}


async function handleAddNewInforBtn() {

    document.onclick = async function (e) {

        const addBtn = e.target.closest(".address-content .add-address-btn");

        if (addBtn) {
            console.log("ahihi");

            const deliveryInforList = document.querySelector("#deliveryInforList");
            if (deliveryInforList !== null) {
                const addressList = deliveryInforList.querySelector("#addressList");
                if (addressList !== null) {
                    deliveryInforList.removeChild(addressList);
                }

                // render new and fetch to add
                await renderNewAddressForm();
                await fetchAPIToSelectAddress();
            }
        }

    };

}

async function renderNewAddressForm() {

    const deliveryInforList = document.querySelector("#deliveryInforList");
    if (deliveryInforList == null) {
        console.log("deliveryInforList is not created!!!");
        return;
    }

    console.log("Oh lala");

    const addForm = document.createElement("div");
    addForm.setAttribute("id", "addForm");


    addForm.innerHTML = `

        <div class="form-title">New Address</div>

        <form id="addressForm" class="address-picker"action="/DeliveryInformation/AddDeliveryInfor" method="POST">
            <div class="form-wrapper">
                <div class="form-inner-wrapper">

                    <p class="errorMessage" id="emptyField"></p>

                    <div class="name-phone-form">
                        <div class="name-input-wrapper">
                            <input type="text" name="CustomerName" placeholder="Enter Name" maxlength="50" />
                        </div>
                        <div class="phone-input-wrapper">
                            <input type="text" name="Phone" placeholder="Enter Phone Number" maxlength="11" />
                            <p class="errorMessage" id="phoneError"></p>
                        </div>
                    </div>

                    <div class="input-address-wrapper">

                        <div class="custom-select-wrapper" data-level="province">
                            <div class="selected">Select Province/City</div>
                            <ul class="select-list"></ul>
                        </div>

                        <div class="custom-select-wrapper disabled" data-level="district">
                            <div class="selected">Select District</div>
                            <ul class="select-list"></ul>
                        </div>

                        <div class="custom-select-wrapper disabled" data-level="ward">
                            <div class="selected">Select Ward</div>
                            <ul class="select-list"></ul>
                        </div>
                        <input type="text" id="detailAddress" placeholder="Alley/House No., Street" maxlength="30" />
                        <input type="text" id="fullAddress" name="CustomerAddress" placeholder="Full address will be displayed here" readonly maxlength="100" />
                    </div>

                    <div class="checkbox-wrapper">
                        <input type="checkbox" name="IsSelect" hidden />
                        <div class="checkbox-box">
                            <div class="marked">
                                <i class="fa-solid fa-check"></i>
                            </div>
                        </div>

                        <span>Set as default address</span>
                    </div>
                    <p id="errorMsg" style="color:red; display:none;">Please fill in the complete address information.</p>
                    <div class="action-btn">
                        <div id="getBackBtn" class="red-btn">Get Back</div>
                        <button id="submitBtn" class="red-btn">Submit</button>
                    </div>
                </div>
            </div>
        </form>
    
    `;


    deliveryInforList.appendChild(addForm);
    handleGetBackBtnOfNewAddress();
}

async function fetchAPIToSelectAddress() {
    const API = {
        province: "https://provinces.open-api.vn/api/p/",
        district: code => `https://provinces.open-api.vn/api/p/${code}?depth=2`,
        ward: code => `https://provinces.open-api.vn/api/d/${code}?depth=2`
    };

    const state = {
        province: null,
        district: null,
        ward: null
    };

    
    const res = await fetch(API.province);
    const data = await res.json();
    const provinceList = document.querySelector('[data-level="province"] .select-list');
    provinceList.innerHTML = "";
    data.forEach(item => {
        provinceList.innerHTML += `<li data-code="${item.code}" data-name="${item.name}">${item.name}</li>`;
    });

    document.onclick =  async function (e) {
        const wrapper = e.target.closest(".custom-select-wrapper");
        if (wrapper && !wrapper.classList.contains("disabled")) {
            wrapper.querySelector(".select-list").classList.toggle("show");
        }

        const li = e.target.closest(".select-list li");
        if (li) {
            const wrapper = li.closest(".custom-select-wrapper");
            const level = wrapper.dataset.level;
            wrapper.querySelector(".selected").textContent = li.dataset.name;
            wrapper.querySelector(".select-list").classList.remove("show");

            if (level === "province") {
                state.province = li.dataset.name;
                state.district = null;
                state.ward = null;
                resetSelect("district");
                resetSelect("ward");
                enableSelect("district");
                await loadDistricts(li.dataset.code);
            }

            if (level === "district") {
                state.district = li.dataset.name;
                state.ward = null;
                resetSelect("ward");
                enableSelect("ward");
                await loadWards(li.dataset.code);
            }

            if (level === "ward") {
                state.ward = li.dataset.name;
            }

            updateFullAddress();
        }
    };

    function resetSelect(level) {
        const wrapper = document.querySelector(`[data-level="${level}"]`);
        wrapper.querySelector(".select-list").innerHTML = "";
        wrapper.querySelector(".selected").textContent = level === "district" ? "Select District" : "Select Ward";
        wrapper.classList.add("disabled");
    }

    function enableSelect(level) {
        document.querySelector(`[data-level="${level}"]`).classList.remove("disabled");
    }

    async function loadDistricts(provinceCode) {
        const res = await fetch(API.district(provinceCode));
        const data = await res.json();
        const list = document.querySelector('[data-level="district"] .select-list');
        list.innerHTML = "";
        data.districts.forEach(item => {
            list.innerHTML += `<li data-code="${item.code}" data-name="${item.name}">${item.name}</li>`;
        });
    }

    async function loadWards(districtCode) {
        const res = await fetch(API.ward(districtCode));
        const data = await res.json();
        const list = document.querySelector('[data-level="ward"] .select-list');
        list.innerHTML = "";
        data.wards.forEach(item => {
            list.innerHTML += `<li data-code="${item.code}" data-name="${item.name}">${item.name}</li>`;
        });
    }

    function updateFullAddress() {
        const { province, district, ward } = state;
        const detail = document.getElementById("detailAddress").value.trim();
        const full = [detail, ward, district, province].filter(Boolean).join(", ");
        document.getElementById("fullAddress").value = full;
    }
    document.getElementById("detailAddress").addEventListener("blur", updateFullAddress);


    document.querySelector("#addressForm .checkbox-wrapper .checkbox-box").addEventListener("click", function (e) {

        console.log("This is for setting the value of default delivery infor");
        this.classList.toggle("selected");

        const checkboxWrapper = this.closest(".checkbox-wrapper");
        const inputCheckBox = checkboxWrapper.querySelector(`input[name="IsSelect"]`);

        //inputCheckBox.value = this.classList.contains("selected") ? "true" : "false";

        if (this.classList.contains("selected")) {
            inputCheckBox.value = "true";
            inputCheckBox.checked = true;
        } else {
            inputCheckBox.value = "false";
            inputCheckBox.checked = false;
        }

    });


    // Validate & submit
    const addressForm = document.getElementById("addressForm");
    if (addressForm) {
        addressForm.addEventListener("submit", async function (e) {
            e.preventDefault();

            const { province, district, ward } = state;
            const detail = document.getElementById("detailAddress").value.trim();

            if (!province || !district || !ward || detail === "") {
                document.getElementById("errorMsg").style.display = "block";
                return;
            }

            document.getElementById("errorMsg").style.display = "none";
            //alert("Thông tin hợp lệ. Bạn có thể gửi dữ liệu lên server tại đây.");


            // submit
            const form = document.querySelector("#addressForm");
            const tokenInput = document.querySelector("input[name='__RequestVerificationToken']");
            console.log(tokenInput);
            if (!form.querySelector("input[name='__RequestVerificationToken']")) {
                const tokenInput = document.querySelector("input[name='__RequestVerificationToken']");
                if (tokenInput) {
                    form.insertAdjacentHTML("afterbegin", `
                    <input name="__RequestVerificationToken" type="hidden" value="${tokenInput.value}" />
                `);
                }
            }
            const formData = new FormData(form); 


            const phone = document.querySelector(`input[name="Phone"]`);
            console.log(phone.value);

            const res = await fetch(`/DeliveryInformation/AddDeliveryInfor`, {
                method: 'POST',
                body: formData
            });

            const result = await res.json();

            let formMessage = document.querySelector("#emptyField");
            let phoneMessage = document.querySelector("#phoneError");

            formMessage.innerText = "";
            phoneMessage.innerText = "";

            if (result.success) {
                alert("Đã lưu địa chỉ thành công!");
                form.reset();
                displayDeliveryInfor();
               
            } else {
                if (result.typeError === "emptyField") {
                    formMessage.innerText = result.message;
                }
                else if (result.typeError === "phoneError") {
                    phoneMessage.innerText = result.message;
                }
            }

        });
    }
}

/** Handle get back button of add new address form */

let getBackBtnHandler = null;

function handleGetBackBtnOfNewAddress() {
    // Nếu đã có event handler cũ, remove nó
    if (getBackBtnHandler) {
        document.removeEventListener("click", getBackBtnHandler);
    }

    // Tạo handler mới
    getBackBtnHandler = function (event) {
        if (event.target.matches("#addressForm .action-btn #getBackBtn")) {
            const deliveryInforList = document.querySelector("#deliveryInforList");
            if (deliveryInforList !== null) {
                const addForm = deliveryInforList.querySelector("#addForm");
                if (addForm !== null) {
                    deliveryInforList.removeChild(addForm);
                }
                showCusDeliveryInforsData();
            }
        }
    };

    // Gắn handler mới
    document.addEventListener("click", getBackBtnHandler);
}



/**-------------------------- Update delivery Infor --------------------------*/
async function fetchGetDeliveryInforData(inforId) {

    const res = await fetch(`/DeliveryInformation/GetDeliveryInforData?inforId=${inforId}`);
    const result = await res.json();

    if (result.success === true) {
        return result;
    } else {
        window.alert("Something wrong during fetching API fetchGetDeliveryInforData from server!!!");
    }

}


function handleUpdateBtn() {

    const updateBtn = document.querySelectorAll(".cus-infor .cus-contact button");

    updateBtn.forEach(btn => {

        btn.onclick = function (e) {

            const inforId = this.closest(".cus-infor").getAttribute("data-inforid");
            console.log(inforId);
            const deliveryInforList = document.querySelector("#deliveryInforList");
            if (deliveryInforList !== null) {
                const addressList = deliveryInforList.querySelector("#addressList");
                if (addressList !== null) {
                    deliveryInforList.removeChild(addressList);
                }

                // render new and fetch to add
                renderUpdateForm(inforId);
            }
        };

    });

}

async function renderUpdateForm(inforId) {

    const data = await fetchGetDeliveryInforData(inforId);

    const deliveryInforList = document.querySelector("#deliveryInforList");
    if (deliveryInforList == null) {
        console.log("deliveryInforList is not created!!!");
        return;
    }

    console.log("This is update form");

    const updateForm = document.createElement("div");
    updateForm.setAttribute("id", "updateForm");


    updateForm.innerHTML = `

        <div class="form-title">Update your Address</div>

        <form id="updateAddressForm" class="address-picker"action="/DeliveryInformation/AddDeliveryInfor" method="POST">
            <div class="form-wrapper">
                <div class="form-inner-wrapper">

                    <p class="errorMessage" id="emptyField"></p>

                    <input type="text" name="InforID" hidden value=${inforId} />

                    <div class="name-phone-form">
                        <div class="name-input-wrapper">
                            <input type="text" name="CustomerName" value="${data.data.name}" maxlength="50"/>
                        </div>
                        <div class="phone-input-wrapper">
                            <input type="text" name="Phone" value="${data.data.phone}" maxlength="11"/>
                            <p class="errorMessage" id="phoneError"></p>
                        </div>
                    </div>

                    <div class="input-address-wrapper">

                        <div class="custom-select-wrapper" data-level="province">
                            <div class="selected">Select Province/City</div>
                            <ul class="select-list"></ul>
                        </div>

                        <div class="custom-select-wrapper disabled" data-level="district">
                            <div class="selected">Select District</div>
                            <ul class="select-list"></ul>
                        </div>

                        <div class="custom-select-wrapper disabled" data-level="ward">
                            <div class="selected">Select Ward</div>
                            <ul class="select-list"></ul>
                        </div>
                        <input type="text" id="detailAddress" placeholder="Alley/House No., Street" maxlength="30"/>
                        <input type="text" id="fullAddress" name="CustomerAddress" value="${data.data.address}" maxlength="100" />
                    </div>

                    <div class="checkbox-wrapper ${data.data.isSelect == true ? "isDefault" : ""}">
                        <input type="checkbox" name="IsSelect" ${data.data.isSelect == true ? "checked" : ""}  
                        value = "${data.data.isSelect == true ? "true" : "false"}" hidden />
                        <div class="checkbox-box ${data.data.isSelect == true ? "selected" : ""}">
                            <div class="marked">
                                <i class="fa-solid fa-check"></i>
                            </div>
                        </div>

                        <span>Set as default address</span>
                        <p class="set-default-message">
                            You can't delete the Default Address label. Please set another address as your Default Address first.
                        </p>
                    </div>
                    <p id="errorMsg" style="color:red; display:none;">Please fill in the complete address information.</p>
                    <div class="action-btn">
                        <div id="getBackBtn" class="red-btn">Get Back</div>
                        <button id="submitBtn" class="red-btn">Submit</button>
                    </div>
                </div>
            </div>
        </form>
    `;

    deliveryInforList.appendChild(updateForm);
    handleGetBackBtnOfUpdateAddress();
    fetchAPIToUpdateAddress();
}

let getBackHandlerOfUpdateForm = null;
function handleGetBackBtnOfUpdateAddress() {
    if (getBackHandlerOfUpdateForm) {
        document.removeEventListener("click", getBackHandlerOfUpdateForm);
    }

    getBackHandlerOfUpdateForm = function (event) {
        if (event.target.matches("#updateAddressForm .action-btn #getBackBtn")) {
            const deliveryInforList = document.querySelector("#deliveryInforList");
            if (deliveryInforList !== null) {
                const addForm = deliveryInforList.querySelector("#updateForm");
                if (addForm !== null) {
                    deliveryInforList.removeChild(addForm);
                }
                showCusDeliveryInforsData();
            }
        }
    };

    document.addEventListener("click", getBackHandlerOfUpdateForm);
}

/** Fetch API to update selected delivery information */
async function fetchAPIToUpdateAddress() {
    const API = {
        province: "https://provinces.open-api.vn/api/p/",
        district: code => `https://provinces.open-api.vn/api/p/${code}?depth=2`,
        ward: code => `https://provinces.open-api.vn/api/d/${code}?depth=2`
    };

    const state = {
        province: null,
        district: null,
        ward: null
    };


    const res = await fetch(API.province);
    const data = await res.json();
    const provinceList = document.querySelector('[data-level="province"] .select-list');
    provinceList.innerHTML = "";
    data.forEach(item => {
        provinceList.innerHTML += `<li data-code="${item.code}" data-name="${item.name}">${item.name}</li>`;
    });

    document.onclick = async function (e) {
        const wrapper = e.target.closest(".custom-select-wrapper");
        if (wrapper && !wrapper.classList.contains("disabled")) {
            wrapper.querySelector(".select-list").classList.toggle("show");
        }

        const li = e.target.closest(".select-list li");
        if (li) {
            const wrapper = li.closest(".custom-select-wrapper");
            const level = wrapper.dataset.level;
            wrapper.querySelector(".selected").textContent = li.dataset.name;
            wrapper.querySelector(".select-list").classList.remove("show");

            if (level === "province") {
                state.province = li.dataset.name;
                state.district = null;
                state.ward = null;
                resetSelect("district");
                resetSelect("ward");
                enableSelect("district");
                await loadDistricts(li.dataset.code);
            }

            if (level === "district") {
                state.district = li.dataset.name;
                state.ward = null;
                resetSelect("ward");
                enableSelect("ward");
                await loadWards(li.dataset.code);
            }

            if (level === "ward") {
                state.ward = li.dataset.name;
            }

            updateFullAddress();
        }
    };

    function resetSelect(level) {
        const wrapper = document.querySelector(`[data-level="${level}"]`);
        wrapper.querySelector(".select-list").innerHTML = "";
        wrapper.querySelector(".selected").textContent = level === "district" ? "Select District" : "Select Ward";
        wrapper.classList.add("disabled");
    }

    function enableSelect(level) {
        document.querySelector(`[data-level="${level}"]`).classList.remove("disabled");
    }

    async function loadDistricts(provinceCode) {
        const res = await fetch(API.district(provinceCode));
        const data = await res.json();
        const list = document.querySelector('[data-level="district"] .select-list');
        list.innerHTML = "";
        data.districts.forEach(item => {
            list.innerHTML += `<li data-code="${item.code}" data-name="${item.name}">${item.name}</li>`;
        });
    }

    async function loadWards(districtCode) {
        const res = await fetch(API.ward(districtCode));
        const data = await res.json();
        const list = document.querySelector('[data-level="ward"] .select-list');
        list.innerHTML = "";
        data.wards.forEach(item => {
            list.innerHTML += `<li data-code="${item.code}" data-name="${item.name}">${item.name}</li>`;
        });
    }

    function updateFullAddress() {
        const { province, district, ward } = state;
        const detail = document.getElementById("detailAddress").value.trim();
        const full = [detail, ward, district, province].filter(Boolean).join(", ");
        document.getElementById("fullAddress").value = full;
    }
    document.getElementById("detailAddress").addEventListener("blur", updateFullAddress);


    document.querySelector("#updateAddressForm .checkbox-wrapper .checkbox-box").addEventListener("click", function (e) {

        console.log("This is for setting the value of default delivery infor");
        this.classList.toggle("selected");

        const checkboxWrapper = this.closest(".checkbox-wrapper");
        const inputCheckBox = checkboxWrapper.querySelector(`input[name="IsSelect"]`);

        //inputCheckBox.value = this.classList.contains("selected") ? "true" : "false";

        if (this.classList.contains("selected")) {
            inputCheckBox.value = "true";
            inputCheckBox.checked = true;
        } else {
            inputCheckBox.value = "false";
            inputCheckBox.checked = false;
        }

    });


    // Validate & submit
    const addressForm = document.getElementById("updateAddressForm");
    if (addressForm) {
        addressForm.addEventListener("submit", async function (e) {
            e.preventDefault();

            const { province, district, ward } = state;
            const detail = document.getElementById("detailAddress").value.trim();

            //if (!province || !district || !ward || detail === "") {
            //    document.getElementById("errorMsg").style.display = "block";
            //    return;
            //}

            document.getElementById("errorMsg").style.display = "none";
            //alert("Thông tin hợp lệ. Bạn có thể gửi dữ liệu lên server tại đây.");


            // submit
            const form = document.querySelector("#updateAddressForm");
            const tokenInput = document.querySelector("input[name='__RequestVerificationToken']");
            console.log(tokenInput);
            if (!form.querySelector("input[name='__RequestVerificationToken']")) {
                const tokenInput = document.querySelector("input[name='__RequestVerificationToken']");
                if (tokenInput) {
                    form.insertAdjacentHTML("afterbegin", `
                    <input name="__RequestVerificationToken" type="hidden" value="${tokenInput.value}" />
                `);
                }
            }
            const formData = new FormData(form);


            const phone = document.querySelector(`input[name="Phone"]`);
            console.log(phone.value);

            const isDefault = document.querySelector(`input[name="IsSelect"]`);
            console.log(isDefault);
            console.log(isDefault.value);

            const res = await fetch(`/DeliveryInformation/UpdateDeliveryInfor`, {
                method: 'POST',
                body: formData
            });

            const result = await res.json();

            let formMessage = document.querySelector("#emptyField");
            let phoneMessage = document.querySelector("#phoneError");

            formMessage.innerText = "";
            phoneMessage.innerText = "";

            if (result.success) {
                alert("Đã lưu địa chỉ thành công!");
                form.reset();
                displayDeliveryInfor();

            } else {
                if (result.typeError === "emptyField") {
                    formMessage.innerText = result.message;
                }
                else if (result.typeError === "phoneError") {
                    phoneMessage.innerText = result.message;
                }
            }

        });
    }
}

function choosePaymentMethod() {

    const paymentMethodBtn = document.querySelectorAll(".payment-method button");
    console.log(paymentMethodBtn);
    paymentMethodBtn.forEach(btn => {

        btn.onclick = () => {

            paymentMethodBtn.forEach(item => item.classList.remove("active"));
            btn.classList.add("active");
            console.log(btn.getAttribute("data-method"));
            inforObj.paymentMethod = btn.getAttribute("data-method");
            console.log("From inforObj (payment method): " + inforObj.paymentMethod);
        }
    });
}


async function placeOrderAction() {
    console.log("This is the place order action");
    document.querySelector("#placeOrderBtnWrapper button").disabled = true;
    console.log(document.querySelector("#placeOrderBtnWrapper button"));

    let inforId = inforObj.inforId;
    let paymentMethod = inforObj.paymentMethod || "PayLater";
    let time = document.querySelector("#orderSection #totalToPay #deliveryTime").value;

    if (!time) {
        removePlaceOrderLoader();
        alert("Please select delivery time.");
        return;
    }


    const [hours, minutes] = time.split(":").map(Number);
    const deliveryTime = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:00`;

    let placeOrderItems = [];

    document.querySelectorAll(".place-order-item").forEach(item => {
        const requirement = item.querySelector(".total-section .customer-message textarea");
        placeOrderItems.push({
            productId: parseInt(item.getAttribute("data-item-id")),
            productPrice: parseFloat(item.getAttribute("data-item-price")),
            itemQuantity: parseInt(item.getAttribute("data-item-quantity")),
            itemType: item.getAttribute("data-item-type"),
            customerRequirement: requirement ? requirement.value.trim() : ""
        });
    });

    if (placeOrderItems.length === 0) {
        removePlaceOrderLoader();
        alert("Please select at least one item to order.");
        return;
    }

    console.log(placeOrderItems);

    console.log("Information:\n");
    console.log("InforId: " + inforId + "\n");
    console.log("Payment: " + paymentMethod + "\n");
    console.log("deliveryTime: " + deliveryTime + "\n");
    console.log("placeOrderItems: \n");
    console.log(placeOrderItems);

    try {
        const response = await fetch("/PlaceOrder/PlaceOrder", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                inforId: inforId,
                paymentMethod: paymentMethod,
                deliveryTime: deliveryTime,
                placeOrderItems: placeOrderItems
            })
        });

        const result = await response.json();

        if (result.success) {
            if (result.redirectUrl) {
                window.location.href = result.redirectUrl;
            } else {
                window.location.href = "/PlaceOrder/ConfirmOrder";
            }
        } else {
            removePlaceOrderLoader();
            alert(result.message || "Failed to place order.");
        }
    } catch (error) {
        console.error("Order failed:", error.message);
        removePlaceOrderLoader();
        alert("Something went wrong. Please try again later.");
    }
}

// ---------------------------------
window.addEventListener("DOMContentLoaded", async () => {
    fetchPlaceOrderData();
    await displayDeliveryInfor();
    handleChangeDeliveryInfor();
    await showCusDeliveryInforsData();
    //--------------------------------

    choosePaymentMethod();
    handlePolicyBox();
    handleClosePolicyBox();

    const hasMeal = checkCartHasMeal();
    initFlatpickr(hasMeal);
    const input = document.querySelector("#deliveryTime");

    input.addEventListener("focus", () => {
        const hasMeal = checkCartHasMeal();
        initFlatpickr(hasMeal);
        setTimeout(() => {
            if (input._flatpickr) {
                input._flatpickr.open(); 
            }
        }, 0);
    });

    handleOnclickTimeIcon();

    const placeOrderBtn = document.querySelector("#placeOrderBtnWrapper button");
    placeOrderBtn.addEventListener("click", renderPlaceOrderLoader);
    placeOrderBtn.addEventListener("click", placeOrderAction);

});


function handlePolicyBox() {

    const policyAction = document.querySelector("#policyAction");
    policyAction.onclick = () => {

        const BfoodBookingPolicyWrapper = document.querySelector("#BfoodBookingPolicyWrapper");
        BfoodBookingPolicyWrapper.classList.add("active");

    }

}

function handleClosePolicyBox() {

    const closeBtn = document.querySelector("#bookingPolicy .btn-wrapper button");
    closeBtn.onclick = () => {
        const BfoodBookingPolicyWrapper = document.querySelector("#BfoodBookingPolicyWrapper");
        BfoodBookingPolicyWrapper.classList.remove("active");
    }

}

function checkCartHasMeal() {
    const items = document.querySelectorAll('.place-order-item[data-item-type="meals"]');
    return items.length > 0;
}

function initFlatpickr(hasMeal) {
    const input = document.querySelector("#deliveryTime");

    if (input._flatpickr) {
        input._flatpickr.destroy();
    }
    const now = new Date();
    const minDeliveryTime = new Date(now);

    if (hasMeal) {
        minDeliveryTime.setHours(minDeliveryTime.getHours() + 2);
    } else {
        minDeliveryTime.setMinutes(minDeliveryTime.getMinutes() + 10);
    }

    const sixAM = new Date(now);
    sixAM.setHours(6, 0, 0, 0);
    const elevenPM = new Date(now);
    elevenPM.setHours(23, 0, 0, 0);

    if (minDeliveryTime < sixAM) {
        minDeliveryTime.setHours(6, 0, 0, 0);
    }
    if (minDeliveryTime > elevenPM) {
        showTimeMessage();
        document.querySelector("#deliveryTime").disabled = true;
        return;
    }

    let userSelectedDate = null;
    if (input.value) {
        const parts = input.value.split(":");
        if (parts.length === 2) {
            const hour = parseInt(parts[0]);
            const minute = parseInt(parts[1]);

            
            if (!isNaN(hour) && !isNaN(minute)  && hour >= 0 && hour < 24 && minute >= 0 && minute < 60) {
                const selected = new Date(now);
                selected.setHours(hour, minute, 0, 0);

                if (selected >= minDeliveryTime && selected <= elevenPM) {
                    userSelectedDate = selected;
                }
            }
        }
    }

    const hours = String(minDeliveryTime.getHours()).padStart(2, '0');
    const minutes = String(minDeliveryTime.getMinutes()).padStart(2, '0');
    const formattedMinTime = `${hours}:${minutes}`;

    flatpickr("#deliveryTime", {
        enableTime: true,
        noCalendar: true,
        time_24hr: true,
        dateFormat: "H:i",
        altFormat: "H\\h",
        defaultDate: userSelectedDate || formattedMinTime,    
        minTime: formattedMinTime,
        maxTime: "23:00",
        minuteIncrement: 10
    });
}

function showTimeMessage() {
    const timeMessage = document.querySelector("#timeMessage");
    timeMessage.classList.add("active");
    document.querySelector("body").classList.add("no-scroll");

    policy = timeMessage.querySelector(".policy-message span").onclick = () => {

        const BfoodBookingPolicyWrapper = document.querySelector("#BfoodBookingPolicyWrapper");
        BfoodBookingPolicyWrapper.classList.add("active");

    }

}

function handleOnclickTimeIcon() {
    const icon = document.querySelector("#orderSection #totalToPay .delivery-time i");
    const input = document.querySelector("#orderSection #totalToPay #deliveryTime");

    if (icon && input) {
        icon.addEventListener("click", () => {
            const hasMeal = checkCartHasMeal(); 
            initFlatpickr(hasMeal);

            setTimeout(() => {
                if (input._flatpickr && typeof input._flatpickr.open === "function") {
                    input._flatpickr.open();
                }
            }, 0);
        });
    }
}




function removePlaceOrderLoader() {

    document.querySelector("#placeOrderBtnWrapper button").disabled = false;
    const placeOrderLoading = document.querySelector("#placeOrderLoading");
    if (placeOrderLoading) {
        placeOrderLoading.remove();
    }
}

function renderPlaceOrderLoader() {

    document.querySelector("#placeOrderBtnWrapper button").disabled = true;

    const placeOrderLoading = document.createElement("div");
    placeOrderLoading.setAttribute("id", "placeOrderLoading");

    const loadingWrapper = document.createElement("div");
    loadingWrapper.setAttribute("class", "loading-wrapper");

    let html = `
        <p class="loading-message">
            🧾 Your order is being confirmed. Almost there! ⏳
        </p>
        <div class="loading-icon-wrapper">
            <div class="dot"></div>
            <div class="dot"></div>
            <div class="dot"></div>
        </div>
    `;

    loadingWrapper.innerHTML = html;

    placeOrderLoading.appendChild(loadingWrapper);
    document.body.appendChild(placeOrderLoading);
}






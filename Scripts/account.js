window.addEventListener("pageshow", function (event) {
    if (event.persisted || performance.getEntriesByType("navigation")[0]?.type === "back_forward") {
        location.reload();
    }
});



const viewMap = {
    "Profile": "/CustomerAccount/CustomerProfile",
    "Address": "/CustomerAccount/CustomerAddress",
    "ChangePassword": "/CustomerAccount/ChangePassword",
    "CustomerBooking": "/CustomerAccount/CustomerBooking",
    "CustomerReservation": "/CustomerAccount/CustomerReservation",
    "CustomerEvent": "/CustomerAccount/CustomerEvent"
};
const content = document.getElementById("accountContent");

/** Handle Date Time from fetch */
function convertDotNetDateToInput(dateStr) {
    
    const milliseconds = parseInt(dateStr.replace(/\/Date\((\d+)\)\//, '$1'));
    const date = new Date(milliseconds);

    // Format yyyy-MM-dd
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0'); //
    const dd = String(date.getDate()).padStart(2, '0');

    return `${yyyy}-${mm}-${dd}`;
}

/** Handle profile section */
async function handleProfileSection() {

    const data = await fetchGetCustomerProfile();
    console.log(data);

    const profileInnerWrapper = document.querySelector(".profile-inner-wrapper");
    const cusName = profileInnerWrapper.querySelector("#customerName");
    const cusEmail = profileInnerWrapper.querySelector("#email");
    const cusPhone = profileInnerWrapper.querySelector("#phone");
    const cusDob = profileInnerWrapper.querySelector("#dob");
    const cover = document.querySelector(".profile-cover-inner .cover-wrapper .show-cover");
    const customerCoverFile = document.querySelector(`#updateProfileForm input[type="file"]`)

    cusName.value = data.CustomerName;
    cusEmail.innerText = data.maskedEmail;
    cusPhone.innerText = data.maskedPhone;
    if (data.DOB) cusDob.value = convertDotNetDateToInput(data.DOB);

    cover.style.backgroundImage = `url(${data.CustomerCover})`;

    let defaultCoverSrc = data.CustomerCover;
    customerCoverFile.addEventListener('change', () => {

        const file = customerCoverFile.files[0];

        if (!file) return;

        if (!file.type.startsWith('image/')) {
            alert('Please choose a valid image(JPG or PNG).');
            customerCoverFile.value = '';
            cover.style.backgroundImage = `url(${defaultCoverSrc})`;
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            cover.style.backgroundImage = `url(${e.target.result})`;

        };
        reader.readAsDataURL(file);
    });
    document.querySelectorAll(".profile-cover-inner .show-cover, .profile-cover button").forEach(el => {
        el.onclick = () => {
            customerCoverFile.click();
        };
    })

}


function submitUpdateProfileForm() {
    document.querySelector("#updateProfileForm").addEventListener("submit", async function (e) {
        e.preventDefault();

        try {

            const form = this;
            const formData = new FormData(form);
            const token = formData.get("__RequestVerificationToken");
            const response = await fetch(`/CustomerAccount/UpdateProfile`, {
                method: 'POST',
                headers: {
                    'RequestVerificationToken': token
                },
                body: formData
            });

            let nameError = document.querySelector("#nameError");
            nameError.innerText = "";

            const result = await response.json();
            if (result.success) {
                await handleProfileSection();
                renderAside();
                console.log(result.message);
            } else {
                nameError.innerText = result.message;
                console.log(result.message);
            }


        } catch (err) {
            console.log(err + " from submitUpdateProfileForm of account.js");
        }

    });

}

//async function loadTabFromPath() {
//    const segments = window.location.pathname.split("/");
//    const tabKey = segments[segments.length - 1];
//    const url = viewMap[tabKey] || viewMap["Profile"];

//    fetch(url)
//        .then(res => res.text())
//        .then(async (html) => {
//            content.innerHTML = html;
//            setActiveTab(tabKey);

//            if (tabKey === "Profile") {
//                await handleProfileSection();
//                console.log(document.querySelector("input#customerName").value);
//                submitUpdateProfileForm();
//            } else if (tabKey === "Address") {
//                await renderDeliveryItems();
//                handleAddNewInforBtn();
//                //const module = await import("./deliveryInformation.js");
//                //await module.initDeliveryInfor();
//            } else if (tabKey === "ChangePassword") {
//                const module = await import("./changePassword.js");
//                await module.initChangePassword();
//            }

//        })
//        .catch(() => {
//            content.innerHTML = "<p>Error loading content</p>";
//        });
//}

async function loadTabFromPath() {
    const segments = window.location.pathname.split("/");
    const tabKey = segments[segments.length - 1];
    const url = viewMap[tabKey] || viewMap["Profile"];

    try {
        const res = await fetch(url);

        if (res.status === 401) {
            window.location.href = "/User/Login";
            return;
        }

        const html = await res.text();
        content.innerHTML = html;
        setActiveTab(tabKey);

        if (tabKey === "Profile") {
            await handleProfileSection();
            submitUpdateProfileForm();
        } else if (tabKey === "Address") {
            await renderDeliveryItems();
            handleAddNewInforBtn();
        } else if (tabKey === "ChangePassword") {
            const module = await import("./changePassword.js");
            module.initChangePassword();
        } else if (tabKey === "CustomerBooking") {
            const module = await import("./bookingFoodsAndDrinks.js");
            module.initBookingTab();
        } else if (tabKey === "CustomerReservation") {
            const module = await import("./reservation.js");
            module.initReservation();
        }

    } catch (error) {
        content.innerHTML = "<p>Error loading content</p>";
        console.error("Fetch error:", error);
    }
}

function setActiveTab(tabKey) {
    document.querySelectorAll(".link-tab").forEach(link => {
        link.classList.toggle("active", link.dataset.tab === tabKey);
    });
}
/** Function to get customer data by fetch */
async function fetchGetCustomerProfile() {
    try {

        const response = await fetch(`/CustomerAccount/GetCustomerProfile`, {
            method: 'GET',
            headers: {
                "Accept": "application/json"
            }
        });

        if (!response.ok) {
            console.log(`HTTP error ${response.status}`);
            return undefined;
        }

        const result = await response.json();

        if (result.success) {
            return result.data;
        } else {
            console.log(result.message);
            return undefined;
        }

    } catch (err) {
        console.log(err + " from fetchGetCustomerProfile of account.js");
        return undefined;
    }
}


/** 1. Render aside */
async function renderAside() {

    const data = await fetchGetCustomerProfile();
    console.log(data);
    const customerCoverHeader = document.querySelector(".circle-wrapper .customer-cover");
    const customerNameHeader = document.querySelector(".act-nav .drop-down span");
    const customerCover = document.querySelector("#brieflyCustomer .cover img");
    const customerName = document.querySelector("#brieflyCustomer .cus-name p");

    customerCoverHeader.src = data.CustomerCover;
    customerNameHeader.innerText = data.CustomerName;
    customerCover.src = data.CustomerCover;
    customerName.innerText = data.CustomerName;
}

document.addEventListener("DOMContentLoaded", async() => {
    // High light corressponding menu item:
    document.querySelector("#accountPage").style.color = "var(--accent-color)";

    await renderAside();

    document.querySelectorAll(".link-tab").forEach(link => {
        link.addEventListener("click", function (e) {
            e.preventDefault();
            const tab = this.dataset.tab;
            const newUrl = `/CustomerAccount/Account/${tab}`;
            history.pushState(null, "", newUrl);
            loadTabFromPath();
        });
    });

    loadTabFromPath();

    window.addEventListener("popstate", loadTabFromPath);
});


/** 
 *  2. Address Page
 */


// A. Fetch API to get delivery information of customer

async function fetchDeliveryInforsData() {

    try {

        const response = await fetch(`/DeliveryInformation/GetDeliveryInforsData`);
        const result = await response.json();

        if (result.success) {
            return result.listOfDeliveryInfor;
        } else {
            console.log(result.message);
            return undefined;
        }

    } catch (err) {
        console.log(err + " from fetchDeliveryInforsData() of account.js")
    }

}

// B. Rendering delivery information of customer 

async function renderDeliveryItems() {

    const data = await fetchDeliveryInforsData();
    console.log(data[0]);
    const deliveryInforItems = document.querySelector("#deliveryInforItems");
    let html = ``;

    data.forEach(item => {

        html += `

            <div class="delivery-item-wrapper">
                <div class="delivery-item" data-item-id="${item.id}">
                    <div class="heading">
                        <div class="name-phone-wrapper">
                            <div class="name">${item.name}</div> 
                            <span class="separate">|</span>
                            <div class="phone">${item.phone}</div>
                        </div>

                        <div class="action-btn-wrapper">
                            <button class="update-btn unset-border">Update</button>
                            ${item.isSelect !== true ? '<button class="delete-btn unset-border">Delete</button>' : '<div></div>'}
                        </div>
                    </div>

                    <div class="address-card">
                        <div class="customer-address">
                            <div class="address">
                                ${item.address}
                            </div>
                        </div>
                        <div class="set-default-wrapper">
                            ${item.isSelect !== true ? '<button class="set-default-btn">Set As Default</button>' : '<div></div>'}
                        </div>
                    </div>

                    <div class="default-wrapper">
                        ${item.isSelect === true ? '<span>Default</span>' : '<div></div>'}
                    </div>
                </div>
            </div>
        
        `;

    });

    deliveryInforItems.innerHTML = html;

    const module = await import("./deliveryInformation.js");
    await module.initDeliveryInfor();
}

// C. Create Box wrapper and update delivery information
function createBoxWrapper() {
    console.log("Hello");
    const accountSection = document.querySelector("#accountSection");
    const boxWrapper = document.createElement("div");
    boxWrapper.setAttribute("id", "boxWrapper");
    accountSection.appendChild(boxWrapper);
    document.querySelector("body").classList.add("no-scroll");
}

function removeBoxWrapper() {
    const boxWrapper = document.querySelector("#boxWrapper");
    if (boxWrapper) {
        document.querySelector("body").classList.remove("no-scroll");
        boxWrapper.remove();
    }
}

function handleAddNewInforBtn() {

    const addNewInforBtn = document.querySelector(".address-title button");
    addNewInforBtn.onclick = () => {
        console.log(addNewInforBtn);
        createBoxWrapper();
        renderAddNewAddressForm();
    };

}

function renderAddNewAddressForm() {

    const boxWrapper = document.querySelector("#boxWrapper");
    if (boxWrapper === null || boxWrapper === undefined) {
        return;
    }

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
                            <input type="text" name="CustomerName" placeholder="Enter Name" maxlength="50"/>
                        </div>
                        <div class="phone-input-wrapper">
                            <input type="text" name="Phone" placeholder="Enter Phone Number"  />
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

    boxWrapper.append(addForm);
    document.querySelector("#addressForm .action-btn #getBackBtn").addEventListener("click", removeBoxWrapper);
    fetchAPIToSelectAddress();
}

async function fetchAPIToSelectAddress() {
    const API = {
        province: "https://api.mysupership.vn/v1/partner/areas/province",
        district: code => `https://api.mysupership.vn/v1/partner/areas/district?province=${code}`,
        ward: code => `https://api.mysupership.vn/v1/partner/areas/commune?district=${code}`
    };

    const state = {
        province: null,
        district: null,
        ward: null
    };

    // Load provinces
    const res = await fetch(API.province);
    const data = await res.json();
    const provinceList = document.querySelector('[data-level="province"] .select-list');
    provinceList.innerHTML = "";
    data.results.forEach(item => {
        provinceList.innerHTML += `<li data-code="${item.code}" data-name="${item.name}">${item.name}</li>`;
    });

    // Handle clicks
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
        console.log("provinceCode: " + provinceCode);
        const res = await fetch(API.district(provinceCode));
        const data = await res.json();
        console.log(data);
        const list = document.querySelector('[data-level="district"] .select-list');
        list.innerHTML = "";
        data.results.forEach(item => {
            list.innerHTML += `<li data-code="${item.code}" data-name="${item.name}">${item.name}</li>`;
        });
    }

    async function loadWards(districtCode) {
        console.log("districtCode: " + districtCode);
        const res = await fetch(API.ward(districtCode));
        if (!res.ok) {
            console.error("Ward API fetch failed: ", res.status);
            return;
        }
        const data = await res.json();
        const list = document.querySelector('[data-level="ward"] .select-list');
        list.innerHTML = "";
        data.results.forEach(item => {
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
                alert("Add new delivery address successfully");
                form.reset();
                renderDeliveryItems();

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

/**
 * 
 *  End of address page
 * 
 */







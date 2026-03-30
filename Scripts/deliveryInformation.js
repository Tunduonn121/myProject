
export async function initDeliveryInfor() {
    handleUpdateInforBtn();
    handleRemoveBtn();
    handleSetDefaultBtn();
}


async function fetchGetDeliveryInforData(inforId) {

    const res = await fetch(`/DeliveryInformation/GetDeliveryInforData?inforId=${inforId}`);
    const result = await res.json();

    if (result.success === true) {
        return result;
    } else {
        window.alert("Oops! It looks like this address has been removed or something went wrong.");
        return undefined;
    }

}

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

async function renderDeliveryItems() {

    const data = await fetchDeliveryInforsData();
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

    handleUpdateInforBtn();
    handleRemoveBtn();
    handleSetDefaultBtn();
}

/**
 * 
 *  Create And handle update delivery information form
 * 
 */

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

function handleUpdateInforBtn() {

    const updateInforBtn = document.querySelectorAll(".update-btn");

    updateInforBtn.forEach(btn => {

        btn.onclick = function (e) {

            const inforId = this.closest(".delivery-item").getAttribute("data-item-id");
            console.log(inforId);
            createBoxWrapper();
            renderUpdateForm(inforId);
        };

    });
}

async function renderUpdateForm(inforId) {

    const data = await fetchGetDeliveryInforData(inforId);

    const boxWrapper = document.querySelector("#boxWrapper");

    if (data === undefined) {
        boxWrapper.remove();
        return;
    }

    if (boxWrapper === null || boxWrapper === undefined) {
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
                            <input type="text" name="CustomerName" value="${data.data.name}" maxlength="50" />
                        </div>
                        <div class="phone-input-wrapper">
                            <input type="text" name="Phone" value="${data.data.phone}"  />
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
                        <input type="text" id="fullAddress" name="CustomerAddress" value="${data.data.address}" readonly maxlength="100" />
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

    boxWrapper.appendChild(updateForm);
    document.querySelector("#updateAddressForm .action-btn #getBackBtn").addEventListener("click", removeBoxWrapper);
    fetchAPIToUpdateAddress();
}

async function fetchAPIToUpdateAddress() {
    //const API = {
    //    province: "https://provinces.open-api.vn/api/p/",
    //    district: code => `https://provinces.open-api.vn/api/p/${code}?depth=2`,
    //    ward: code => `https://provinces.open-api.vn/api/d/${code}?depth=2`
    //};

    //const state = {
    //    province: null,
    //    district: null,
    //    ward: null
    //};


    //const res = await fetch(API.province);
    //const data = await res.json();
    //const provinceList = document.querySelector('[data-level="province"] .select-list');
    //provinceList.innerHTML = "";
    //data.forEach(item => {
    //    provinceList.innerHTML += `<li data-code="${item.code}" data-name="${item.name}">${item.name}</li>`;
    //});

    //document.onclick = async function (e) {
    //    const wrapper = e.target.closest(".custom-select-wrapper");
    //    if (wrapper && !wrapper.classList.contains("disabled")) {
    //        wrapper.querySelector(".select-list").classList.toggle("show");
    //    }

    //    const li = e.target.closest(".select-list li");
    //    if (li) {
    //        const wrapper = li.closest(".custom-select-wrapper");
    //        const level = wrapper.dataset.level;
    //        wrapper.querySelector(".selected").textContent = li.dataset.name;
    //        wrapper.querySelector(".select-list").classList.remove("show");

    //        if (level === "province") {
    //            state.province = li.dataset.name;
    //            state.district = null;
    //            state.ward = null;
    //            resetSelect("district");
    //            resetSelect("ward");
    //            enableSelect("district");
    //            await loadDistricts(li.dataset.code);
    //        }

    //        if (level === "district") {
    //            state.district = li.dataset.name;
    //            state.ward = null;
    //            resetSelect("ward");
    //            enableSelect("ward");
    //            await loadWards(li.dataset.code);
    //        }

    //        if (level === "ward") {
    //            state.ward = li.dataset.name;
    //        }

    //        updateFullAddress();
    //    }
    //};

    //function resetSelect(level) {
    //    const wrapper = document.querySelector(`[data-level="${level}"]`);
    //    wrapper.querySelector(".select-list").innerHTML = "";
    //    wrapper.querySelector(".selected").textContent = level === "district" ? "Select District" : "Select Ward";
    //    wrapper.classList.add("disabled");
    //}

    //function enableSelect(level) {
    //    document.querySelector(`[data-level="${level}"]`).classList.remove("disabled");
    //}

    //async function loadDistricts(provinceCode) {
    //    const res = await fetch(API.district(provinceCode));
    //    const data = await res.json();
    //    const list = document.querySelector('[data-level="district"] .select-list');
    //    list.innerHTML = "";
    //    data.districts.forEach(item => {
    //        list.innerHTML += `<li data-code="${item.code}" data-name="${item.name}">${item.name}</li>`;
    //    });
    //}

    //async function loadWards(districtCode) {
    //    const res = await fetch(API.ward(districtCode));
    //    const data = await res.json();
    //    const list = document.querySelector('[data-level="ward"] .select-list');
    //    list.innerHTML = "";
    //    data.wards.forEach(item => {
    //        list.innerHTML += `<li data-code="${item.code}" data-name="${item.name}">${item.name}</li>`;
    //    });
    //}

    //function updateFullAddress() {
    //    const { province, district, ward } = state;
    //    const detail = document.getElementById("detailAddress").value.trim();
    //    const full = [detail, ward, district, province].filter(Boolean).join(", ");
    //    document.getElementById("fullAddress").value = full;
    //}
    //document.getElementById("detailAddress").addEventListener("blur", updateFullAddress);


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

    // ----------------------------------------------------------------------------------------------------------------------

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

            //const { province, district, ward } = state;
            const detail = document.getElementById("detailAddress").value.trim();

            //if (!province || !district || !ward || detail === "") {
            //    document.getElementById("errorMsg").style.display = "block";
            //    return;
            //}

            const fullAddress = document.querySelector("#fullAddress").value.trim();

            if (fullAddress.split(",").length < 4) {
                document.getElementById("errorMsg").style.display = "block";
                return;
            }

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
                alert("Update delivery information successfully");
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
 *  Delete delivery information of customer
 * 
 */

function showEnsureMessage(message) {

    const ensureRemoveBox = document.querySelector("#ensureRemove");
    ensureRemoveBox.querySelector("p").innerText = message;
    ensureRemoveBox.classList.add("active");
    document.querySelector("body").classList.add("no-scroll");
}

function acceptOptionFromEnsureBox() {
    return new Promise((resolve) => {
        const ensureRemoveBox = document.querySelector("#ensureRemove");
        const getBackBtn = ensureRemoveBox.querySelector(`button[data-ensure="false"]`);
        const yesBtn = ensureRemoveBox.querySelector(`button[data-ensure="true"]`);

        getBackBtn.addEventListener('click', function (e) {
            ensureRemoveBox.classList.remove("active");
            document.querySelector("body").classList.remove("no-scroll");
            resolve(this.getAttribute("data-ensure"));
        });

        yesBtn.addEventListener('click', function (e) {
            ensureRemoveBox.classList.remove("active");
            document.querySelector("body").classList.remove("no-scroll");
            resolve(this.getAttribute("data-ensure"));
        });
    });

}

function handleRemoveBtn() {
    const removeBtns = document.querySelectorAll(".delivery-item .heading .delete-btn");
    removeBtns.forEach(btn => {

        btn.onclick = function () {

            const inforId = this.closest(".delivery-item").getAttribute("data-item-id");
            console.log(inforId);
            showEnsureMessage("Are your sure that you want to remove this delivery information");
            acceptOptionFromEnsureBox().then(option => {
                if (option === "true") {
                    fetchRemoveDeliveryInfor(true, inforId)
                }
                else if (option === "false") {
                    fetchRemoveDeliveryInfor(false, inforId)
                }
            })

        };

    });
}


async function fetchRemoveDeliveryInfor(verify, inforId) {
    if (verify === false) {
        return;
    }

    try {

        const id = parseInt(inforId);

        const response = await fetch(`/DeliveryInformation/DeleteDeliveryInforById`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ inforId: id })
        });

        const result = await response.json();

        if (result.success) {
            console.log("OKE")
            renderDeliveryItems();
        } else {
            console.log(result.message);
            window.alert("Oops! It looks like this address has been removed or something went wrong.");
        }

    } catch (err) {
        console.log(err + " at fetchRemoveDeliveryInfor() of deliveryInformation.js")
    }
}



/**
 * 
 *  Set Default for customer's delivery information
 * 
 */

function handleSetDefaultBtn() {

    const setDefaultBtns = document.querySelectorAll(".delivery-item .address-card .set-default-btn");
    setDefaultBtns.forEach(btn => {

        btn.onclick = function (e) {
            const inforId = this.closest(".delivery-item").getAttribute("data-item-id");
            console.log(inforId);
            fetchAPIToSetDefault(inforId);
        }

    });

}

async function fetchAPIToSetDefault(inforId) {

    try {
        const id = parseInt(inforId);
        const response = await fetch(`/DeliveryInformation/SetDeliveryInforAsDefault`, {
            method: 'POST',
            headers: {
                'Content-Type': "application/json"
            },
            body: JSON.stringify({ inforId: id })
        });

        const res = await response.json();

        if (res.success) {
            console.log("OKE");
            renderDeliveryItems();
        } else {
            console.log(res.message);
            window.alert("Oops! It looks like this address has been removed or something went wrong.");
        }

    } catch (err) {
        console.log(err + " at fetchAPIToSetDefault function of deliveryInformation.js");
    }

}






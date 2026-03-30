
window.addEventListener("pageshow", function (event) {
    if (event.persisted || performance.getEntriesByType("navigation")[0]?.type === "back_forward") {
        location.reload();
    }
});

async function fetchCustomerDeliveryInfor(customerId) {

    try {

        const response = await fetch(`/UserManagement/GetDeliveryInfor?customerId=${customerId}`);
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
        console.log(err.message + " from isCustomerHasDeliveryInfor at userManagement");
    }

}

async function loadDeliveryInfor(customerId) {

    const data = await fetchCustomerDeliveryInfor(customerId);

    if (!data || data.length === 0) {
        console.log("this customer does not have delivery information!");
    } else {
        renderDeliveryInfor(data);
        handleRefeshBtn(customerId);
    }

}
function renderDeliveryInfor(data) {

    const oldWrapper = document.querySelector("#outerWrapper");
    if (oldWrapper) {
        oldWrapper.remove();
    }
    console.log(data);
    const body = document.querySelector("body");
    body.classList.add("no-scroll");
    const wrapper = document.createElement("div");
    wrapper.setAttribute("id", "outerWrapper");

    const closeBtn = document.createElement("button");
    closeBtn.setAttribute("class", "close-btn");
    closeBtn.innerHTML = `<i class="fa-solid fa-rectangle-xmark"></i>`;


    const deliveryInforContent = document.createElement("div");
    deliveryInforContent.setAttribute("id", "deliveryInforContent");
    deliveryInforContent.innerHTML = `load...`;
    deliveryInforContent.innerHTML = `

        <div class="title">
            <span>Address</span>
            <button class="btn btn-primary refresh-btn">Refresh</button>
        </div>
        <input type="text" id="addressSearch" placeholder="Search address..." />
        <div class="inner-content">
        </div>
    
    `;

    wrapper.appendChild(closeBtn);
    wrapper.appendChild(deliveryInforContent);
    body.appendChild(wrapper);
    handleCloseDeliveryInforDetail();

    let innerContent = document.querySelector("#deliveryInforContent .inner-content");
    data.forEach(item => {

        let html = `

            <div class="content-item" data-id="${item.InforID}">
                <div class="cus-infor">
                    <div class="name-phone">
                        <p class="name">${item.CustomerName}</p>
                        <div class="separate">|</div>
                        <p class="phone">${item.Phone}</p>
                    </div>
                    <div class="delete-btn-wrapper">
                       ${item.IsSelect === true ? "" : '<button class="delete-btn">delete</button>'}
                    </div>
                </div>
                <div class="cus-address">
                    ${item.CustomerAddress}
                </div>
                ${item.IsSelect === true ? '<div class="tag-default">Default</div>' : ""}
            </div>
        
        `;
        innerContent.innerHTML += html;
    });

    document.querySelector("#addressSearch").addEventListener("input", function () {
        const keyword = this.value.trim().toLowerCase();
        const filtered = data.filter(item => item.CustomerAddress.toLowerCase().includes(keyword));
        updateInnerContent(filtered);
    });
    handleRemoveBtn(data[0].CustomerID);
    if (data.length > 0) {
        handleRefeshBtn(data[0].CustomerID);
    }
}
function updateInnerContent(filteredData) {
    let innerContent = document.querySelector("#deliveryInforContent .inner-content");
    innerContent.innerHTML = ""; // clear old

    filteredData.forEach(item => {
        let html = `
            <div class="content-item" data-id="${item.InforID}">
                <div class="cus-infor">
                    <div class="name-phone">
                        <p class="name">${item.CustomerName}</p>
                        <div class="separate">|</div>
                        <p class="phone">${item.Phone}</p>
                    </div>
                    <div class="delete-btn-wrapper">
                        ${item.IsSelect === true ? "" : '<button class="delete-btn">delete</button>'}
                    </div>
                </div>
                <div class="cus-address">
                    ${item.CustomerAddress}
                </div>
                ${item.IsSelect === true ? '<div class="tag-default">Default</div>' : ""}
            </div>
        `;
        innerContent.innerHTML += html;
    });
    handleRemoveBtn(filteredData[0].CustomerID);
    handleRefeshBtn(filteredData[0].CustomerID);
}

function handleRefeshBtn(customerId) {
    const btn = document.querySelector(".refresh-btn");
    console.log(customerId);
    const newBtn = btn.cloneNode(true);
    btn.parentNode.replaceChild(newBtn, btn);

    newBtn.onclick = async () => {
        const data = await fetchCustomerDeliveryInfor(customerId);
        if (!data || data.length === 0) {
            renderDeliveryInfor([]);
        } else {
            renderDeliveryInfor(data);
        }
    };
}
function showEnsureMessage(message) {
    const ensureRemoveBox = document.querySelector("#ensureRemove");
    ensureRemoveBox.querySelector("p").innerText = message;
    ensureRemoveBox.classList.add("active");
}

function acceptOptionFromEnsureBox() {
    console.log("adsasdasd");
    return new Promise((resolve) => {
        const ensureRemoveBox = document.querySelector("#ensureRemove");
        const getBackBtn = ensureRemoveBox.querySelector(`button[data-ensure="false"]`);
        const yesBtn = ensureRemoveBox.querySelector(`button[data-ensure="true"]`);

        getBackBtn.addEventListener('click', function (e) {
            ensureRemoveBox.classList.remove("active");
            resolve(this.getAttribute("data-ensure"));
        });

        yesBtn.addEventListener('click', function (e) {
            ensureRemoveBox.classList.remove("active");
            resolve(this.getAttribute("data-ensure"));
        });
    });

}
function handleCloseDeliveryInforDetail() {

    const btn = document.querySelector(".close-btn");
    btn.onclick = () => {
        document.querySelector("body").classList.remove("no-scroll");
        document.querySelector("#outerWrapper").remove();
        document.querySelector("#ensureRemove").classList.remove("active");
    }
}

function handleRemoveBtn(customerId) {
    const removeBtns = document.querySelectorAll(".delete-btn-wrapper .delete-btn");
    removeBtns.forEach(btn => {

        btn.onclick = function () {

            const inforId = this.closest(".content-item").dataset.id;
            console.log(inforId);
            showEnsureMessage("Are your sure that you want to remove this delivery information");
            acceptOptionFromEnsureBox().then(option => {
                if (option === "true") {
                    fetchRemoveDeliveryInfor(true, inforId, customerId);
                }
                else if (option === "false") {
                    fetchRemoveDeliveryInfor(false, inforId, customerId);
                }
            })

        };

    });
}

async function fetchRemoveDeliveryInfor(verify, inforId, customerId) {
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
            body: JSON.stringify({ inforId: id, customerId: customerId })
        });

        const result = await response.json();

        if (result.success) {
            console.log("OKE")
            console.log(result.data);
            renderDeliveryInfor(result.data);
        } else {
            console.log(result.message);
            window.alert("Oops! It looks like this address has been removed or something went wrong.");
        }

    } catch (err) {
        console.log(err + " at fetchRemoveDeliveryInfor() of deliveryInformation.js")
    }
}




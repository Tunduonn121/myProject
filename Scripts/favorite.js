
window.addEventListener("pageshow", function (event) {
    if (event.persisted || performance.getEntriesByType("navigation")[0]?.type === "back_forward") {
        location.reload();
    }
});
/** Function to get favorite items  */
async function GetFavoriteItemData() {
    const res = await fetch(`/Favorite/GetFavoriteItemData`);
    const result = await res.json();

    if (result.success) {
        return result.Items;
    } else {
        console.log(result.message);
    }
}

/** Function to render favorite items  */
async function renderFavoriteItems() {
    const data = await GetFavoriteItemData();
    console.log(data);
    let count = 0;
    if (data != undefined) {

        const titleItem = document.querySelector(".favorite-items-wrapper .title-items");
        const actionAll = document.querySelector(".action-all");

        titleItem.style.display = "flex";
        actionAll.style.display = "flex";

        const itemsWrapper = document.querySelector("#itemsWrapper");
        const numWrapper = document.querySelector(".action-all .number-of-product .num");
        let html = ``;

        data.forEach(item => {
            const url = relatedProductUrl(item.itemType, item.productType, item.productCategory);
            html += `
            <div class="item-wrapper">
                <div class="product-name">
                    <img src="${item.productCover}" alt="" />
                    <div class="name-wrapper">
                        <p class="name">${item.productName}</p>
                        <p class="type-and-category"> ${item.productType} ~ ${item.productCategory} </p>
                    </div>
                </div>

                <div class="price">${item.productPrice.toLocaleString('vi-VN')} VND</div>

                <div class="item-action">
                    <a href="javascript:void(0)" onclick="addFavoriteItemtoCart(${item.productId}, '${item.itemType}')">Add To Cart</a>
                    <a href="javascript:void(0)" onclick="removeFavoriteItem(${item.productId}, '${item.itemType}')">Remove</a>
                    <a href="${url}">Related Products</a>
                </div>
            </div>
        `;
            count++;
        });
        itemsWrapper.innerHTML = html;
        numWrapper.innerText = count;
        displayNumberOfFavoriteItem();
    } else {
        renderEmptyFavoriteList();
        displayNumberOfFavoriteItem();
    }
}


/** Render empty favorite list */
function renderEmptyFavoriteList() {

    const titleItem = document.querySelector(".favorite-items-wrapper .title-items");
    const actionAll = document.querySelector(".action-all");

    titleItem.style.display = "none";
    actionAll.style.display = "none";

    const itemsWrapper = document.querySelector("#itemsWrapper");
    itemsWrapper.innerHTML = ``;

    const favoriteItemsEmptyWrapper = document.createElement("div");
    favoriteItemsEmptyWrapper.setAttribute("id", "favoriteItemsEmptyWrapper");

    favoriteItemsEmptyWrapper.innerHTML = `
        <div class="empty-img-wrapper">
            <img src="/Content/images/imagesOfFavoriteSection/emptyFavoriteList.jpg" alt="" />

            <p class="message"> Oops! Your favorites list is empty </p>

            <div class="btn-wrapper">
                <a class="red-btn" href="/Menu/Menu" id="toMenuPage">Go To Menu</a>
                <a class="red-btn" href="/Cart/Cart" id="toCartPage">Go To Cart</a>
            </div>
        </div>
    `
    itemsWrapper.appendChild(favoriteItemsEmptyWrapper);

    

}

/** Handle related products */

function relatedProductUrl(itemType, productType, category) {

    const baseUrl = `/Menu/Menu`;

    if (itemType === "meals") {
        const params = new URLSearchParams({
            option: "meals",
            period: productType,
            category: category
        });
        return `${baseUrl}?${params.toString()}`;
    } else if (itemType === "drinks") {
        const params = new URLSearchParams({
            option: "drinks",
            drinkType: productType,
            category: category
        });
        return `${baseUrl}?${params.toString()}`
    }

}

/** Remove favorite item */

async function fetchRemoveFromFavorite(verify, id, itemType) {
    if (verify === false) {
        return;
    }

    try {
        const response = await fetch(`/Favorite/RemoveFromFavorite`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ id, itemType })
        });

        const result = await response.json();

        if (result.message) {
            renderFavoriteItems();
            console.log(result.message);
        } else {
            console.log(result.message);
        }

    } catch (error) {
        console.log("Fetch error: " + error.message);
    }
}

/** Ensure box message */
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
            resolve(option = this.getAttribute("data-ensure"));
        });

        yesBtn.addEventListener('click', function (e) {
            ensureRemoveBox.classList.remove("active");
            document.querySelector("body").classList.remove("no-scroll");
            resolve(option = this.getAttribute("data-ensure"));
        });
    });

}

function removeFavoriteItem(id, itemType) {
    const message = "Are your sure you want to remove this item from your list";
    showEnsureMessage(message);
    acceptOptionFromEnsureBox().then(option => {

        if (option === "true") {
            fetchRemoveFromFavorite(true, id, itemType);
        } else if(option === "false") {
            fetchRemoveFromFavorite(false, id, itemType);
        }
    });
}

/** Add item from favorite to cart */

async function addFavoriteItemtoCart(id, itemType) {

    try {

        const response = await fetch(`/Cart/AddCart`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                id: id,
                itemType: itemType
            })
        });

        const result = await response.json();

        if (result.success) {
            fetchCartData();
            renderAddCartMessage(3000, result.message);
        } else {
            window.alert(result.message);
        }

    } catch (error) {
        console.log("Error from addFavoriteItemtoCart: " + error.message);
    }

}

/** Render message add to cart successfully */

let cartTimeOutId = null;

function renderAddCartMessage(second, message) {

    const messageWrapper = document.querySelector("#addCartMessageWrapper");
    messageWrapper.querySelector("#addCartMessage p").innerText = message;
    if (messageWrapper.classList.contains("active")) return;

    if (cartTimeOutId) {
        clearTimeout(cartTimeOutId);
        cartTimeOutId = null;
    }

    messageWrapper.classList.add("active");
    cartTimeOutId = setTimeout(() => {
        messageWrapper.classList.remove("active");
    }, second);

}

/** Remove all items from favorite */

// Fetch API to remove ALl 
async function fetchRemoveAll(verify) {
    if (verify === false) {
        return;
    }

    try {

        const response = await fetch(`/Favorite/RemoveAll`, {
            method: 'POST'
        });

        const result = await response.json();

        if (result.success) {
            renderFavoriteItems();
            console.log(result.message);
        } else {
            console.loog(result.message);
        }

    } catch (error) {
        console.log("Error from fetchRemoveAll: " + error.message);
    }
}

function removeAll() {

    const message = "Are your sure you want to remove All items from your list";
    showEnsureMessage(message);
    acceptOptionFromEnsureBox().then(option => {

        if (option === "true") {
            fetchRemoveAll(true);
        } else if (option === "false") {
            fetchRemoveAll(false);
        }
    });

}

/** Add all favorite items to cart */

async function addAllToCart() {

    try {

        const response = await fetch(`/Favorite/AddAllToCart`, {
            method: 'POST',
        });

        const result = await response.json();

        if (result.success) {
            fetchCartData();
            renderAddCartMessage(3000, result.message);
            console.log(result.message);
        } else {
            console.log(result.message);
        }

    } catch (error) {
        console.log("Error from addAllToCart: " + error.message);
    }

}

// -------------------------------------------------------------------------------------------------- //
document.addEventListener("DOMContentLoaded", async () => {

    await renderFavoriteItems();

    const messageWrapper = document.querySelector("#addCartMessageWrapper");
    const message = messageWrapper.querySelector("#addCartMessage");

    if (!messageWrapper || !message) return;

    messageWrapper.addEventListener('click', (event) => {

        if (!message.contains(event.target)) {

            if (cartTimeOutId) {
                clearTimeout(cartTimeOutId);
                cartTimeOutId = null;
            }

            messageWrapper.classList.remove("active");
        }

    })

});

/** Filter */
const dropdownClick = document.querySelectorAll(".filter-items-wrapper .dropdown-click");
dropdownClick.forEach(item => {

    item.querySelector("h4").onclick = function () {

        this.closest(".dropdown-click").classList.toggle("clicked");

    }

});





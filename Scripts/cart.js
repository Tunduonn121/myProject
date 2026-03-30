

/** Handle when user click back and forward button of browser */

window.addEventListener("pageshow", function (event) {
    if (event.persisted || performance.getEntriesByType("navigation")[0]?.type === "back_forward") {
        location.reload();
    }
});


/** Handle scroll of cart preview */


const allCartItemsWrapper = document.querySelector(".all-cart-items-wrapper");
const cartPreview = document.querySelector("#previewCart");

function showCartPreviewOnScroll() {

    let fromTop = allCartItemsWrapper.offsetTop;
    let fromBottom = allCartItemsWrapper.offsetHeight;
    if (window.scrollY <= fromTop + fromBottom) {
        cartPreview.classList.add("preview-scroll-top");
    } else {
        cartPreview.classList.remove("preview-scroll-top");
    }
    
}

window.addEventListener("load", showCartPreviewOnScroll);
window.addEventListener("scroll", showCartPreviewOnScroll);

// ------------------------------------------------------------------------------------------------------------------------------ //

const displayCartProductQuantity = document.querySelector(".circle-wrapper .display-number");

function renderSupportBar() {
    document.querySelector(".title-items").style.display = "flex";
    document.querySelector("#previewCart").style.display = "flex";
}

fetch(`/Cart/GetCartData`)
    .then(res => res.json())
    .then(res => {
        if (!res.isCartEmpty) {
            //document.querySelector("#emptyCart").style.display = "none";
            renderEmptyCartSection(false);
            renderCartItems(res.items);
            renderSupportBar();
            handleCustomizeQuantity();
            customizeQuantity();
            removeCartItem();
            selectAllItems();
            selectAllItemBtnOnclick();
            handleSelectIndividualItem(false);
            KeepHighlightCheckBox(res.items)
            showDetail();
        }
        else {
            console.log(res.message);
            document.querySelector(".title-items").style.display = "none";
            document.querySelector("#previewCart").style.display = "none";
            renderEmptyCartSection(true);
        }

    });

function renderCartItems(data) {

    const cartItemsWrapper = document.querySelector("#cartItemsWrapper");

    let html = ``;
    let count = 0;
    data.forEach(item => {
        const url = relatedProductUrl(item.itemType, item.productType, item.productCategoy);
        html += `

            <section class="cart-item-wrapper" data-id="${item.productId}" data-type="${item.itemType}">
                 <div class="checkbox-wrapper">
                    <input type="checkbox" />
                    <div class="checkbox-box">
                        <div class="marked">
                            <i class="fa-solid fa-check"></i>
                        </div>
                    </div>
                 </div>
                 <div class="product-name">
                    <img src="${item.productCover}" />
                    <div class="item-name">
                        <p>${item.productName}</p>
                        <p> ${item.productType} ~ ${item.productCategoy} </p>
                    </div>
                 </div>
                 <div class="unit-price">${item.productPrice.toLocaleString('vi-VN')} VND</div>
                 <div class="quantity">
                 
                    <button class="decrease-btn">-</button>
                    <input type="text" pattern="[0-9]*" value=${item.itemQuantity} />
                    <button class="increase-btn">+</button>
                 
                 </div>
                 <div class="total-price">${item.TotalPrice.toLocaleString('vi-VN')} VND</div>
                 <div class="action">
                    <p style="margin-bottom: 8px;">
                        <a class="remove-option" href="javascript:void(0)">Remove</a>
                    </p>
                    <a href="${url}#menu">Related Products</a>
                 </div>

            </section>
    
        `
        count++;
    });
    /** Show quantity of product */
    displayCartProductQuantity.innerText = count;
    count > 0 ? displayCartProductQuantity.classList.add("active") : displayCartProductQuantity.classList.remove("active");
    cartItemsWrapper.innerHTML = html;

}


/** Related Products */
function relatedProductUrl(itemType, productType, category) {

    const baseUrl = '/Menu/Menu';

    if (itemType === 'meals') {
        const params = new URLSearchParams({
            option: 'meals',
            period: productType,
            category: category,
            pageSize: 6
        })
        return `${baseUrl}?${params.toString()}`;
    }
    else if (itemType === 'drinks') {
        const params = new URLSearchParams({
            option: 'drinks',
            drinkType: productType,
            category: category,
            pageSize: 6
        })
        return `${baseUrl}?${params.toString()}`;
    }
    
}


/** Handle input just only number */

function handleCustomizeQuantity() {

    document.querySelectorAll(`.cart-item-wrapper .quantity input[type="text"]`).forEach(input => {

        let prevValue = parseInt(input.value);

        console.log(prevValue);

        input.addEventListener('keydown', function (e) {

            const allowedKey = ["Backspace", "Enter", "ArrowLeft", "ArrowRight"];

            if (e.key === "0" && this.value.length == 0) {

                e.preventDefault();
            }

            if (/^[0-9]*$/.test(e.key) || allowedKey.includes(e.key)) {
                return;
            }

            e.preventDefault();

        });

        input.addEventListener('blur', function () {
            if (prevValue > 100) {
                prevValue = 100;
            }
            console.log("PrevValue: " + prevValue);
            let currentValue = this.value.trim();

            if (currentValue === "" || currentValue === "0") {
                this.value = prevValue;
            } else if (/^0[0-9]+/.test(currentValue)) {
                this.value = currentValue.replace(/^0+/, "");
            } else {
                prevValue = this.value;
            }
        });

        input.addEventListener('paste', function (e) {
            e.preventDefault();
        });

    })

}



/** Fetch updateCart */
function UpdateQuantity(id, itemType, currentValue, quantityInput, totalPriceEl) {

    // fetch...
    console.log(id + ", " + currentValue);
    fetch(`/Cart/UpdateQuantity`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            id: id,
            itemType: itemType,
            itemQuantity: parseInt(currentValue),
        })
    }).then(res => res.json())
        .then(res => {

            if (res.success) {
                quantityInput.value = res.quantity
                totalPriceEl.innerText = res.totalPrice.toLocaleString('vi-VN') + " VND"
            }
            showDetail();
        });


}

/** Fetch remove cart item */

function fetchRemoveItem(verify, id, itemType) {

    if (verify === false) {
        return;
    }

    fetch(`/Cart/DeleteItem`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ id: id, itemType: itemType })
    }).then(res => res.json())
        .then(res => {
            if (res.success) {
                renderCartItems(res.items); 
                handleCustomizeQuantity();  
                customizeQuantity();  
                removeCartItem(); 
                handleSelectIndividualItem(false);
                KeepHighlightCheckBox(res.items);
                showDetail();
            }
            else {
                console.log("something go wrong!!!");
            }
        });

}
/** Keep high light check box after render */
function KeepHighlightCheckBox(items) {

    items.forEach(i => {
        if (i.isSelected === true) {
            document.querySelector(`.cart-item-wrapper[data-id="${i.productId}"] .checkbox-box`).classList.add("selected");
        }
    });
}



function removeCartItem() {

    const cartItems = document.querySelectorAll(".cart-item-wrapper");

    cartItems.forEach(itemWrapper => {

        const removeOption = itemWrapper.querySelector('.remove-option');
        const id = itemWrapper.dataset.id;
        const itemType = itemWrapper.dataset.type;

        removeOption.addEventListener('click', () => {
            fetchRemoveItem(true, id, itemType);
        });

    });

}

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

/** Render Bfood alert message */

function renderBfoodMessage() {
    const BfoodAlertWrapper = document.querySelector("#BfoodAlertWrapper");
    BfoodAlertWrapper.classList.add("active");
    document.querySelector("body").classList.add("no-scroll");
}

function removeAlertMessageOnclick() {
    const BfoodAlertWrapper = document.querySelector("#BfoodAlertWrapper");
    BfoodAlertWrapper.classList.remove("active");
    document.querySelector("body").classList.remove("no-scroll");
}

/** Handle customize quantity */
function customizeQuantity() {

    const cartItems = document.querySelectorAll(".cart-item-wrapper");

    cartItems.forEach(itemWrapper => {

        const decreaseBtn = itemWrapper.querySelector(".decrease-btn");
        const increaseBtn = itemWrapper.querySelector(".increase-btn");
        const quantityInput = itemWrapper.querySelector(`input[type="text"]`);
        const totalPriceEl = itemWrapper.querySelector(".total-price");
        const id = itemWrapper.dataset.id;
        const itemType = itemWrapper.dataset.type;



        console.log(decreaseBtn);
        // onclick event
        decreaseBtn.addEventListener('click', () => {

            let currentValue = parseInt(quantityInput.value);
            if (currentValue > 1) {
                currentValue--;
                UpdateQuantity(id, itemType, currentValue, quantityInput, totalPriceEl)
            } else {
                // remove by calling api remove...
                message = "Are you sure you want to remove this item from your cart?";
                showEnsureMessage(message);
                acceptOptionFromEnsureBox().then(option => {
                    if (option === "true") {
                        fetchRemoveItem(true, id, itemType)
                    }
                    else if (option === "false") {
                        fetchRemoveItem(false, id, itemType)
                    }
                })
            }

        });


        increaseBtn.addEventListener('click', () => {
            let currentValue = parseInt(quantityInput.value);
            if (currentValue < 100) {
                currentValue++;
                UpdateQuantity(id, itemType, currentValue, quantityInput, totalPriceEl);
            } else {
                // show popup (maximum item is 100)
                renderBfoodMessage();
                UpdateQuantity(id, itemType, 100, quantityInput, totalPriceEl);
            }
        })

        // onblur event
        quantityInput.addEventListener('blur', function (event) {
            let currentValue = parseInt(this.value);
            if (currentValue > 100) {
                renderBfoodMessage();
                UpdateQuantity(id, itemType, 100, quantityInput, totalPriceEl);
            }
            else if (currentValue <= 100) {
                UpdateQuantity(id, itemType, currentValue, quantityInput, totalPriceEl);
            }
        });

    });

}


/** Handle choose product on click to check box */


/** Handle onclick for checkbox-box (select all)*/

function fetchSelectAllItems(selected) {

    fetch(`/Cart/ToggleSelectAllItems`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ selected: selected })
    })
        .then(res => res.json())
        .then(res => {
            if (res.success) {
                console.log("selected All option");
                showDetail();
            } else {
                console.log("Something wrong!!!");
            }
        })
}


function setSelectAllState(isSelected) {
    const checkBoxAll = document.querySelectorAll('.checkbox-box-all');
    const listOfIndividualCheckBox = document.querySelectorAll(".checkbox-box");

    checkBoxAll.forEach(el => {
        el.classList.toggle("selected", isSelected);
    });

    listOfIndividualCheckBox.forEach(el => {
        el.classList.toggle("selected", isSelected);
    });

    fetchSelectAllItems(isSelected);

}

//function selectAllItems() {
//    const checkBoxAll = document.querySelectorAll('.checkbox-box-all')
//    checkBoxAll.forEach(selectAll => {
//        selectAll.addEventListener('click', function (e) {

//            const inputCheckboxWrapper = this.closest('.checkbox-wrapper');
//            const inputCheckbox = inputCheckboxWrapper.querySelector(`input[type="checkbox"]`);
//            const listOfIndividualCheckBox = document.querySelectorAll(".checkbox-box");
//            console.log(inputCheckbox);

//            checkBoxAll.forEach(el => {
//                el.classList.toggle('selected');
//            });

//            if (this.classList.contains('selected')) {
//                fetchSelectAllItems(true);

//                listOfIndividualCheckBox.forEach(el => {

//                    el.classList.add("selected");

//                });

//            }
//            else {
//                fetchSelectAllItems(false);
//                listOfIndividualCheckBox.forEach(el => {

//                    el.classList.remove("selected");

//                });
//            }
//        });
//    });
//}

function selectAllItems() {

    const checkBoxAll = document.querySelectorAll('.checkbox-box-all');

    checkBoxAll.forEach(selectAll => {
        selectAll.addEventListener('click', function () {
            let isSelected = !this.classList.contains('selected');
            setSelectAllState(isSelected);
        })
    });

}

function selectAllItemBtnOnclick() {
    const selectAllItemBtn = document.querySelector("#selectAllBtn");

    selectAllItemBtn.addEventListener('click', () => {
        const anySelected = document.querySelector(".checkbox-box-all.selected");
        const newState = !anySelected;
        setSelectAllState(newState);
    });

}

//function selectAllItemBtnOnclick() {

//    const selectAllItemBtn = document.querySelector("#selectAllBtn");

//    selectAllItemBtn.addEventListener('click', () => {

//        const checkBoxAll = document.querySelectorAll('.checkbox-box-all');
//        const listOfIndividualCheckBox = document.querySelectorAll(".checkbox-box");

//        checkBoxAll.forEach(el => {
//            el.classList.toggle('selected');

//            if (el.classList.contains('selected')) {
//                fetchSelectAllItems(true);
//                listOfIndividualCheckBox.forEach(el => {

//                    el.classList.add("selected");

//                });
//            }
//            else {
//                fetchSelectAllItems(false);
//                listOfIndividualCheckBox.forEach(el => {

//                    el.classList.remove("selected");

//                });
//            }
//        });
//    });

//}


/** Selected individual cart item */

function fetchSelectIndividualItem(id, itemType, selected) {

    fetch(`/Cart/ToggleSelectSingleItem`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            id: id,
            itemType: itemType,
            selected: selected
        })
    }).then(res => res.json())
        .then(res => {

            if (res.success) {
                console.log("selected!");
                showDetail();
            }

        });

}


function handleSelectIndividualItem(isSelected) {

    const listOfIndividualCheckBox = document.querySelectorAll(".checkbox-box");
    let count = 0;
    listOfIndividualCheckBox.forEach(el => {

        el.addEventListener("click", function (e) {

            let selected = isSelected;
            this.classList.toggle("selected");

            if (this.classList.contains("selected")) {
                selected = true;
                //count++;
            } else {
                selected = false;
                //count--;
            }
            const cartItemWrapper = this.closest(".cart-item-wrapper");
            const id = cartItemWrapper.getAttribute("data-id");
            const itemType = cartItemWrapper.getAttribute("data-type");
            fetchSelectIndividualItem(id, itemType, selected);
            //highLightAll(count)
        });

    });

}

//function highLightAll(count) {
//    const listOfIndividualCheckBox = document.querySelectorAll(".checkbox-box");
//    const checkBoxAll = document.querySelectorAll('.checkbox-box-all');
//    if (count === listOfIndividualCheckBox.length) {

//        checkBoxAll.forEach(el => {
//            el.classList.add("selected");
//        });

//    } else {
//        checkBoxAll.forEach(el => {
//            el.classList.remove("selected");
//        });
//    }
//    console.log(count);
//}

/** Show detail of cart */

function showDetail() {

    fetch(`/Cart/GetSelectedCartItemData`)
        .then(res => res.json())
        .then(res => {
            if (res.isCartEmpty == false) {
                //document.querySelector("#emptyCart").style.display = "none";
                renderEmptyCartSection(false);
                renderSupportBar();
                console.log(res.Items + ", " + res.selectedItems + ", " + res.totalPrice);
                removeItemBySelect(res.selectedItems);
                placeOrderSelectedItems(res.selectedItems);
                document.querySelector("#productQunatity").innerText = res.Items;
                document.querySelector(".calculate .total-selected-product span").innerText = res.selectedItems;
                document.querySelector(".calculate .price .show-price").innerText = res.totalPrice.toLocaleString('vi-VN');
                if (res.Items === res.selectedItems) {
                    document.querySelectorAll(".checkbox-box-all").forEach(el => {
                        el.classList.add("selected");
                    });
                } else {
                    document.querySelectorAll(".checkbox-box-all").forEach(el => {
                        el.classList.remove("selected");
                    });
                }
            } else {
                console.log("Cart is empty!!!");
                document.querySelector(".title-items").style.display = "none";
                document.querySelector("#previewCart").style.display = "none";
                renderEmptyCartSection(true);
                document.querySelector("#productQunatity").innerText = 0;
                document.querySelector(".calculate .price .show-price").innerText = 0;
                document.querySelector(".calculate .total-selected-product span").innerText = 0;
                document.querySelectorAll(".checkbox-box-all").forEach(el => {
                    el.classList.remove("selected");
                });
            }
        });

}

/** Remove item by selecting */

function fetchRemoveITemBySelect(isRemove) {

    if (isRemove === false)
        return;

    fetch(`/Cart/DeleteSelectedItems`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({})
    }).then(res => res.json())
        .then(res => {

            if (res.success) {
                renderCartItems(res.items);
                handleCustomizeQuantity();
                customizeQuantity();
                removeCartItem();
                handleSelectIndividualItem(false);
                KeepHighlightCheckBox(res.items);
                showDetail();
            }
            else {
                window.alert(res.message);
            }

        });

}

function removeItemBySelect(numOfSelectedItems) {

    const removeBtn = document.querySelector("#removeItemBtn");
    removeBtn.onclick = ((e) => {

        if (numOfSelectedItems > 0) {
            message = `Are you sure to delete (${numOfSelectedItems}) items?`;
            showEnsureMessage(message);
            acceptOptionFromEnsureBox().then(option => {
                if (option === "true") {
                    fetchRemoveITemBySelect(true)
                }
                else if (option === "false") {
                    fetchRemoveITemBySelect(false)
                }
            })
        }
        else {
            renderSelectItemAlertWrapper(2000);
        }
    });

}


function placeOrderSelectedItems(numOfSelectedItems) {

    const placeOrderBtn = document.querySelector("#placeOrderBtn");

    placeOrderBtn.onclick = () => {

        if (numOfSelectedItems < 1) {
            renderSelectItemAlertWrapper(2000);
        }
        else {
            window.location.href = `/PlaceOrder/PlaceOrder`;
        }
    }

}


// Render empty cart page
function renderEmptyCartSection(isRender) {
    const cartWrapper = document.querySelector("#cart");
    let emptyCart = document.querySelector("#emptyCart");

    if (isRender === true && !emptyCart) {
        let emptyCartWrapper = document.createElement("div");
        emptyCartWrapper.setAttribute("id", "emptyCart");

        
        const menuUrl = '/Menu/Menu';

        emptyCartWrapper.innerHTML = `
            <div class="container">
                <div class="empty-cart-content">
                    <div class="empty-cart-img-wrapper">
                        <img src="/Content/images/imagesOfCartSection/emptyCart.jpg" />
                    </div>
                    <h3>Your Cart is Empty now!</h3>
                    <a href="${menuUrl}" class="red-btn">Let go to menu</a>
                </div>
            </div>
        `;
        cartWrapper.appendChild(emptyCartWrapper);
    } else if (isRender === false && emptyCart) {
        cartWrapper.removeChild(emptyCart);
    }
}


function renderSelectItemAlertWrapper(second) {
    const selectAlert = document.querySelector(".select-item-alert");
    selectAlert.classList.add("active");
    setTimeout(() => {
        selectAlert.classList.remove("active");
    }, second);
}

function renderAddToFavoriteSucess(second, message) {
    const selectAlert = document.querySelector(".add-to-favorite-successfully");
    selectAlert.querySelector(".favorite-successfully-message").innerText = message;
    selectAlert.classList.add("active");
    setTimeout(() => {
        selectAlert.classList.remove("active");
    }, second);
}

//window.addEventListener('DOMContentLoaded', function () {
//    removeItemBySelect();
//});


/** Add Cart items to Favorite list */

async function addSelectedItemToFavorite() {

    try {

        const response = await fetch(`/Favorite/FromCartToFavorite`, {
            method: 'POST'
        });

        const result = await response.json();

        if (result.success) {
            console.log(result.message);
            renderAddToFavoriteSucess(2000, result.message);
            displayNumberOfFavoriteItem();
        } else {
            console.log(result.message);
            if (result.typeError === "emptySelectedCartItems") {
                renderSelectItemAlertWrapper(2000);
            }
        }

    } catch (error) {
        console.log("Error of addSelectedItemToFavorite from cart.js: " + error.message);
    }

}



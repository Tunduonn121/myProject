
window.addEventListener("pageshow", function (event) {
    if (event.persisted || performance.getEntriesByType("navigation")[0]?.type === "back_forward") {
        location.reload();
    }
});

// Highlight menu when access to menu section
document.querySelector(`#navmenu a[href="/Menu/Menu"]`).classList.add("active");

/* Handle meals and drinks option */
const mealsOrDrinksOption = document.querySelectorAll(".meals-or-drinks-option .inner-wrapper .option");

mealsOrDrinksOption.forEach(op => {
    op.addEventListener("click", () => {
        mealsOrDrinksOption.forEach(el => el.classList.remove("chose"));
        op.classList.add("chose");

        const option = op.getAttribute("option-for");
        const mealsWrapper = document.querySelector(".meals-wrapper");
        const drinksWrapper = document.querySelector(".drinks-wrapper");

        mealsWrapper?.classList.remove("show-option");
        drinksWrapper?.classList.remove("show-option");

        if (option === "meals") {
            updateURL("meals", "starter", "Vietnamese starter", 1, 6);
            mealsWrapper?.classList.add("show-option");
            document.getElementById("pageSizeSelect").value = 6;
            loadMeals();
        } else if (option === "drinks") {
            updateURL("drinks", null, "juice", 1, 6, "no-alco");
            drinksWrapper?.classList.add("show-option");
            loadDrinks();
        }
    });
});

/** Get parameter from URL */
function getQueryParams() {
    const params = new URLSearchParams(window.location.search);
    return {
        option: params.get('option') || 'meals',
        period: params.get('period'),
        category: params.get('category'),
        drinkType: params.get('drinkType'),
        page: parseInt(params.get('page') || 1),
        pageSize: parseInt(params.get('pageSize') || document.getElementById("pageSizeSelect").value)
    };
}

/** Update corresponding URL */
function updateURL(option, period = null, category = null, page = 1, pageSize = 6, drinkType = null) {
    const params = new URLSearchParams();
    params.set('option', option);

    if (option === "meals") {
        if (period) params.set('period', period);
        if (category) params.set('category', category);
        if (page) params.set('page', page);
        if (pageSize) params.set('pageSize', pageSize);
    }

    if (option === "drinks") {
        if (drinkType) params.set('drinkType', drinkType);
        if (category) params.set('category', category);
        if (page) params.set('page', page);
        if (pageSize) params.set('pageSize', pageSize);
    }

    const newUrl = `${window.location.pathname}?${params.toString()}`;
    history.pushState(null, '', newUrl);
}

/** Load meals */
function loadMeals() {
    const { option, period, category, page, pageSize } = getQueryParams();
    const url = `/Menu/FoodsFilter?period=${period}&category=${category}&page=${page}&pageSize=${pageSize}`;

    fetch(url)
        .then(response => response.json())
        .then(data => {
            renderMeals(data.items);
            periodHighlightOnClick(period);
            categoryHighlightOnClick(category);
            renderPagination(option, data.totalPage, page);
        });
}

/** Load drinks */
function loadDrinks() {
    const { option, drinkType, category, page, pageSize } = getQueryParams();
    const url = `/Menu/DrinksFilter?drinkType=${drinkType}&category=${category}&page=${page}&pageSize=${pageSize}`;

    fetch(url)
        .then(response => response.json())
        .then(data => {
            renderDrinks(data.items);
            highLightDrinkTypeMenuitem(drinkType);
            drinksCategoryHighLightOnClick(category);
            alcoDrinksCategoryHighLightOnClick(category);
            displayMenuItems(drinkType);
            renderPagination(option, data.totalPage, page);
        });
}

async function getFavoriteItem() {

    try {

        const response = await fetch(`/Favorite/GetFavoriteItemData`);
        const result = await response.json();
        if (result.success) {
            console.log("Count favorite list items from main.js: " + result.count);
            return result.Items;
        } else {
            console.log("Empty favorite list")
            return 0;
        }
    } catch (error) {
        console.log("Error from fetToGetFavoriteItemsData of main.js: " + error.message);
    }

}

/** Display meals */
function renderMeals(data) {
    const mealsDisplay = document.querySelector(".meals-wrapper .meals-display .row");
    let html = ``;
    data.forEach(f => {
        html += `
            <div class="col-lg-6 col-md-12" data-id="${f.FoodID}">
                <div class="meal-wrapper">
                    <div class="meal-img-wrapper">
                        <img src="${f.FoodCover}" alt="" />
                    </div>
                    <div class="meal-info">
                        <div class="main-info">
                            <h3>${f.FoodName}</h3>
                            <p>${f.Price.toLocaleString('vi-VN')} VND</p>
                        </div>
                        <hr/>
                        <p class="meal-desc">${f.Ingredients}</p>
                        <div class="action-with">
                            <span><i class="fa-solid fa-heart favorite-btn" onclick="ToggleAddToFavorite(${f.FoodID}, 'meals')"></i></span>
                            <span><i class="fa-solid fa-cart-shopping" onclick="addToCart(${f.FoodID}, 'meals')"></i></span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });

    mealsDisplay.innerHTML = html;
    toggleFavoriteButton();
    highLightHeart("meals")
}

/** display drinks */
function renderDrinks(data) {
    const drinksDisplay = document.querySelector("#drinks-show .row");
    let html = ``;

    data.forEach(d => {
        html += `
             <div class="col-lg-4 col-md-12" data-id="${d.DrinkID}">
                <div class="drink-wrapper">
                    <div class="drink-img-wrapper">
                        <img src="${d.DrinkCover}" alt="" />
                    </div>
                    <div class="drink-info">
                        <div class="main-info">
                            <h3>${d.DrinkName}</h3>
                            <p class="drink-desc">${d.Ingredients !== null ? d.Ingredients : ""}</p>
                            <p>${d.Price.toLocaleString('vi-VN')} VND</p>
                        </div>                       
                        <div class="action-with">
                            <span><i class="fa-solid fa-heart favorite-btn" onclick="ToggleAddToFavorite(${d.DrinkID}, 'drinks')"></i></span>
                            <span><i class="fa-solid fa-cart-shopping" onclick="addToCart(${d.DrinkID}, 'drinks')"></i></span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
    drinksDisplay.innerHTML = html;
    toggleFavoriteButton();
    highLightHeart("drinks");
}

async function highLightHeart(itemType) {
    const favoriteItems = await getFavoriteItem();

    let selector = "";
    if (itemType === "meals") {
        selector = ".meals-wrapper .meals-display .row div[data-id]";
    } else if (itemType === "drinks") {
        selector = "#drinks-show .row div[data-id]";
    } else {
        return; // nếu không đúng loại thì thoát luôn
    }

    const items = document.querySelectorAll(selector);

    items.forEach(item => {
        const itemId = parseInt(item.getAttribute("data-id"));
        const isFavorite = favoriteItems.some(i => i.productId === itemId);
        const heartIcon = item.querySelector(".fa-heart");

        if (heartIcon) {
            heartIcon.classList.toggle("favorite", isFavorite);
        }
    });
}

function toggleFavoriteButton() {

    const favoriteBtns = document.querySelectorAll(".favorite-btn");
    favoriteBtns.forEach(btn => {

        btn.addEventListener("click", function () {
            this.classList.toggle("favorite");
        });

    });
}

/** Handle all of functionality of meals page */
function renderPagination(option, totalPages, currentPage) {
    let pagination = '';
    if (option === 'meals') {
        pagination = document.querySelector("#meals-wrapper #pagination");
    }
    else if(option === 'drinks'){
        pagination = document.querySelector("#drinks-wrapper #pagination");
    }
    let html = ``;

    const max = 4;
    let startPage = Math.max(1, currentPage - Math.floor(max / 2));
    let endPage = startPage + max - 1;

    if (endPage > totalPages) {
        endPage = totalPages;
        startPage = Math.max(1, endPage - max + 1);
    }

    if (currentPage > 1) {
        html += `<button onclick="goToPage(1)">«</button>`;
        html += `<button onclick="goToPage(${currentPage - 1})"><</button>`;
    }

    for (let i = startPage; i <= endPage; ++i) {
        html += `<button onclick="goToPage(${i})" class="${i === currentPage ? "active" : ""}" >${i}</button>`;
    }

    if (currentPage < totalPages) {
        html += `<button onclick="goToPage(${currentPage + 1})">></button>`;
        html += `<button onclick="goToPage(${totalPages})">»</button>`;
    }

    pagination.innerHTML = html;
}

/** nav page */
//function goToPage(page) {
//    const { option, period, category, pageSize } = getQueryParams();
//    if (option === 'meals') {
//        updateURL("meals", period, category, page, pageSize);
//        loadMeals();
//    }
//    else {
//        updateURL("drinks", null, category, page, pageSize, drinkT);
//        loadDrinks();
//    }
//}

function goToPage(page) {
    console.log(page);
    const { option } = getQueryParams();
    if (option === 'meals') {
        const { period, category, pageSize } = getQueryParams();
        updateURL(option, period, category, page, pageSize);
        loadMeals();
    }
    else if (option === 'drinks') {
        const { drinkType, category, pageSize } = getQueryParams();
        updateURL(option, null, category, page, pageSize, drinkType);
        loadDrinks();
    }
}

/** Event change pageSize */
//document.getElementById('pageSizeSelect').addEventListener('change', function () {
//    const newPageSize = this.value;
//    const { period, category } = getQueryParams();
//    updateURL("meals", period, category, 1, newPageSize);
//    loadMeals();
//});

document.getElementById('pageSizeSelect').addEventListener('change', function () {
    const newPageSize = this.value;
    const { period, category } = getQueryParams();
    updateURL("meals", period, category, 1, newPageSize);
    setTimeout(() => {
        loadMeals();
    }, 100);
});

document.getElementById('drinksPageSizeSelect').addEventListener('change', function () {
    const newPageSize = this.value;
    const { drinkType, category } = getQueryParams();
    updateURL("drinks", null, category, 1, newPageSize, drinkType);
    setTimeout(() => {
        loadDrinks();
    }, 100)
});

/** Event click to chose period */
document.querySelectorAll('.period-list a[data-filter]').forEach(item => {
    item.addEventListener('click', () => {
        const period = item.getAttribute('data-filter');
        let { pageSize } = getQueryParams();
        updateURL("meals", period, `Vietnamese ${period}`, 1, pageSize);
        loadMeals();
    });
});

/** Event click to chose category */
document.querySelectorAll('#category-list a').forEach(item => {
    item.addEventListener('click', () => {
        const { period, pageSize } = getQueryParams();
        const category = item.getAttribute('category-filter') + ` ${period}`;
        updateURL("meals", period, category, 1, pageSize);
        loadMeals();
    });
});

/** Highlight active period */
function periodHighlightOnClick(period) {
    const periodMenuItems = document.querySelectorAll('.period-list a[data-filter]');
    periodMenuItems.forEach(el =>
        el.getAttribute("data-filter") === period
            ? el.classList.add("active")
            : el.classList.remove("active")
    );
}

/** Highlight active category */
function categoryHighlightOnClick(category) {
    const pureCategory = category.split(" ")[0];
    const categoryMenuItems = document.querySelectorAll('#category-list a');
    categoryMenuItems.forEach(el =>
        el.getAttribute("category-filter") === pureCategory
            ? el.classList.add("active")
            : el.classList.remove("active")
    );
}



/** Render drinks on click category list */

document.querySelectorAll(".no-alco-category a").forEach(item => {
    item.addEventListener('click', () => {
        let { drinkType ,pageSize} = getQueryParams();
        let category = item.getAttribute('category-filter');
        updateURL('drinks', null, category, 1, pageSize, drinkType);
        loadDrinks();
    });
});

/** Function to highlight corresponding drink category */

function drinksCategoryHighLightOnClick(category) {
    const categoryMenuItems = document.querySelectorAll(".no-alco-category a");
    categoryMenuItems.forEach(item => {
        item.getAttribute("category-filter") === category
            ? item.classList.add('active')
            : item.classList.remove('active');
    });
}


/** Render drinks on click drinkType list */

// Menu items category of  non-alco
const nonAlcoCategoryMenuItems = document.querySelector(".no-alco-category");
const alcoCategoryMenuItems = document.querySelector(".alco-category");

document.querySelectorAll(".type-list a").forEach(option => {
    option.addEventListener('click', () => {
        const drinkType = option.getAttribute('data-filter');
        if (drinkType === 'no-alco') {
            updateURL('drinks', null, 'juice', 1, 6, drinkType);
        }
        else {
            updateURL('drinks', null, 'bear', 1, 6, drinkType);
        }
        loadDrinks();
    });
});

function highLightDrinkTypeMenuitem(drinkType) {
    document.querySelectorAll(".type-list a").forEach(item => {
        item.getAttribute('data-filter') === drinkType
            ? item.classList.add("active")
            : item.classList.remove("active");
    });
}

function displayMenuItems(drinkType) {
    if (drinkType === 'no-alco') {
        nonAlcoCategoryMenuItems.style.display = "flex";
        alcoCategoryMenuItems.style.display = "none";
    }
    else {
        nonAlcoCategoryMenuItems.style.display = "none";
        alcoCategoryMenuItems.style.display = "flex";
    }
}


document.querySelectorAll(".alco-category a").forEach(item => {
    item.addEventListener('click', () => {
        let { drinkType, pageSize } = getQueryParams();
        let category = item.getAttribute('category-filter');
        updateURL('drinks', null, category, 1, pageSize, drinkType);
        loadDrinks();
    });
});


function alcoDrinksCategoryHighLightOnClick(category) {
    const categoryMenuItems = document.querySelectorAll(".alco-category a");
    categoryMenuItems.forEach(item => {
        item.getAttribute("category-filter") === category
            ? item.classList.add('active')
            : item.classList.remove('active');
    });
}


/** Starting when load page */
document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    let option = params.get('option') || 'meals';
    let updated = false;

    if (!params.get('option')) {
        params.set('option', option);
        updated = true;
    }

    if (option === 'meals') {
        if (!params.get('period')) {
            params.set('period', 'starter');
            updated = true;
        }

        if (!params.get('category')) {
            params.set('category', `Vietnamese ${params.get('period')}`);
            updated = true;
        }

        if (!params.get('pageSize')) {
            params.set('pageSize', 6);
            updated = true;
        }

        // Display meals, update URL if need
        if (updated) {
            history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);
        }

        document.querySelector('.meals-wrapper').classList.add("show-option");
        document.querySelector('.drinks-wrapper').classList.remove("show-option");

        document.getElementById('pageSizeSelect').value = params.get('pageSize');
        loadMeals();
    } else if (option === 'drinks') {
        if (!params.get('drinkType')) {
            params.set('drinkType', 'no-alco');
            updated = true;
        }

        if (!params.get('category')) {
            params.set('category', 'juice');
            updated = true;
        }

        if (!params.get('pageSize')) {
            params.set('pageSize', 6);
            updated = true;
        }

        if (updated) {
            history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);
        }

        document.querySelector('.drinks-wrapper').classList.add("show-option");
        document.querySelector('.meals-wrapper').classList.remove("show-option");
        document.getElementById('drinksPageSizeSelect').value = params.get('pageSize');
        loadDrinks();
    }

    // Highlight chose meals / drinks
    document.querySelectorAll(".meals-or-drinks-option .option").forEach(btn => {
        if (btn.getAttribute("option-for") === option) {
            btn.classList.add("chose");
        } else {
            btn.classList.remove("chose");
        }
    });
});


/* Add to cart */


function addToCart(id, option) {

    fetch(`/Cart/AddCart`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id: id, itemType: option })
    })
        .then(res => res.json())
        .then(res => {
            if (res.success) {
                renderAddCartMessage(3000, "Product successfully added to your cart.");
                fetchCartData();
            }
            else {
                window.alert("Something go wrong");
            }
        })
}


function ToggleAddToFavorite(id, option) {
    fetch(`/Favorite/ToggleAddToFavorite`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            id: id,
            itemType: option
        })
    })
        .then(res => res.json())
        .then(res => {
            if (res.success) {
                displayNumberOfFavoriteItem();
                renderAddCartMessage(3000, res.message);
            } else {
                if (res.typeError == "loginError") {
                    window.location.href = "/User/Login";
                }
                else {
                    window.alert("Something go wrong");
                    console.log(res.message);
                }
            }
        })
}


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

window.addEventListener("DOMContentLoaded", () => {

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






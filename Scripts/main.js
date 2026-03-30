

/**
 * preloader page
 */

function preloaderResolve() {
    let preloader = document.querySelector("#preloader-wrapper");
    preloader.remove();
}

window.addEventListener("load", preloaderResolve);

/**
 * Animation on scroll function and init
 */
function AOSInit() {
    AOS.init({
        duration: 600,
        easing: `ease-in-out`,
        once: true
    });
}

window.addEventListener("load", AOSInit);

/**
 * Apply .scrolled class to the body
 */

function toggleScrolled() {
    const selectBody = document.querySelector("body");
    const selectHeader = document.querySelector("#header");
    if (!selectHeader.classList.contains("scroll-up-sticky") && !selectHeader.classList.contains("sticky-top") && !selectHeader.classList.contains("fixed-top")) return;
    window.scrollY > 100 ? selectBody.classList.add("scrolled") : selectBody.classList.remove("scrolled");
}

document.addEventListener("scroll", toggleScrolled);
window.addEventListener("load", toggleScrolled);

/**
 * Scroll to top button
 */

function ScrollTopFunction() {
    const scrollTopBtn = document.querySelector("#scrollTopBtn");
    window.scrollY > 100 ? scrollTopBtn.classList.add("active") : scrollTopBtn.classList.remove("active");
    if (scrollTopBtn.classList.contains("active")) {
        scrollTopBtn.addEventListener("click", () => {
            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        });
    }
}

document.addEventListener("scroll", ScrollTopFunction);
window.addEventListener("load", ScrollTopFunction);

/**
 * Init swiper sliders
 */

const swiper = new Swiper(".swiper", {
    loop: true,
    speed: 600,
    autoplay: {
        delay: 5000
    },

    pagination: {
        el: '.swiper-pagination',
        type: 'bullets',
        clickable: true,
    },
});


/** Show corresponding quantity products inside cart */

function fetchCartData() {

    fetch(`/Cart/GetCartData`)
        .then(res => res.json())
        .then(res => {
            if (res.isCartEmpty === false) {
                console.log(res.items.length);
                displayProductNum(res.items);
            }
            else {
                console.log(res.message);
            }
        });

}

function displayProductNum(items) {

    const displayNumber = document.querySelector(".circle-wrapper .display-number");
    if (items && items.length > 0) {
        displayNumber.classList.add("active");
        displayNumber.innerText = items.length;
    }
    else {
        displayNumber.classList.remove("active");
    }

}

window.addEventListener("DOMContentLoaded", () => {
    fetchCartData();
    displayNumberOfFavoriteItem();
})

/** Display number of product from list of favorite */
async function fetToGetFavoriteItemsData() {

    try {

        const response = await fetch(`/Favorite/GetFavoriteItemData`);
        const result = await response.json();
        if (result.success) {
            console.log("Count favorite list items from main.js: " +result.count);
            return result.count;
        } else {
            console.log("Empty favorite list")
            return 0;
        }
    } catch (error) {
        console.log("Error from fetToGetFavoriteItemsData of main.js: " + error.message);
    }

}

async function displayNumberOfFavoriteItem() {
    let count = await fetToGetFavoriteItemsData();
    const displayNumOfFavoriteItems = document.querySelector(".favorite-circle .display-number-favorite");
    if (count > 0) {
        displayNumOfFavoriteItems.innerText = count;
        displayNumOfFavoriteItems.classList.add("active");
    } else {
        displayNumOfFavoriteItems.classList.remove("active");
    }
}







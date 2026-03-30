
window.addEventListener("pageshow", function (event) {
    if (event.persisted || performance.getEntriesByType("navigation")[0]?.type === "back_forward") {
        location.reload();
    }
});

/**
 * Highlight menu items on corresponding section
 */

let navmenuItems = document.querySelectorAll("#navmenu a");

function highLightMenuItemsOnSCroll() {
    navmenuItems.forEach(item => {
        if (!item.hash) return;
        let hashLink = item.hash;
        let section = document.querySelector(hashLink);
        let fromTop = section.offsetTop;
        let fromBottom = fromTop + section.offsetHeight;
        if (window.scrollY + 200 >= fromTop && window.scrollY + 200 <= fromBottom) {
            document.querySelectorAll("#navmenu a.active").forEach(links => links.classList.remove("active"));
            item.classList.add("active");
        }
    });
} 

document.addEventListener("scroll", highLightMenuItemsOnSCroll);
window.addEventListener("load", highLightMenuItemsOnSCroll);

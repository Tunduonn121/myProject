
window.addEventListener("pageshow", function (event) {
    if (event.persisted || performance.getEntriesByType("navigation")[0]?.type === "back_forward") {
        location.reload();
    }
});


const aboutNavMenuItem = document.querySelector(`#navmenu a[href="/Restaurant/About"]`);
aboutNavMenuItem.classList.add("active");


/** Display the video on click */
const playBtn = document.querySelector("#playVideoAboutSection");
const videoWrapper = document.querySelector(".video-wrapper");
const selectBody = document.querySelector("body");
playBtn.addEventListener("click", () => {
    videoWrapper.classList.add("play");
    // Avoid scrolling from the body tag
    videoWrapper.classList.contains("play") ? selectBody.classList.add("no-scroll") : selectBody.classList.remove("no-scroll");
    // Playing video efter click to the play-btn
    videoWrapper.querySelector("video").play();
});

/** Handle the video and body after close the show box */
const afterCloseShowBox = () => {
    videoWrapper.querySelector("video").pause();
    selectBody.classList.remove("no-scroll");
    videoWrapper.classList.remove("play");
};

/** Handle close the show box video */
// press Esc key
window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        afterCloseShowBox();
    }
});

/** Handle close the show box by clicking on close button */
const closeBtn = videoWrapper.querySelector("button");
closeBtn.addEventListener("click", () => {
    if (videoWrapper.classList.contains("play")) {
        afterCloseShowBox();
    }
    else return;
});

/** Handle close the show box by clicking outside of the video */

videoWrapper.addEventListener("click", (event) => {
    let video = videoWrapper.querySelector("video");
    if (!video.contains(event.target)) {
        afterCloseShowBox();
    }
    else return;
});




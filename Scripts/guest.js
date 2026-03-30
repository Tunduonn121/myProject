
window.addEventListener("pageshow", function (event) {
    if (event.persisted || performance.getEntriesByType("navigation")[0]?.type === "back_forward") {
        location.reload();
    }
});

/** Fetch API for guest access */
document.querySelector("#guestLoginForm").addEventListener('submit', async function(event) {

    event.preventDefault();

    const form = this;
    const formData = new FormData(form);
    const token = formData.get("__RequestVerificationToken");

    const res = await fetch('/User/GuestLogin', {
        method: 'POST',
        headers: {
            'RequestVerificationToken': token
        },
        body: formData
    });

    const result = await res.json();

    let phoneMessage = document.querySelector("#phoneError");
    let addressMessage = document.querySelector("#addressError");
    phoneMessage.innerText = '';
    addressMessage.innerText = '';

    if (!result.success) {
        if (result.typeError === 'phoneError') {
            phoneMessage.innerText = result.message;
        }
        else if (result.typeError === 'addressError') {
            addressMessage.innerText = result.message;
        }
    } else {
        window.location.href = `/Restaurant/index`;
    }

})


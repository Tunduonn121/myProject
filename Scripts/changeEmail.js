window.addEventListener("pageshow", function (event) {
    if (event.persisted || performance.getEntriesByType("navigation")[0]?.type === "back_forward") {
        location.reload();
    }
});


document.querySelector("#changeEmailForm").addEventListener('submit', async function (event) {

    event.preventDefault();

    const form = this;
    const formData = new FormData(form);
    const token = formData.get("__RequestVerificationToken");

    const res = await fetch('/CustomerAccount/ChangeEmail', {
        method: 'POST',
        headers: {
            'RequestVerificationToken': token
        },
        body: formData
    });

    const result = await res.json();

    let emailError = document.querySelector("#emailError");
    emailError.innerText = '';

    if (!result.success) {
        if (result.typeError === 'emailError') {
            emailError.innerText = result.message;
        }
        else if (result.typeError === 'logginError') {
            window.location.href = result.redirectUrl;
        }
    }
    else {
        window.location.href = result.redirectUrl + '/Profile';
    }

});

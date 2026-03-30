window.addEventListener("pageshow", function (event) {
    if (event.persisted || performance.getEntriesByType("navigation")[0]?.type === "back_forward") {
        location.reload();
    }
});



document.querySelector("#verifyPasswordForm").addEventListener('submit', async function (event) {

    event.preventDefault();

    const form = this;
    const formData = new FormData(form);
    const token = formData.get("__RequestVerificationToken");

    const res = await fetch('/CustomerAccount/VerifyToChangePhone', {
        method: 'POST',
        headers: {
            'RequestVerificationToken': token
        },
        body: formData
    });

    const result = await res.json();

    let customerPasswordError = document.querySelector("#customerPasswordError");
    customerPasswordError.innerText = '';

    if (!result.success) {
        if (result.typeError === 'logginError') {
            window.alert(result.message);
            window.location.href = result.redirectUrl;
        }
        else if (result.typeError === 'passwordError') {
            customerPasswordError.innerText = result.message;
        }
    }
    else {
        window.location.href = result.redirectUrl;
    }

});




/** Handle eye icon of password input */

const classForShowPassword = "fa-eye";
const classForHidePassword = "fa-eye-slash";

const eyeIcons = document.querySelectorAll(".password-wrapper .eye-icon-wrapper i");
console.log(eyeIcons);


document.addEventListener('click', (event) => {
    if (event.target.classList.contains("fa-eye") || event.target.classList.contains("fa-eye-slash")) {
        const input = event.target.closest('.password-wrapper').querySelector('input');
        input.type = input.type === 'password' ? 'text' : 'password';
        event.target.classList.toggle("fa-eye");
        event.target.classList.toggle("fa-eye-slash");
    }
});



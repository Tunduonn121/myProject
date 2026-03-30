window.addEventListener("pageshow", function (event) {
    if (event.persisted || performance.getEntriesByType("navigation")[0]?.type === "back_forward") {
        location.reload();
    }
});

document.querySelector("#resetPasswordForm").addEventListener('submit', async function (event) {

    event.preventDefault();

    const form = this;
    const formData = new FormData(form);
    const token = formData.get("__RequestVerificationToken");

    const res = await fetch('/Account/ChangePassword', {
        method: 'POST',
        headers: {
            'RequestVerificationToken': token
        },
        body: formData
    });

    const result = await res.json();

    let fillError = document.querySelector("#fillError");
    let passwordMessage = document.querySelector('#customerPasswordError');
    let confirmPasswordMessage = document.querySelector('#confirmPasswordError');

    fillError.innerText = '';
    passwordMessage.innerText = '';
    confirmPasswordMessage.innerText = '';

    if (!result.success) {
        if (result.typeError === 'fillError') {
            fillError.innerText = result.message;
        } else if (result.typeError === 'passwordError') {
            passwordMessage.innerText = result.message;
        } else if (result.typeError === 'confirmError') {
            confirmPasswordMessage.innerText = result.message;
        } else if (result.typeError === 'sessionExpired') {
            window.location.href = result.redirectUrl;
        }
    }
    else {
        window.location.href = result.redirectUrl + "/Profile";
    }

});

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
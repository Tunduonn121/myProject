
window.addEventListener("pageshow", function (event) {
    if (event.persisted || performance.getEntriesByType("navigation")[0]?.type === "back_forward") {
        location.reload();
    }
});


/* Fetch Api of Reset password */


document.querySelector("#resetPasswordForm").addEventListener('submit', async function (event) {

    event.preventDefault();

    const form = this;
    const formData = new FormData(form);
    const token = formData.get("__RequestVerificationToken");

    const res = await fetch('/Account/ResetPassword', {
        method: 'POST',
        headers: {
            'RequestVerificationToken': token
        },
        body: formData
    });

    const result = await res.json();

    let tokenMessage = document.querySelector('#tokenError');
    let passwordMessage = document.querySelector('#customerPasswordError');
    let confirmPasswordMessage = document.querySelector('#confirmPasswordError');

    tokenMessage.innerText = '';
    passwordMessage.innerText = '';
    confirmPasswordMessage.innerText = '';

    if (!result.success) {
        if (result.typeError === 'tokenError') {
            tokenMessage.innerText = result.message;
        }
        else if (result.typeError === 'passwordError') {
            passwordMessage.innerText = result.message;
        }
        else if (result.typeError === 'confirmPasswordError') {
            confirmPasswordMessage.innerText = result.message;
        }
    }
    else {
        window.alert(result.message);
        window.location.href = `/User/Login`;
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


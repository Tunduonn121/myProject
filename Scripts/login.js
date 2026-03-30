
window.addEventListener("pageshow", function (event) {
    if (event.persisted || performance.getEntriesByType("navigation")[0]?.type === "back_forward") {
        location.reload();
    }
});


/** Highlist menu item which corresponding login page */

document.querySelector("#loginPage").style.color = 'var(--accent-color)';


/** Fetch Login to check validate */

document.querySelector("#loginForm").addEventListener('submit', async function(event) {
    event.preventDefault();

    const form = this;
    const formData = new FormData(form);
    const token = formData.get("__RequestVerificationToken");

    const res = await fetch(`/User/Login`, {
        method: 'POST',
        headers: {
            'RequestVerificationToken': token
        },
        body: formData
    });
    const result = await res.json();

    let accountMessage = document.querySelector("#accountError");
    let phoneMessage = document.querySelector("#phoneError");
    let passwordMessage = document.querySelector("#customerPasswordError");

    accountMessage.innerText = ''
    phoneMessage.innerText = '';
    passwordMessage.innerText = '';

    console.log(result);

    if (!result.success) {
        if (result.typeError === 'accountError') {
            accountMessage.innerText = result.message;
        }
        else if (result.typeError === 'phoneError') {
            phoneMessage.innerText = result.message;
        }
        else if (result.typeError === 'passwordError') {
            passwordMessage.innerText = result.message;
        }
    }
    else {
        window.location.href = `/Restaurant/Index`;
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




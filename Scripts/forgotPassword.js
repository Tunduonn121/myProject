

/** Fetch forgot password */

const submitBtn = document.querySelector('#forgotPasswordForm button');
const icon = document.querySelector('#forgotPasswordForm .wait-circle i');

document.querySelector("#forgotPasswordForm").addEventListener('submit', async function (event) {
    event.preventDefault();

    const form = this;
    const formData = new FormData(form);
    const token = formData.get("__RequestVerificationToken");


    const res = await fetch("/Account/ForgotPassword", {
        method: 'POST',
        headers: {
            'RequestVerificationToken': token
        },
        body: formData
    });

    const result = await res.json();

    let emailMessage = document.querySelector("#emailError");
    emailMessage.innerText = '';

    if (!result.success) {
        emailMessage.innerText = result.message;
    }
    else {
        icon.classList.remove('active');
        window.alert(result.message);
        window.location.href = `/Account/ResetPassword`;
    }

});

/** Handle loading cirle */
submitBtn.addEventListener('click', () => {

    icon.classList.add('active');

})


export function initChangePassword() {
    handleEyeIcon();
    submitVerifyPasswordForm();
}


function submitVerifyPasswordForm() {
    document.querySelector("#verifyPasswordForm").addEventListener('submit', async function (event) {

        event.preventDefault();

        const form = this;
        const formData = new FormData(form);
        const token = formData.get("__RequestVerificationToken");

        const res = await fetch('/Account/VerifyPassword', {
            method: 'POST',
            headers: {
                'RequestVerificationToken': token
            },
            body: formData
        });

        const result = await res.json();
        const errorWrapper = document.querySelector(".form-inner-wrapper #verifyPasswordForm .error-wrapper");
        let customerPasswordError = errorWrapper.querySelector("#customerPasswordError");
        errorWrapper.style.display = "none";
        customerPasswordError.innerText = '';

        if (!result.success) {
            if (result.typeError === 'sessionExpired') {
                window.alert(result.message);
                window.location.href = result.redirectUrl;
            }
            else if (result.typeError === 'customerPasswordError') {
                errorWrapper.style.display = "flex";
                customerPasswordError.innerText = result.message;
            } else if (result.typeError === 'serverError') {
                console.log(result.message);
            }
        }
        else {
            window.location.href = result.redirectUrl;
        }

    });

}

function handleEyeIcon() {

    //const eyeIcons = document.querySelectorAll(".password-wrapper .eye-icon-wrapper i");
    //console.log(eyeIcons);


    //document.addEventListener('click', (event) => {
    //    if (event.target.classList.contains("fa-eye") || event.target.classList.contains("fa-eye-slash")) {
    //        const input = event.target.closest('.password-wrapper').querySelector('input');
    //        console.log(input);
    //        console.log(input.disabled, input.readOnly);
    //        input.type = input.type === 'password' ? 'text' : 'password';
    //        event.target.classList.toggle("fa-eye");
    //        event.target.classList.toggle("fa-eye-slash");
    //    }
    //});

    const eyeIcons = document.querySelectorAll(".password-wrapper .eye-icon-wrapper i");

    eyeIcons.forEach(icon => {
        icon.addEventListener('click', function () {
            const input = icon.closest('.password-wrapper')?.querySelector('input');
            if (!input) return;

            input.type = input.type === 'password' ? 'text' : 'password';
            icon.classList.toggle("fa-eye");
            icon.classList.toggle("fa-eye-slash");
        });
    });
}

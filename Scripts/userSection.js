
window.addEventListener("pageshow", function (event) {
    if (event.persisted || performance.getEntriesByType("navigation")[0]?.type === "back_forward") {
        location.reload();
    }
});

const registerSuccessfulPopup = document.querySelector("#registerSuccessfulBox");


/** Highlight menu item */
document.querySelector("#registerPage").style.color = "var(--accent-color)";

/** Handle register form */

document.querySelector("#registerForm").addEventListener('submit', async function (e) {
    e.preventDefault();
    const form = this;
    const formData = new FormData(form);
    const token = formData.get("__RequestVerificationToken");

    const res = await fetch(`/User/Register`, {
        method: 'POST',
        headers: {
            'RequestVerificationToken': token
        },
        body: formData
    });

    const result = await res.json();
    console.log(result);
    let nameMessage = document.querySelector("#nameError");
    let addressMessage = document.querySelector("#addressError");
    let emailMessage = document.querySelector("#emailError");
    let passowrdMessage = document.querySelector("#customerPasswordError");
    let confirmPasswordMessage = document.querySelector("#confirmPasswordError");
    let phoneMessage = document.querySelector("#phoneError");
    let coverMessage = document.querySelector("#coverError");

    nameMessage.innerText = '';
    addressMessage.innerText = '';
    emailMessage.innerText = '';
    passowrdMessage.innerText = '';
    confirmPasswordMessage.innerText = '';
    phoneMessage.innerText = '';
    coverMessage.innerText = '';

    if (!result.success) {
        if (result.typeError === 'nameError') {
            console.log(result.message);
            nameMessage.innerText = result.message;
        }
        else if (result.typeError === 'addressError') {
            addressMessage.innerText = result.message;
        }
        else if (result.typeError === 'emailError') {
            console.log(result.message);
            emailMessage.innerText = result.message;
        }
        else if (result.typeError === 'passwordError') {
            passowrdMessage.innerText = result.message;
        }
        else if (result.typeError === 'confirmPasswordError') {
            confirmPasswordMessage.innerText = result.message;
        }
        else if (result.typeError === 'phoneError') {
            phoneMessage.innerText = result.message;
        }
        else if (result.typeError === 'coverError') {
            coverMessage.innerText = result.message;
        }
        console.log("Error");
        console.log(result.message);
    } else {

        /** After register successfully */
        registerSuccessfulBox();
        this.reset();
    }
});

function registerSuccessfulBox() {
    registerSuccessfulPopup.classList.add("active");
}

// Handle file image input (Customer cover)
const customerImageWrapper = document.querySelector(".customer-image-wrapper");
const img = customerImageWrapper.querySelector("img");
const customerCover = document.querySelector("#CustomerCover");
const actChoose = customerImageWrapper.querySelector(`.act a[data-act="choose"]`);
const actRemove = customerImageWrapper.querySelector(`.act a[data-act="remove"]`);
const defaultCoverSrc = `/Content/images/customers/unknownUserCover.jpg`;

actChoose.addEventListener('click', () => {
    customerCover.click();

    customerCover.addEventListener('change', () => {

        const file = customerCover.files[0];

        if (!file) return;

        if (!file.type.startsWith('image/')) {
            alert('Please choose a valid image(JPG or PNG).');
            customerCover.value = '';
            img.src = defaultCoverSrc;
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    });
});

customerImageWrapper.addEventListener('mouseenter', () => {
    handleRemoveCover();
});

function handleRemoveCover() {
    if (!img.src.endsWith('unknownUserCover.jpg')) {
        actRemove.parentElement.style.display = 'list-item';
    } else {
        actRemove.parentElement.style.display = 'none';
    }
}

actRemove.addEventListener('click', () => {
    img.src = defaultCoverSrc;
    customerCover.value = '';
});

/** Handle close the register success box */

/** close button */
const closeBox = registerSuccessfulPopup.querySelector("a:nth-child(3)");
console.log(closeBox);

closeBox.addEventListener('click', () => {
    if (registerSuccessfulPopup.classList.contains("active")) {
        registerSuccessfulPopup.classList.remove("active");
    }
    else return;
});

/** click outside of the box */

document.addEventListener('click', (event) => {
    if (!registerSuccessfulPopup.contains(event.target)) {
        registerSuccessfulPopup.classList.remove("active");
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




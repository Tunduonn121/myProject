

window.addEventListener("pageshow", function (event) {
    if (event.persisted || performance.getEntriesByType("navigation")[0]?.type === "back_forward") {
        location.reload();
    }
});

/** Allow choose data time after fill all of personal information */
function checkGuestFields() {
    const name = document.querySelector("#guestName").value.trim();
    const email = document.querySelector("#guestEmail").value.trim();
    const phone = document.querySelector("#guestPhone").value.trim();
    const guestCount = document.querySelector("#guestCount").value.trim();

    const bookingDate = document.querySelector("#bookingDate");
    const timeSlot = document.querySelector("#timeSlot");

    const guestInfoFilled = (name !== "" && email !== "" && phone !== "" && guestCount !== "");
    bookingDate.disabled = !guestInfoFilled;

    const enableTimeSlot = bookingDate.value.trim() !== "";
    timeSlot.disabled = !(enableTimeSlot && guestInfoFilled);
}


/** Not Allow past date  */
function NotAllowPastDate() {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const today = `${yyyy}-${mm}-${dd}`;
    document.querySelector("#bookingDate").setAttribute("min", today);
}

/** Handle time slot select */
async function fetchGetTimeSlotAPI(bookingDate, capacity) {

    try {

        const url = `/BookingTable/GetTimeSlot?bookingDate=${bookingDate}&capacity=${capacity}`;
        const response = await fetch(url);
        const result = await response.json();

        if (result.success) {
            return result.data;
        } else {
            const message = `No available time slots for the selected date and guest count.`;
            return [];
        }

    } catch (err) {
        console.log(err.message + " From fetchGetTimeSlotAPI of bookingTable.js");
    }

}

document.addEventListener("DOMContentLoaded", async() => {

    checkGuestFields();
    NotAllowPastDate();
    document.querySelectorAll("#guestName, #guestEmail, #guestPhone, #guestCount, #bookingDate")
        .forEach(input => input.addEventListener("input", checkGuestFields));
    document.querySelector("#bookingDate").addEventListener("change", checkGuestFields);

    const timeSlotTS = new TomSelect('#timeSlotSelect', {
        create: false,
        sortField: false,
        controlInput: null,
        dropdownDirection: 'auto',
        allowEmptyOption: true
    });

    document.querySelector("#timeSlot").addEventListener("click", async () => {
        const capacity = parseInt(document.querySelector("#guestCount").value) || 0;
        const bookingDate = document.querySelector("#bookingDate").value || "";
        if (!bookingDate || capacity === 0) return;

        const data = await fetchGetTimeSlotAPI(bookingDate, capacity);

        if (!data || data.length === 0) {
            alert("No available time slots for the selected date and guest count.");
            return;
        }

        data.forEach(item => {
            timeSlotTS.addOption({ value: item.TimeSlotID, text: item.Label });
        });

        timeSlotTS.refreshOptions(false);
        timeSlotTS.open();
    });

    document.querySelector("#timeSlotSelect").addEventListener("change", function () {
        const selectedText = this.options[this.selectedIndex]?.text || "";
        document.querySelector("#timeSlot").value = selectedText;
        document.querySelector("#TimeSlotID").value = this.value;
        console.log(document.querySelector("#TimeSlotID").value);
    });

    document.querySelector("#bookingDate").addEventListener("change", () => {
        checkGuestFields(); 
        timeSlotTS.clear(); 
        timeSlotTS.clearOptions(); 
        document.querySelector("#timeSlot").value = ""; 
        document.querySelector("#TimeSlotID").value = "";
    });

    /** Submit Booking Table Form */
    let isSubmitting = false;
    document.querySelector("#bookingTableForm").addEventListener("submit", async function (e) {

        e.preventDefault();
        if (isSubmitting) return;
        isSubmitting = true;

        const submitBtn = this.querySelector('input[type="submit"]');
        submitBtn.disabled = true;

        try {
            const form = this;
            const formData = new FormData(form);
            const token = formData.get("__RequestVerificationToken");
            const response = await fetch(`/BookingTable/SubmitBookingTableForm`, {
                method: 'POST',
                headers: {
                    'RequestVerificationToken': token
                },
                body: formData
            });

            let guestEmailError = document.querySelector("#guestEmailError");
            let guestPhoneError = document.querySelector("#guestPhoneError");
            let guestCountError = document.querySelector("#guestCountError");
            let dateTimeError = document.querySelector("#dateTimeError");
            let timeSlotIdError = document.querySelector("#timeSlotIdError");

            guestEmailError.innerText = "";
            guestPhoneError.innerText = "";
            guestCountError.innerText = "";
            dateTimeError.innerText = "";
            timeSlotIdError.innerText = "";

            const result = await response.json();
            if (result.success) {
                this.reset();
                window.location.href = result.redirect;
            } else {
                submitBtn.disabled = false;
                isSubmitting = false;
                if (result.typeError === "guestEmailError") {
                    guestEmailError.innerText = result.message;
                } else if (result.typeError === "guestPhoneError") {
                    guestPhoneError.innerText = result.message;
                } else if (result.typeError === "guestCountError") {
                    guestCountError.innerText = result.message;
                } else if (result.typeError === "dateTimeError") {
                    dateTimeError.innerText = result.message;
                } else if (result.typeError === "timeSlotIdError") {
                    timeSlotIdError.innerText = result.message;
                }

                console.log(result.message);
            }

        } catch (err) {
            console.log(err + " from BookingTableFormSubmit of bookingTable.js");
            submitBtn.disabled = false;
            isSubmitting = false;
        }

    });

});

/** Handle geust count input */

document.querySelector("#guestCount").addEventListener("keypress", function (e) {
    if (!/[0-9]/.test(e.key)) {
        e.preventDefault();
    }
});

document.querySelector("#guestCount").addEventListener("input", function () {
    this.value = this.value.replace(/\D/g, "");
});




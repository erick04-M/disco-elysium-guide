"use strict";

const contactForm = document.getElementById("contact-form");
const fields = contactForm.querySelectorAll("input, select, textarea");
const result = document.getElementById("form-result");
const errorSummary = document.getElementById("form-errors");
const capitalizedFields = ["first-name", "last-name", "city"];

// Change the actual field value, including the start of each word in a city.
// Keep existing capitals so names such as McDonald retain their spelling.
function capitalizeWords(field) {
    field.value = field.value.trim().replace(/(^|[\s'’-])\p{L}/gu, function (letter) {
        return letter.toUpperCase();
    });
}

function clearError(field) {
    document.getElementById(field.id + "-error").textContent = "";
    field.removeAttribute("aria-invalid");
}

function validateField(field) {
    const value = field.value.trim();
    let error = "";

    if (value === "") {
        error = "Please complete this field.";
    } else if (field.maxLength > 0 && value.length > field.maxLength) {
        error = "Use no more than " + field.maxLength + " characters.";
    } else if (capitalizedFields.includes(field.id) && !/^\p{L}[\p{L}\p{M} .'’-]*$/u.test(value)) {
        error = "Start with a letter and use letters, spaces, periods, apostrophes or hyphens.";
    } else if (field.id === "zip" && !/^\d{5}(-\d{4})?$/.test(value)) {
        error = "Enter a 5-digit ZIP code or ZIP+4, such as 01830-1234.";
    } else if (field.id === "email" &&
        (field.validity.typeMismatch || !/^[^\s@.]+(\.[^\s@.]+)*@[^\s@.]+(\.[^\s@.]+)+$/.test(value))) {
        error = "Enter an email address such as name@example.com.";
    } else if (field.id === "message" && value.length < 10) {
        error = "Enter a message with at least 10 characters.";
    }

    document.getElementById(field.id + "-error").textContent = error;
    if (error) {
        field.setAttribute("aria-invalid", "true");
        return false;
    }

    field.removeAttribute("aria-invalid");
    return true;
}

// Use JavaScript messages while keeping useful HTML5 field types and limits.
contactForm.noValidate = true;

capitalizedFields.forEach(function (id) {
    const field = document.getElementById(id);
    field.addEventListener("blur", function () {
        capitalizeWords(field);
    });
});

fields.forEach(function (field) {
    field.addEventListener("input", function () {
        clearError(field);
        errorSummary.textContent = "";
        result.textContent = "";
    });
});

contactForm.addEventListener("submit", function (event) {
    // This student demo has no delivery service. Keep details out of the URL.
    event.preventDefault();
    result.textContent = "";
    errorSummary.textContent = "";
    let firstInvalidField = null;

    capitalizedFields.forEach(function (id) {
        capitalizeWords(document.getElementById(id));
    });

    fields.forEach(function (field) {
        field.value = field.value.trim();
        if (!validateField(field) && firstInvalidField === null) {
            firstInvalidField = field;
        }
    });

    if (firstInvalidField !== null) {
        errorSummary.textContent = "Please correct the highlighted fields and submit again.";
        firstInvalidField.focus();
        return;
    }

    result.textContent = "Your form passed all checks. No message was sent or saved.";
    result.focus();
});

// Leave submission disabled if JavaScript cannot load.
document.getElementById("submit-button").disabled = false;

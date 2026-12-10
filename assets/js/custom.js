// ---------- 1. Find the HTML elements we need ----------
const form = document.getElementById('cv-form');          // the form
const submitBtn = document.getElementById('submit-btn');  // the submit button
const resultBox = document.getElementById('form-result'); // the box below the form
const fields = form.querySelectorAll('input');            // a LIST of all 8 inputs in the form
// ---------- 2. Check ONE field: return an error text, or '' if it is OK ----------
function getError(field) {
  const value = field.value.trim();                  // the typed text without outer spaces

  // a) required fields must not be empty
  if (value === '') {
    return 'This field is required.';
  }

  // c) first name and last name: letters only
  if (field.id === 'first-name' || field.id === 'last-name') {
    if (!/^\p{L}+$/u.test(value)) {                  // NOT only letters?
      return 'Use letters only.';
    }
  }

  // b) email must have a valid format
  if (field.id === 'email') {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      return 'Enter a valid email, e.g. name@mail.com';
    }
  }

  // phone must be complete: +370 6xx xxxxx
  if (field.id === 'phone') {
    if (!/^\+370 6\d{2} \d{5}$/.test(value)) {
      return 'Phone format: +370 6xx xxxxx';
    }
  }

  // d) ratings must be whole numbers from 1 to 10
  if (field.classList.contains('rating')) {          // is this one of the 3 rating fields?
    const number = Number(value);                    // text → number
    if (!Number.isInteger(number) || number < 1 || number > 10) {
      return 'Enter a whole number from 1 to 10.';
    }
  }

  return '';                                         // passed every check → no error
}
// ---------- 2b. Show or hide the error for ONE field (red border + message) ----------
function showFieldState(field) {
  const message = getError(field);                               // '' = OK, otherwise the error text
  const errorBox = document.getElementById(field.id + '-error'); // e.g. 'email' + '-error' → 'email-error'

  errorBox.textContent = message;                // write the message under the field ('' = nothing shown)

  if (message === '') {
    field.classList.remove('is-invalid');        // valid → remove the red style
  } else {
    field.classList.add('is-invalid');           // invalid → add the red style
  }
}

// ---------- 3. Enable the button ONLY when every field is OK ----------
function updateSubmitButton() {
  let allOk = true;                         // start by assuming everything is OK

  fields.forEach(function (field) {         // check EACH input...
    if (getError(field) !== '') {           // ...if it has an error...
      allOk = false;                        // ...then NOT everything is OK
    }
  });

  submitBtn.disabled = !allOk;              // allOk true → disabled false (active); allOk false → disabled true
}

// ---------- 4. Re-check every time the user types ----------
fields.forEach(function (field) {
  field.addEventListener('input', function () {   // on every typed/deleted character:
    showFieldState(field);                        // 1) show/hide THIS field's error
    updateSubmitButton();                         // 2) update the button
  });
});

updateSubmitButton();                             // check once at the start

// ---------- 5. Nice names for showing the data ----------
const labels = {
  firstName: 'First name',
  lastName: 'Last name',
  email: 'Email',
  phone: 'Phone number',
  address: 'Address',
  rating1: 'Rating – design',
  rating2: 'Rating – content',
  rating3: 'Rating – recommendation'
};
// ---------- 6. Write one line "Label: value" into the result box ----------
function addResultLine(label, value, className) {
  const line = document.createElement('p');          // create a NEW <p> element (not on the page yet)
  const strong = document.createElement('strong');   // create a NEW <strong> (bold) element
  strong.textContent = label + ': ';                 // bold part = "First name: "
  line.appendChild(strong);                          // put the <strong> inside the <p>
  line.append(value);                                // add the value as plain text after it
  if (className) {                                   // if a class name was given...
    line.classList.add(className);                   // ...add it (used for the average line)
  }
  resultBox.appendChild(line);                       // put the finished <p> into the result box → now visible
}
// ---------- 7. What happens when the form is submitted ----------
form.addEventListener('submit', function (event) {
  event.preventDefault();                  // STOP the browser's default action (sending + reloading the page)

  // Collect all values into ONE JavaScript object
  const formData = {
    firstName: document.getElementById('first-name').value.trim(),
    lastName: document.getElementById('last-name').value.trim(),
    email: document.getElementById('email').value.trim(),
    phone: document.getElementById('phone').value.trim(),
    address: document.getElementById('address').value.trim(),
    rating1: Number(document.getElementById('rating1').value),  // Number() turns the text "8" into the number 8
    rating2: Number(document.getElementById('rating2').value),
    rating3: Number(document.getElementById('rating3').value)
  };

  console.log(formData);                   // print the object in the browser Console (F12 → Console)

  resultBox.textContent = '';              // empty the result box (remove an older result)

  for (const key in formData) {            // loop over every KEY in the object (firstName, lastName, ...)
    addResultLine(labels[key], formData[key]);  // e.g. "First name: John"
  }

  // Average of the 3 ratings
  const average = (formData.rating1 + formData.rating2 + formData.rating3) / 3;

  addResultLine(
    formData.firstName + ' ' + formData.lastName,  // label = "John Smith"
    average.toFixed(2),                             // value = "8.33" (2 decimals)
    'result-average'                                // CSS class → bold teal line
  );
});
// ---------- 8. Phone: digits only + automatic "+370 6xx xxxxx" format ----------
const phoneInput = document.getElementById('phone');

phoneInput.addEventListener('input', function () {
  let digits = phoneInput.value.replace(/\D/g, '');  // delete EVERYTHING that is not a digit

  if (digits.startsWith('370')) {                    // the "370" from our own "+370" prefix...
    digits = digits.slice(3);                        // ...is removed, so only the user's digits stay
  }

  digits = digits.slice(0, 8);                       // max 8 digits (6xx xxxxx) → limits the length

  let formatted = '';                                // the final text
  if (digits.length > 0) {
    formatted = '+370 ' + digits.slice(0, 3);        // "+370 " + first 3 digits → "+370 612"
  }
  if (digits.length > 3) {
    formatted = formatted + ' ' + digits.slice(3);   // + space + the rest → "+370 612 34567"
  }

  phoneInput.value = formatted;                      // put the formatted text back into the field

  showFieldState(phoneInput);                        // re-check the phone AFTER formatting
  updateSubmitButton();                              // and update the button
});

// ---------- 9. Clear button: back to the starting state ----------
const clearBtn = document.getElementById('clear-btn');

clearBtn.addEventListener('click', function () {
  form.reset();                                   // empty ALL form fields

  resultBox.textContent = '';                     // remove the data + average below the form

  fields.forEach(function (field) {               // for every input:
    field.classList.remove('is-invalid');         // remove the red border
    document.getElementById(field.id + '-error').textContent = '';  // remove the error message
  });

  updateSubmitButton();                           // all empty again → button disabled again
});
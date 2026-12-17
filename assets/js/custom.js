// ---------- 1. Find the HTML elements we need ----------
const form = document.getElementById('cv-form');          // the form
const submitBtn = document.getElementById('submit-btn');  // the submit button
const resultBox = document.getElementById('form-result'); // the box below the form
const fields = form.querySelectorAll('input');            // a LIST of all 8 inputs in the form
// ---------- 2. Check ONE field: return an error text, or '' if it is OK ----------
function getError(field) {
  const value = field.value.trim();                  // the typed text without outer spaces

  // a) required fields must not be empty
  if (value === '') {       //strict equal
    return 'This field is required.';
  }

  // c) first name and last name: letters only
  if (field.id === 'first-name' || field.id === 'last-name') {
    if (!/^\p{L}+$/u.test(value)) {                  // Any letter in any language, unicode mode
      return 'Use letters only.';
    }
  }

  // b) email must have a valid format       
  // [^\s@] At least one character before @ that is not a space (\s) or another @
  if (field.id === 'email') {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {  
      return 'Enter a valid email, e.g. name@mail.com';
    }
  }

  // phone must be complete: +370 6xx xxxxx
  //(\d = any digit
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
  const errorBox = document.getElementById(field.id + '-error'); // finds the matching <div class="field-error"> underneath that specific input. 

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

  const defaultSkills = [
    { id: 1, name: 'Apache Airflow',   status: 'Planned',     xp: 60 },
    { id: 2, name: 'Docker',           status: 'Planned',     xp: 50 },
    { id: 3, name: 'Apache Spark',     status: 'In Progress', xp: 70 },
    { id: 4, name: 'Data Warehousing', status: 'In Progress', xp: 55 },
    { id: 5, name: 'SQL',              status: 'Completed',   xp: 80 },
    { id: 6, name: 'Python',           status: 'Completed',   xp: 75 },
    { id: 7, name: 'MATLAB',           status: 'Completed',   xp: 45 }
  ];

   const statuses = ['Planned', 'In Progress', 'Completed'];

   const statusSlugs = {   // Short names used in the HTML ids
   'Planned': 'planned',
   'In Progress': 'in-progress',
    'Completed': 'completed'
  };

   // Level and rank table from LW10 (next = XP needed for the next level)
 const levelTable = [
    { level: 1, min: 0,   next: 50,   rank: 'Beginner' },
    { level: 2, min: 50,  next: 150,  rank: 'Trainee' },
    { level: 3, min: 150, next: 300,  rank: 'Specialist' },
    { level: 4, min: 300, next: null, rank: 'Professional' }
  ];

  // Name of the box in Local Storage where the skills are saved
const STORAGE_KEY = 'duru-cv-skills';


// ---------- 12.2 Local Storage: load and save ----------
function loadSkills() {
  const saved = localStorage.getItem(STORAGE_KEY);   // text, or null if nothing saved yet

  if (saved === null) {                               
    return defaultSkills.map(function (skill) {       //Loops through every item in defaultSkills and builds a brand-new array of the same length
      return { ...skill };                            //  spread operator a COPY of each object
    });
  } 
   return JSON.parse(saved);                           //turns the saved text back into a real array of objects
}  

function saveSkills() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(skills));   // array → text → saved in 'duru-cv-skills'
}
let skills = loadSkills();

// ---------- 12.3 Find the level for an XP amount ----------
function getLevelInfo(xp) {
  let current = levelTable[0];            // start at level 1
  levelTable.forEach(function (row) {
    if (xp >= row.min) {                  
      current = row;                      // then this is (so far) the current level
    }
  });

  return current;                         // the highest level reached
}
// ---------- 12.4 Create ONE skill card ----------
function createSkillCard(skill) {         //builds the HTML elements for a single skill card in memory
  const card = document.createElement('div');  // Creates a brand-new <div> in memory
  card.className = 'pm-skill-card';  //sets its class attribute to <div class="pm-skill-card">
  
  const title = document.createElement('h5');
  title.textContent = skill.name;                     

  const bottom = document.createElement('div');
  bottom.className = 'pm-card-bottom';

  // Dropdown to change the status
  const select = document.createElement('select');
  select.className = 'pm-status-select';
  select.setAttribute('aria-label', 'Status of ' + skill.name);

  statuses.forEach(function (status) {                 // one <option> per status
    const option = document.createElement('option');
    option.value = status;
    option.textContent = status;
    select.appendChild(option);
  });

  select.value = skill.status;                         // show the skill's current status

  select.addEventListener('change', function () {      // user picked another status
    changeStatus(skill.id, select.value);
  });

  const xp = document.createElement('span');
  xp.className = 'pm-xp';
  xp.textContent = skill.xp + ' XP';                   // e.g. "80 XP"

  bottom.appendChild(select);
  bottom.appendChild(xp);
  card.appendChild(title);
  card.appendChild(bottom);

  return card;                                         // finished card (not on the page yet)
}

// ---------- 12.5 Draw all cards into the 3 columns ----------
function renderBoard() {
  statuses.forEach(function (status) {
    const slug = statusSlugs[status];
    const column = document.getElementById('cards-' + slug);
    column.textContent = '';                           // remove the old cards

    const skillsInColumn = skills.filter(function (skill) {
      return skill.status === status;                  // only skills with this status
    });

    skillsInColumn.forEach(function (skill) {
      column.appendChild(createSkillCard(skill));      // add each card to the column
    });

    const count = skillsInColumn.length;
    document.getElementById('count-' + slug).textContent =
      count + (count === 1 ? ' skill' : ' skills');    // "1 skill" / "2 skills"
  });
}

// ---------- 12.6 Total XP, level, rank and progress bar ----------
function updateProgress() {
  let totalXp = 0;
  skills.forEach(function (skill) {
    if (skill.status === 'Completed') {                // only COMPLETED skills count
      totalXp = totalXp + skill.xp;
    }
  });

  const info = getLevelInfo(totalXp);

  document.getElementById('total-xp').textContent = totalXp + ' XP';
  document.getElementById('level').textContent = 'Level ' + info.level;
  document.getElementById('rank').textContent = info.rank;

  const title = document.getElementById('xp-title');
  const text = document.getElementById('xp-text');
  let percent;

  if (info.next === null) {                            // Level 4: no next level
    percent = 100;
    title.textContent = 'Maximum level reached';
    text.textContent = totalXp + ' XP (100%)';
  } else {
    const gained = totalXp - info.min;                 // XP earned inside this level
    const needed = info.next - info.min;               // size of this level
    percent = Math.round((gained / needed) * 100);
    title.textContent = 'Progress to Level ' + (info.level + 1);
    text.textContent = gained + ' / ' + needed + ' XP (' + percent + '%)';
  }

  document.getElementById('xp-bar').style.width = percent + '%';
}

// ---------- 12.7 Statistics ----------
function updateStats() {
  const total = skills.length;

  const completed = skills.filter(function (skill) {
    return skill.status === 'Completed';
  }).length;

  const rate = total === 0 ? 0 : Math.round((completed / total) * 100);

  document.getElementById('stat-total').textContent = total;
  document.getElementById('stat-completed').textContent = completed;
  document.getElementById('stat-rate').textContent = rate + '%';
}

// ---------- 12.8 Change the status of one skill ----------
function changeStatus(id, newStatus) {
  const skill = skills.find(function (item) {
    return item.id === id;                             // find the skill with this id
  });

  skill.status = newStatus;                            // change it in the array
  saveSkills();                                        // remember it (Local Storage)
  updateModule();                                      // redraw everything
}

// ---------- 12.9 Update the whole module ----------
function updateModule() {
  renderBoard();
  updateProgress();
  updateStats();
}

updateModule();   


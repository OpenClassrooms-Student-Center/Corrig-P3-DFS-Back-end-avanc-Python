import { equipmentApi } from './equipment-api.js';
import { MESSAGES } from './messages.js';

const inventory = document.querySelector('#inventory');
const form = document.querySelector('#borrow-form');
const message = document.querySelector('#message');

let language = document.documentElement.lang;
let equipment = [];
let failure = null;

const translate = key => MESSAGES[language][key];

function formatDate(value) {
    return value ? new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)) : '';
}

function cell(content = '') {
    const td = document.createElement('td');
    td.append(content);
    return td;
}

function availability(item) {
    const span = document.createElement('span');
    span.className = item.is_available ? 'available' : 'borrowed';
    span.textContent = translate(span.className);
    return span;
}

function returnButton(item) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = translate('return');
    button.addEventListener('click', () => run('return', () => equipmentApi.return(item.id)));
    return button;
}

function row(item) {
    const tr = document.createElement('tr');
    tr.append(
        cell(item.name),
        cell(item.category),
        cell(availability(item)),
        cell(`${item.borrower_first_name} ${item.borrower_last_name}`),
        cell(formatDate(item.borrowed_at)),
        cell(formatDate(item.returned_at)),
        cell(item.is_available ? '' : returnButton(item)),
    );
    return tr;
}

function emptyRow() {
    const td = cell(translate('noEquipment'));
    td.colSpan = 7;
    td.className = 'empty';
    const tr = document.createElement('tr');
    tr.append(td);
    return tr;
}

function render() {
    document.documentElement.lang = language;
    for (const element of document.querySelectorAll('[data-i18n]')) {
        element.textContent = translate(element.dataset.i18n);
    }
    for (const button of document.querySelectorAll('[data-language]')) {
        button.setAttribute('aria-pressed', button.dataset.language === language);
    }

    message.textContent = failure ? translate(failure) : '';
    message.hidden = !failure;

    inventory.replaceChildren(...(equipment.length ? equipment.map(row) : [emptyRow()]));

    const available = equipment.filter(item => item.is_available);
    const selected = form.elements.equipment.value;
    form.elements.equipment.replaceChildren(...available.map(item => new Option(item.name, item.id)));
    if (available.some(item => String(item.id) === selected)) {
        form.elements.equipment.value = selected;
    }
    form.querySelector('[type="submit"]').disabled = available.length === 0;
}

async function refresh() {
    try {
        equipment = await equipmentApi.list();
    } catch {
        failure = 'failed';
    }
    render();
}

async function run(action, operation) {
    try {
        await operation();
        failure = null;
    } catch (error) {
        failure = { refused: `${action}Refused`, notFound: 'notFound' }[error.message] ?? 'failed';
    }
    await refresh();
}

form.addEventListener('submit', async event => {
    event.preventDefault();
    const { equipment, firstName, lastName } = form.elements;
    firstName.value = firstName.value.trim();
    lastName.value = lastName.value.trim();
    if (!form.reportValidity()) return;

    await run('borrow', () => equipmentApi.borrow(Number(equipment.value), firstName.value, lastName.value));
    if (!failure) form.reset();
});

for (const button of document.querySelectorAll('[data-language]')) {
    button.addEventListener('click', () => {
        language = button.dataset.language;
        render();
    });
}

refresh();

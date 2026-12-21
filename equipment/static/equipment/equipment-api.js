const REFUSALS = { 409: 'refused', 404: 'notFound' };

const csrfToken = () => document.querySelector('[name="csrfmiddlewaretoken"]').value;

async function request(path = '', options) {
    const response = await fetch(`/api/equipment/${path}`, options);
    if (!response.ok) throw new Error(REFUSALS[response.status] ?? 'failed');
    return response;
}

// Data access of the interface: the rest of the script reads and changes the inventory only through this object.
export const equipmentApi = {
    async list() {
        return (await request()).json();
    },

    async borrow(id, firstName, lastName) {
        await request(`${id}/borrow/`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'X-CSRFToken': csrfToken() },
            body: JSON.stringify({ first_name: firstName, last_name: lastName }),
        });
    },

    async return(id) {
        await request(`${id}/return/`, { method: 'PUT', headers: { 'X-CSRFToken': csrfToken() } });
    },
};

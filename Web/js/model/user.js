export default class User {
    #id;
    #name;
    #email;
    #avatar;

    constructor({ id, name, email, avatar }) {
        this.#id = id;
        this.#name = name;
        this.#email = email;
        this.#avatar = avatar ?? name.split(' ').map(n => n[0]).join('').toUpperCase();
    }

    get id() { return this.#id; }
    get name() { return this.#name; }
    get email() { return this.#email; }
    get avatar() { return this.#avatar; }

    toJSON() {
        return { id: this.#id, name: this.#name, email: this.#email, avatar: this.#avatar };
    }
}
/**
 * @type {HTMLDivElement} selectedElement
*/
let lastUsedElement;

/**
 * @param {HTMLDivElement} target
 * @param {HTMLElement} button
 */

function popupOnClick(button, target) {
    const popup = button.parentElement.parentElement;
    
    if (lastUsedElement === undefined) {
        lastUsedElement = popup.getElementsByClassName('popup-body').item(0)
    }

    lastUsedElement.style = "display: none;";
    target.style = "display: inline-block;";

    lastUsedElement = target;
}

class Pair<T, B> {
    constructor (
        public one: T,
        public two: B
    ) {

    }
}

class Page {
    private root: HTMLDivElement;
    private button: HTMLButtonElement;

    static activePage: HTMLDivElement;

    constructor(
        popup: HTMLDivElement,
        private header: HTMLDivElement,
        private title: string
    ) {
        this.root = document.createElement("div");
        this.root.className = "popup-body";
        
        console.log(popup.childElementCount);
        
        if (popup.children.length > 1) {
            this.root.style.display = "none";
        } else {
            Page.setActiveButton(this.root);
        }
        
        popup.append(this.root);

        this.button = document.createElement("button");
        this.button.addEventListener("click", () => {
            Page.setActiveButton(this.root);
        } );

        this.button.textContent = title;
        header.append(this.button);
    }

    static setActiveButton(target: HTMLDivElement) {
        if (Page.activePage != undefined)
            Page.activePage.style.display = "none";
        target.style.display = "block";
        Page.activePage = target;
    }

    addInfo(title: string, value: any) {
        const p = document.createElement("p");
        p.className = "data-row"
        const b = document.createElement("b");
        p.append(b);

        b.innerText = title;
        p.innerHTML += value;
        this.root.appendChild(p);
    }

    addTitle(title: string) {
        const h1 = document.createElement("h1");
        h1.className = "popup-title"
        h1.innerText = title;
        
        this.root.appendChild(h1);
    }
    
    addSubtitle(title: string) {
        const h2 = document.createElement("h2");
        h2.className = "popup-subtitle";
        h2.innerText = title;

        this.root.appendChild(h2);
    }

    addMenu(...args: Pair<string, (ev: MouseEvent) => void>[]) {
        const menu = document.createElement("div");
        menu.className = "popup-menu";
        for (let i of args) {
            const element = document.createElement("button");
            element.textContent = i.one;
            element.onclick = i.two;
            menu.appendChild(element);
        }
        this.root.appendChild(menu);
    }
}

/**
 * 
 */
function createPopup(): HTMLDivElement {
    const root = document.createElement("div");
    root.className = "popup-body";

    const header = document.createElement("div");
    header.className = "popup-header";

    root.append(header);

    const page1 = new Page(root, header, "General");

    page1.addTitle("Title");
    page1.addSubtitle("Subtitle");

    page1.addInfo("Active lights: ", 15);
    page1.addInfo("Active another: ", 19);

    const page2 = new Page(root, header, "Graph");
    page2.addInfo("Graph: ", 10);
    page2.addMenu(new Pair("Hello", (ev): void => {}), new Pair("Second", (ev) => { console.log("Hello, World!") }));

    return root;
}
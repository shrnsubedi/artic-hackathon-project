/**
 * @type {HTMLDivElement} selectedElement
*/
var lastUsedElement;
/**
 * @param {HTMLDivElement} target
 * @param {HTMLElement} button
 */
function popupOnClick(button, target) {
    var popup = button.parentElement.parentElement;
    if (lastUsedElement === undefined) {
        lastUsedElement = popup.getElementsByClassName('popup-body').item(0);
    }
    lastUsedElement.style = "display: none;";
    target.style = "display: inline-block;";
    lastUsedElement = target;
}
var Pair = /** @class */ (function () {
    function Pair(one, two) {
        this.one = one;
        this.two = two;
    }
    return Pair;
}());
var Page = /** @class */ (function () {
    function Page(popup, header, title) {
        var _this = this;
        this.header = header;
        this.title = title;
        this.root = document.createElement("div");
        this.root.className = "popup-body";
        console.log(popup.childElementCount);
        if (popup.children.length > 1) {
            this.root.style.display = "none";
        }
        else {
            Page.setActiveButton(this.root);
        }
        popup.append(this.root);
        this.button = document.createElement("button");
        this.button.addEventListener("click", function () {
            Page.setActiveButton(_this.root);
        });
        this.button.textContent = title;
        header.append(this.button);
    }
    Page.setActiveButton = function (target) {
        if (Page.activePage != undefined)
            Page.activePage.style.display = "none";
        target.style.display = "block";
        Page.activePage = target;
    };
    Page.prototype.addInfo = function (title, value) {
        var p = document.createElement("p");
        p.className = "data-row";
        var b = document.createElement("b");
        p.append(b);
        b.innerText = title;
        p.innerHTML += value;
        this.root.appendChild(p);
    };
    Page.prototype.addTitle = function (title) {
        var h1 = document.createElement("h1");
        h1.className = "popup-title";
        h1.innerText = title;
        this.root.appendChild(h1);
    };
    Page.prototype.addSubtitle = function (title) {
        var h2 = document.createElement("h2");
        h2.className = "popup-subtitle";
        h2.innerText = title;
        this.root.appendChild(h2);
    };
    Page.prototype.addMenu = function () {
        var args = [];
        for (var _i = 0; _i < arguments.length; _i++) {
            args[_i] = arguments[_i];
        }
        var menu = document.createElement("div");
        menu.className = "popup-menu";
        for (var _a = 0, args_1 = args; _a < args_1.length; _a++) {
            var i = args_1[_a];
            var element = document.createElement("button");
            element.textContent = i.one;
            element.onclick = i.two;
            menu.appendChild(element);
        }
        this.root.appendChild(menu);
    };
    return Page;
}());
/**
 *
 */
export function createPopup() {
    var root = document.createElement("div");
    root.className = "popup-body";
    var header = document.createElement("div");
    header.className = "popup-header";
    root.append(header);
    var page1 = new Page(root, header, "General");
    page1.addTitle("Title");
    page1.addSubtitle("Subtitle");
    page1.addInfo("Active lights: ", 15);
    page1.addInfo("Active another: ", 19);
    var page2 = new Page(root, header, "Graph");
    page2.addInfo("Graph: ", 10);
    page2.addMenu(new Pair("Hello", function (ev) { }), new Pair("Second", function (ev) { console.log("Hello, World!"); }));
    return root;
}

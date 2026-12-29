document.addEventListener("DOMContentLoaded", function () {
    const drawer = document.getElementById("drawer");
    const overlay = document.getElementById("overlay");
    const drawerContent = document.getElementById("drawer-content");
    const closeButton = drawer.querySelector(".drawer-close");
    const tooltip = document.querySelector(".map-tooltip");
    const mapCanvas = document.querySelector(".map-canvas");
    const cityElements = document.querySelectorAll("[data-city]");
    let currentCity = null;
    let focusBeforeDrawer = null;
    let closeTimer = null;

    function highlight(id) {
        cityElements.forEach(function (element) {
            element.classList.toggle("active", element.dataset.city === id);
        });
    }

    function hideTooltip() {
        tooltip.style.display = "none";
    }

    function showDrawer() {
        clearTimeout(closeTimer);
        if (!drawer.classList.contains("open")) {
            focusBeforeDrawer = document.activeElement;
        }
        overlay.hidden = false;
        drawer.removeAttribute("inert");
        drawer.setAttribute("aria-hidden", "false");
        document.body.classList.add("drawer-open");
        requestAnimationFrame(function () {
            overlay.classList.add("visible");
            drawer.classList.add("open");
        });
        drawer.scrollTop = 0;
        closeButton.focus({ preventScroll: true });
    }

    function closeDrawer() {
        drawer.classList.remove("open");
        overlay.classList.remove("visible");
        drawer.setAttribute("aria-hidden", "true");
        drawer.setAttribute("inert", "");
        document.body.classList.remove("drawer-open");
        currentCity = null;
        highlight(null);
        hideTooltip();
        closeTimer = setTimeout(function () {
            overlay.hidden = true;
        }, 290);
        if (focusBeforeDrawer && typeof focusBeforeDrawer.focus === "function") {
            focusBeforeDrawer.focus({ preventScroll: true });
        }
    }

    function makeParagraphs(paragraphs) {
        return paragraphs.map(function (paragraph) {
            return "<p>" + paragraph + "</p>";
        }).join("");
    }

    function openCity(id) {
        const index = cityData.findIndex(function (city) {
            return city.id === id;
        });
        if (index < 0) return;

        const city = cityData[index];
        const previous = cityData[(index + 11) % cityData.length];
        const next = cityData[(index + 1) % cityData.length];
        const artNames = { "赛马": "horse", "搏克": "wrestling", "射箭": "archery" };

        currentCity = id;
        highlight(id);
        hideTooltip();

        const projects = city.projects.map(function (name) {
            const featured = city.featured === name;
            const className = "project" + (featured ? " featured" : "");
            const contents = "<b aria-hidden='true'>" + (projectIcons[name] || "◇") +
                "</b><span>" + name + "</span>" + (featured ? "<small>重点项目</small>" : "");

            if (artNames[name]) {
                return "<button type='button' class='" + className +
                    " project-button' data-open-art='" + artNames[name] + "'>" + contents + "</button>";
            }
            return "<div class='" + className + "'>" + contents + "</div>";
        }).join("");

        drawerContent.innerHTML =
            "<img class='drawer-photo' src='images/" + city.image + "' alt='草原文化与传统竞技'>" +
            "<div class='drawer-kicker'>十二盟市 · " + String(index + 1).padStart(2, "0") + " / 12</div>" +
            "<h2 id='drawer-title'>" + city.name + "</h2>" +
            "<p class='drawer-subtitle'>" + city.tag + "</p>" +
            "<div class='drawer-description'>" + makeParagraphs(city.paragraphs) + "</div>" +
            "<h3 class='drawer-section-title'>主打项目</h3>" +
            "<div class='drawer-projects'>" + projects + "</div>" +
            "<div class='drawer-navigation'>" +
            "<button type='button' data-open-city='" + previous.id + "'>← " + previous.name + "</button>" +
            "<button type='button' data-close>返回地图</button>" +
            "<button type='button' data-open-city='" + next.id + "'>" + next.name + " →</button></div>";

        showDrawer();
    }

    function openArt(id) {
        const art = artData[id];
        if (!art) return;
        const sections = art.sections.map(function (section) {
            return "<section class='art-section'><h3>" + section[0] + "</h3><p>" + section[1] + "</p></section>";
        }).join("");
        const back = currentCity
            ? "<button type='button' data-open-city='" + currentCity + "'>← 返回盟市</button>"
            : "<button type='button' data-close>← 返回地图</button>";

        hideTooltip();
        drawerContent.innerHTML =
            "<img class='drawer-photo' src='images/" + art.image + "' alt='" + art.name + "'>" +
            "<div class='drawer-kicker'>传统体育 · 男儿三艺</div>" +
            "<h2 id='drawer-title'>" + art.name + "</h2>" +
            "<p class='drawer-subtitle'>" + art.tag + "</p>" +
            "<div class='drawer-description'>" + makeParagraphs(art.paragraphs) + "</div>" +
            "<h3 class='drawer-section-title'>项目介绍</h3>" + sections +
            "<div class='drawer-navigation'>" + back + "</div>";

        showDrawer();
    }

    cityElements.forEach(function (element) {
        element.addEventListener("mouseenter", function () {
            highlight(element.dataset.city);
            const city = cityData.find(function (item) {
                return item.id === element.dataset.city;
            });
            if (element.closest("svg") && city) {
                tooltip.textContent = city.name;
                tooltip.style.display = "block";
            }
        });

        element.addEventListener("mousemove", function (event) {
            if (!element.closest("svg")) return;
            const box = mapCanvas.getBoundingClientRect();
            tooltip.style.left = Math.max(3, Math.min(event.clientX - box.left + 15, box.width - 110)) + "px";
            tooltip.style.top = Math.max(2, event.clientY - box.top - 36) + "px";
        });

        element.addEventListener("mouseleave", function () {
            highlight(currentCity);
            hideTooltip();
        });

        element.addEventListener("click", function () {
            openCity(element.dataset.city);
        });

        if (element.getAttribute("role") === "button") {
            element.addEventListener("keydown", function (event) {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    openCity(element.dataset.city);
                }
            });
        }
    });

    document.querySelectorAll("[data-art]").forEach(function (button) {
        button.addEventListener("click", function () {
            openArt(button.dataset.art);
        });
    });

    drawerContent.addEventListener("click", function (event) {
        const cityButton = event.target.closest("[data-open-city]");
        const artButton = event.target.closest("[data-open-art]");
        if (cityButton) openCity(cityButton.dataset.openCity);
        if (artButton) openArt(artButton.dataset.openArt);
        if (event.target.closest("[data-close]")) closeDrawer();
    });

    overlay.addEventListener("click", closeDrawer);
    closeButton.addEventListener("click", closeDrawer);

    document.addEventListener("keydown", function (event) {
        if (!drawer.classList.contains("open")) return;
        if (event.key === "Escape") closeDrawer();

        if (event.key === "Tab") {
            const items = Array.from(drawer.querySelectorAll("button"));
            const first = items[0];
            const last = items[items.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    });
});

document.addEventListener("DOMContentLoaded", function () {
    const preview = new URLSearchParams(window.location.search).get("preview");

    if (preview === "city") {
        document.querySelector('.league-link[data-city="hohhot"]').click();
    } else if (preview === "horse") {
        document.querySelector('[data-art="horse"]').click();
    } else if (preview === "wrestling") {
        document.querySelector('[data-art="wrestling"]').click();
    } else if (preview === "archery") {
        document.querySelector('[data-art="archery"]').click();
    }
});

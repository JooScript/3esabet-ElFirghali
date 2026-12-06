function changeText() {
    document.getElementById("welcomeText").textContent =
        "أهلاً بيك وسط عصابة الفرغلي... اختار مشوياتك!";
}

function thankAlert() {
    window.alert("شكراً لتواصلك مع عصابة الفرغلي للمشويات!");
}

document.getElementById("discoverBtn").addEventListener("click", changeText);

document.getElementById("sendButton").addEventListener("click", thankAlert);

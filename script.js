document.addEventListener("DOMContentLoaded", function () {

    document.getElementById("basicPay").addEventListener("input", calculate);
    document.getElementById("allowances").addEventListener("input", calculate);
    document.getElementById("statutory").addEventListener("input", calculate);

    document.getElementById("historyBtn").addEventListener("click", saveHistory);

    loadLastCalculation(); // ⭐ auto restore last saved data
});


function calculate() {

    let basic = parseFloat(document.getElementById("basicPay").value) || 0;
    let allowances = parseFloat(document.getElementById("allowances").value) || 0;
    let otherStatutory = parseFloat(document.getElementById("statutory").value) || 0;

    let napsaAmount = basic * 0.05;
    let nhimaAmount = basic * 0.01;

    document.getElementById("napsa").innerText = "K " + napsaAmount.toFixed(2);
    document.getElementById("nhima").innerText = "K " + nhimaAmount.toFixed(2);

    let totalContributions = napsaAmount + nhimaAmount + otherStatutory;
    document.getElementById("totalContributions").innerText =
        "K " + totalContributions.toFixed(2);

    let gross = basic + allowances;
    document.getElementById("grossPay").innerText = "K " + gross.toFixed(2);

    let chargeable = gross - totalContributions;

    let band1 = 0, band2 = 0, band3 = 0, band4 = 0;
    let tax1 = 0, tax2 = 0, tax3 = 0, tax4 = 0;

    if (chargeable > 0) {

        band1 = Math.min(chargeable, 5100);

        if (chargeable > 5100) {
            band2 = Math.min(chargeable - 5100, 2000);
            tax2 = band2 * 0.20;
        }

        if (chargeable > 7100) {
            band3 = Math.min(chargeable - 7100, 2100);
            tax3 = band3 * 0.30;
        }

        if (chargeable > 9200) {
            band4 = chargeable - 9200;
            tax4 = band4 * 0.37;
        }
    }

    let totalTax = tax1 + tax2 + tax3 + tax4;

    document.getElementById("band1Income").innerText = band1.toFixed(2);
    document.getElementById("band2Income").innerText = band2.toFixed(2);
    document.getElementById("band3Income").innerText = band3.toFixed(2);
    document.getElementById("band4Income").innerText = band4.toFixed(2);

    document.getElementById("band1Tax").innerText = tax1.toFixed(2);
    document.getElementById("band2Tax").innerText = tax2.toFixed(2);
    document.getElementById("band3Tax").innerText = tax3.toFixed(2);
    document.getElementById("band4Tax").innerText = tax4.toFixed(2);

    document.getElementById("taxDeduction").innerText =
        "K " + totalTax.toFixed(2);

    let totalDeductions = totalTax + totalContributions;
    document.getElementById("totalDeductions").innerText =
        "K " + totalDeductions.toFixed(2);

    let netSalary = gross - totalDeductions;
    document.getElementById("netSalary").innerText =
        "K " + netSalary.toFixed(2);
}

function clearFields() {
    document.getElementById("basicPay").value = "";
    document.getElementById("allowances").value = "";
    document.getElementById("statutory").value = "";
    calculate();
}

function saveHistory() {

    let record = {
        date: new Date().toLocaleString(),
        basicPay: document.getElementById("basicPay").value || 0,
        allowances: document.getElementById("allowances").value || 0,
        statutory: document.getElementById("statutory").value || 0,
        grossPay: document.getElementById("grossPay").innerText,
        totalTax: document.getElementById("taxDeduction").innerText,
        totalDeductions: document.getElementById("totalDeductions").innerText,
        netSalary: document.getElementById("netSalary").innerText
    };

    let history = JSON.parse(localStorage.getItem("payeHistory")) || [];
    history.push(record);

    localStorage.setItem("payeHistory", JSON.stringify(history));

    alert("Calculation saved to history");
}
function loadLastCalculation() {

    let history = JSON.parse(localStorage.getItem("payeHistory"));

    if (!history || history.length === 0) return;

    let last = history[history.length - 1];

    document.getElementById("basicPay").value = last.basicPay;
    document.getElementById("allowances").value = last.allowances;
    document.getElementById("statutory").value = last.statutory;

    calculate(); // recalculate everything
}
/* ===== ANIMATION ENGINE ===== */

function animateValue(elementId, start, end, duration = 300) {

    const element = document.getElementById(elementId);
    if (!element) return;

    let startTime = null;

    function animation(currentTime) {
        if (!startTime) startTime = currentTime;

        const progress = Math.min((currentTime - startTime) / duration, 1);
        const value = start + (end - start) * progress;

        element.innerText = "K " + value.toFixed(2);

        if (progress < 1) {
            requestAnimationFrame(animation);
        }
    }

    requestAnimationFrame(animation);
}

function flash(elementId) {
    const el = document.getElementById(elementId);
    if (!el) return;

    el.classList.remove("flash");
    void el.offsetWidth; // restart animation
    el.classList.add("flash");
}

/* Hook into existing calculator */
const originalCalculate = calculate;

calculate = function () {

    let oldGross = parseFloat(
        document.getElementById("grossPay").innerText.replace(/[^\d.-]/g, "")
    ) || 0;

    let oldNet = parseFloat(
        document.getElementById("netSalary").innerText.replace(/[^\d.-]/g, "")
    ) || 0;

    originalCalculate(); // run your logic normally

    let newGross = parseFloat(
        document.getElementById("grossPay").innerText.replace(/[^\d.-]/g, "")
    ) || 0;

    let newNet = parseFloat(
        document.getElementById("netSalary").innerText.replace(/[^\d.-]/g, "")
    ) || 0;

    animateValue("grossPay", oldGross, newGross);
    animateValue("netSalary", oldNet, newNet);

    flash("grossPay");
    flash("netSalary");
    flash("taxDeduction");
    flash("totalDeductions");
};
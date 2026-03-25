const slider = document.querySelector('.slider');

let scrollAmount = 0;

function autoScroll() {
    if (slider.scrollWidth - slider.clientWidth <= scrollAmount) {
        scrollAmount = 0;
    } else {
        scrollAmount += 1;
    }

    slider.scrollTo({
        left: scrollAmount,
        behavior: 'smooth'
    });
}

setInterval(autoScroll, 20);
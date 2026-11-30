"use strict";

const observer = new IntersectionObserver((entries) => {
	entries.map((entry) => entry.target.a.dataset.v = entry.isIntersecting);
});

toc.children[0].innerText = "";
document.querySelectorAll("h2").forEach((h2) => {
	const h = h2.innerText.slice(2),
		a = document.createElement("a");
	a.className = "toc";
	a.href = "#" + h2.id;
	a.innerText = h;
	toc.children[0].append(a);
	h2.parentNode.a = a;
	observer.observe(h2.parentNode);
});

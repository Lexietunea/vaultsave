// Visual-only behaviour: header border appears once the page scrolls.
addEventListener("scroll",()=>document.querySelector("header").classList.toggle("sc",scrollY>8),{passive:true});
